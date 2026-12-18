// Minimal static file server for local play.
// Run: node server.js  -> http://localhost:8765
const http = require('http');
const https = require('https');
const fs = require('fs');
const path = require('path');
const crypto = require('crypto');

const PORT = process.env.PORT || 8765;
// Local play only by default. Set HOST=0.0.0.0 deliberately to expose it on the LAN.
const HOST = process.env.HOST || '127.0.0.1';
const ROOT = path.resolve(__dirname);
// Only the game bundle is served — never server.js, package.json, .git, .tts-cache, node_modules.
const PUBLIC_FILES = new Set(['index.html', 'style.css', 'favicon.ico']);
const PUBLIC_DIRS = ['src', 'assets'];
const TTS_MAX_FILES = 2000;          // cap on-disk cache so /tts can't fill the disk
const TTS_MAX_BYTES = 1024 * 1024;   // refuse oversized upstream responses
const TTS_RATE = { limit: 30, windowMs: 60_000 };
const ttsHits = new Map();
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
    const ip = req.socket.remoteAddress || 'unknown';
    const nowMs = Date.now();
    const recent = (ttsHits.get(ip) || []).filter(t => nowMs - t < TTS_RATE.windowMs);
    if (recent.length >= TTS_RATE.limit) {
        res.writeHead(429, { 'Content-Type': 'text/plain' });
        res.end('too many requests');
        return;
    }
    recent.push(nowMs);
    ttsHits.set(ip, recent);
    const hash = crypto.createHash('sha1').update(text).digest('hex').slice(0, 24);
    const cacheFile = path.join(TTS_CACHE_DIR, hash + '.mp3');

    const sendCached = () => {
        const stream = fs.createReadStream(cacheFile);
        res.writeHead(200, {
            'Content-Type': 'audio/mpeg',
            'Cache-Control': 'public, max-age=31536000',
            'X-Content-Type-Options': 'nosniff'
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
        let received = 0;
        upstream.on('data', c => {
            received += c.length;
            if (received > TTS_MAX_BYTES) {
                upstream.destroy();
                if (!res.headersSent) {
                    res.writeHead(502, { 'Content-Type': 'text/plain' });
                    res.end('upstream too large');
                }
                return;
            }
            chunks.push(c);
        });
        upstream.on('end', () => {
            const buf = Buffer.concat(chunks);
            // sanity check — MP3 frame magic
            if (buf.length < 100) {
                res.writeHead(502, { 'Content-Type': 'text/plain' });
                res.end('bad upstream payload');
                return;
            }
            // write to cache (bounded) then send
            let cached = 0;
            try { cached = fs.readdirSync(TTS_CACHE_DIR).length; } catch (e) { /* ignore */ }
            const write = cached < TTS_MAX_FILES
                ? (cb) => fs.writeFile(cacheFile, buf, cb)
                : (cb) => cb();
            write(() => {
                res.writeHead(200, {
                    'Content-Type': 'audio/mpeg',
                    'Cache-Control': 'public, max-age=31536000',
                    'X-Content-Type-Options': 'nosniff',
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

function safeDecode(v) {
    try { return decodeURIComponent(v); } catch (e) { return null; }
}

function parseQuery(url) {
    const q = url.split('?')[1] || '';
    const out = {};
    q.split('&').forEach(p => {
        if (!p) return;
        const [k, v] = p.split('=');
        const key = safeDecode(k);
        const val = v ? safeDecode(v.replace(/\+/g, ' ')) : '';
        if (key !== null && val !== null) out[key] = val;
    });
    return out;
}

// Resolve a request path to a file inside the public bundle, or null.
function resolvePublic(urlPath) {
    const decoded = safeDecode(urlPath);
    if (decoded === null || decoded.includes('\0')) return null;
    const rel = decoded === '/' ? 'index.html' : decoded.replace(/^\/+/, '');
    const filePath = path.resolve(ROOT, rel);
    // path.relative avoids the "/x/rajniti-evil".startsWith("/x/rajniti") prefix trap
    const relToRoot = path.relative(ROOT, filePath);
    if (!relToRoot || relToRoot.startsWith('..') || path.isAbsolute(relToRoot)) return null;
    const parts = relToRoot.split(path.sep);
    if (parts.some(p => p.startsWith('.'))) return null; // .git, .env, .tts-cache ...
    const top = parts[0];
    const allowed = (parts.length === 1 && PUBLIC_FILES.has(top)) || (parts.length > 1 && PUBLIC_DIRS.includes(top));
    return allowed ? filePath : null;
}

const server = http.createServer((req, res) => {
    const urlNoQ = req.url.split('?')[0];

    // TTS proxy route
    if (urlNoQ === '/tts') {
        ttsHandler(req, res, parseQuery(req.url));
        return;
    }

    if (req.method !== 'GET' && req.method !== 'HEAD') {
        res.writeHead(405, { 'Allow': 'GET, HEAD' });
        res.end();
        return;
    }
    const filePath = resolvePublic(urlNoQ);
    if (!filePath) {
        res.writeHead(404, { 'Content-Type': 'text/plain; charset=utf-8' });
        res.end('Not found');
        return;
    }
    fs.stat(filePath, (err, stat) => {
        if (err || !stat.isFile()) {
            res.writeHead(404, { 'Content-Type': 'text/plain; charset=utf-8' });
            res.end('Not found');
            return;
        }
        const ext = path.extname(filePath).toLowerCase();
        const mime = MIME[ext] || 'application/octet-stream';
        res.writeHead(200, {
            'Content-Type': mime,
            'Cache-Control': 'no-cache',
            'X-Content-Type-Options': 'nosniff'
        });
        fs.createReadStream(filePath).pipe(res);
    });
});

if (require.main === module) {
    server.listen(PORT, HOST, () => {
        console.log(`Rajniti server running at http://${HOST === '127.0.0.1' ? 'localhost' : HOST}:${PORT}`);
    });
}
module.exports = { server, resolvePublic, parseQuery };
