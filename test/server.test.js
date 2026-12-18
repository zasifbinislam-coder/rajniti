const test = require('node:test');
const assert = require('node:assert/strict');
const http = require('node:http');
const { server, resolvePublic, parseQuery } = require('../server');

test('serves the game bundle', () => {
  assert.ok(resolvePublic('/'));
  assert.ok(resolvePublic('/index.html'));
  assert.ok(resolvePublic('/style.css'));
  assert.ok(resolvePublic('/src/main.js'));
});

test('does not serve source/config/secrets or traverse', () => {
  for (const p of ['/server.js', '/package.json', '/.git/config', '/.tts-cache/x.mp3', '/node_modules/x/index.js',
    '/../etc/passwd', '/%2e%2e/etc/passwd', '/src/../server.js', '/src/%2e%2e/%2e%2e/etc/passwd', '/%E0%A4%A', '/index.html%00.js', '/test-3d.js']) {
    assert.equal(resolvePublic(p), null, p);
  }
});

test('malformed query strings do not throw', () => {
  assert.deepEqual(parseQuery('/tts?text=%E0%A4%A'), {});
  assert.equal(parseQuery('/tts?text=hi+there').text, 'hi there');
});

test('http: 404 for server.js, 405 for POST, malformed url does not crash', async () => {
  await new Promise(r => server.listen(0, '127.0.0.1', r));
  const port = server.address().port;
  const get = (path, method = 'GET') => new Promise((resolve, reject) => {
    http.request({ port, path, method, host: '127.0.0.1' }, res => { res.resume(); resolve(res.statusCode); }).on('error', reject).end();
  });
  assert.equal(await get('/server.js'), 404);
  assert.equal(await get('/%E0%A4%A'), 404);
  assert.equal(await get('/index.html', 'POST'), 405);
  assert.equal(await get('/index.html'), 200);
  assert.equal(await get('/tts?text='), 400);
  server.close();
});
