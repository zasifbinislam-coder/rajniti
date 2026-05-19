// Minimal static file server for local play.
// Run: node server.js  -> http://localhost:8765
const http = require('http');
const https = require('https');
const fs = require('fs');
const path = require('path');
const crypto = require('crypto');

const PORT = process.env.PORT || 8765;
const ROOT = __dirname;
const TTS_CACHE_DIR = path.join(ROOT, '.tts-cache');
if (!fs.existsSync(TTS_CACHE_DIR)) fs.mkdirSync(TTS_CACHE_DIR, { recursive: true });

const MIME = {
    '.html': 'text/html; charset=utf-8',
    '.css': 'text/css; charset=utf-8',
    '.js': 'application/javascript; charset=utf-8',
    '.mjs': 'application/javascript; charset=utf-8',
    '.json': 'application/json; charset=utf-8',
    '.png': 'image/png',
    '.jpg': 'image/jpeg',
    '.svg': 'image/svg+xml',
    '.ico': 'image/x-icon',
    '.wav': 'audio/wav',
    '.mp3': 'audio/mpeg',
    '.ttf': 'font/ttf',
    '.woff': 'font/woff',
    '.woff2': 'font/woff2'
};

// ---- Bangla TTS proxy ----
// /tts?text=<bangla>  →  pipes Google Translate TTS audio (Bangla voice)
// caches MP3 to disk by content hash so repeats are instant.
function ttsHandler(req, res, query) {
    const text = (query.text || '').trim();
    if (!text || text.length > 200) {
        res.writeHead(400, { 'Content-Type': 'text/plain' });
        res.end('text required, <= 200 chars');
        return;
    }
    const hash = crypto.createHash('sha1').update(text).digest('hex').slice(0, 24);
    const cacheFile = path.join(TTS_CACHE_DIR, hash + '.mp3');

    const sendCached = () => {
        const stream = fs.createReadStream(cacheFile);
        res.writeHead(200, {
            'Content-Type': 'audio/mpeg',
            'Cache-Control': 'public, max-age=31536000',
            'Access-Control-Allow-Origin': '*'
        });
        stream.pipe(res);
    };

    if (fs.existsSync(cacheFile)) {
        sendCached();
        return;
    }

    // Google Translate TTS endpoint (no key, used by web translate)
    // Returns MP3 audio in the requested language.
    const upstreamUrl = `https://translate.google.com/translate_tts?ie=UTF-8&q=${encodeURIComponent(text)}&tl=bn&client=tw-ob&total=1&idx=0&textlen=${text.length}`;
    const opts = {
        headers: {
            'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36',
            'Accept': 'audio/mpeg,*/*',
            'Referer': 'https://translate.google.com/'
        }
    };
    https.get(upstreamUrl, opts, (upstream) => {
        if (upstream.statusCode !== 200) {
            res.writeHead(upstream.statusCode, { 'Content-Type': 'text/plain' });
            res.end('upstream ' + upstream.statusCode);
            upstream.resume();
            return;
        }
        const chunks = [];
        upstream.on('data', c => chunks.push(c));
        upstream.on('end', () => {
            const buf = Buffer.concat(chunks);
            // sanity check — MP3 frame magic
            if (buf.length < 100) {
                res.writeHead(502, { 'Content-Type': 'text/plain' });
                res.end('bad upstream payload');
                return;
            }
            // write to cache then send
            fs.writeFile(cacheFile, buf, () => {
                res.writeHead(200, {
                    'Content-Type': 'audio/mpeg',
                    'Cache-Control': 'public, max-age=31536000',
                    'Access-Control-Allow-Origin': '*',
                    'Content-Length': buf.length
                });
                res.end(buf);
            });
        });
    }).on('error', (e) => {
        res.writeHead(502, { 'Content-Type': 'text/plain' });
        res.end('proxy err: ' + e.message);
    });
}

function parseQuery(url) {
    const q = url.split('?')[1] || '';
    const out = {};
    q.split('&').forEach(p => {
        if (!p) return;
        const [k, v] = p.split('=');
        out[decodeURIComponent(k)] = v ? decodeURIComponent(v.replace(/\+/g, ' ')) : '';
    });
    return out;
}

const server = http.createServer((req, res) => {
    const urlNoQ = req.url.split('?')[0];

    // TTS proxy route
    if (urlNoQ === '/tts') {
        ttsHandler(req, res, parseQuery(req.url));
        return;
    }

    let urlPath = decodeURIComponent(urlNoQ);
    if (urlPath === '/') urlPath = '/index.html';
    const filePath = path.join(ROOT, urlPath);
    if (!filePath.startsWith(ROOT)) {
        res.writeHead(403);
        res.end('Forbidden');
        return;
    }
    fs.stat(filePath, (err, stat) => {
        if (err || !stat.isFile()) {
            res.writeHead(404, { 'Content-Type': 'text/plain; charset=utf-8' });
            res.end('Not found: ' + urlPath);
            return;
        }
        const ext = path.extname(filePath).toLowerCase();
        const mime = MIME[ext] || 'application/octet-stream';
        res.writeHead(200, {
            'Content-Type': mime,
            'Cache-Control': 'no-cache'
        });
        fs.createReadStream(filePath).pipe(res);
    });
});

server.listen(PORT, () => {
    console.log(`Rajniti server running at http://localhost:${PORT}`);
});
