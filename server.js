// Minimal test app for Kontrolka container deploys.
// Shows which build is running, so a deploy can be checked in the browser.
const http = require('node:http');

if (process.env.CRASH === '1') {
  console.error('CRASH=1: this image exits on start (tests a failed deploy)');
  process.exit(1);
}

const PORT = Number(process.env.PORT) || 8080;
const VERSION = process.env.APP_VERSION || 'dev';
const STARTED = new Date().toISOString();

const server = http
  .createServer((req, res) => {
    if (req.url === '/healthz') {
      res.writeHead(200, { 'content-type': 'text/plain' });
      return res.end('ok\n');
    }
    const body = JSON.stringify({ app: 'test-deploy', version: VERSION, started: STARTED }, null, 2);
    if ((req.headers.accept || '').includes('text/html')) {
      res.writeHead(200, { 'content-type': 'text/html; charset=utf-8' });
      return res.end(`<!doctype html><title>test-deploy</title><h1>test-deploy</h1><pre>${body}</pre>\n`);
    }
    res.writeHead(200, { 'content-type': 'application/json' });
    res.end(`${body}\n`);
  })
  .listen(PORT, () => console.log(`test-deploy ${VERSION} listening on :${PORT}`));

// Node as PID 1 in a container ignores SIGTERM unless it handles it: without
// this, every stop waits for podman's 10 s timeout and ends in SIGKILL (137).
for (const sig of ['SIGTERM', 'SIGINT']) {
  process.on(sig, () => {
    console.log(`${sig}: shutting down`);
    server.close(() => process.exit(0));
    setTimeout(() => process.exit(0), 3000).unref();
  });
}
