const express = require('express');
const cors = require('cors');
const http = require('http');
const { WebSocketServer } = require('ws');
const app = express();
const server = http.createServer(app);
const wss = new WebSocketServer({ server });

const PORT = process.env.PORT || 3000;
const TOKEN = process.env.AUTH_TOKEN || 'ladheez-free-2026';

let clientWs = null;

app.use(cors());
app.use(express.json({ limit: '50mb' }));

app.get('/', (req, res) => {
  res.json({ success: true, name: 'Ladheez Cloud Print', online: clientWs ? true : false });
});

app.post('/print', (req, res) => {
  try {
    const auth = req.headers['x-auth-token'] || req.query.token || req.body.token;
    if (auth && auth !== TOKEN) return res.status(401).json({ success: false, error: 'Unauthorized' });
    if (!clientWs || clientWs.readyState !== 1) return res.json({ success: false, error: 'الجهاز غير متصل' });

    const jobId = Date.now() + Math.random();
    clientWs.send(JSON.stringify({ type: 'print', jobId, data: req.body }));

    const timer = setTimeout(() => res.json({ success: false, error: 'انتهاء المهلة' }), 55000);
    clientWs._printRes = clientWs._printRes || {};
    clientWs._printRes[jobId] = { res, timer };
  } catch (e) {
    res.json({ success: false, error: e.message });
  }
});

app.get('/printers', (req, res) => {
  const auth = req.headers['x-auth-token'] || req.query.token;
  if (auth && auth !== TOKEN) return res.status(401).json({ success: false, error: 'Unauthorized' });
  if (!clientWs || clientWs.readyState !== 1) return res.json({ success: false, error: 'الجهاز غير متصل', printers: [] });

  const jobId = Date.now() + Math.random();
  clientWs.send(JSON.stringify({ type: 'listPrinters', jobId }));

  const timer = setTimeout(() => res.json({ success: false, error: 'انتهاء المهلة', printers: [] }), 10000);
  clientWs._printRes = clientWs._printRes || {};
  clientWs._printRes[jobId] = { res, timer };
});

wss.on('connection', (ws) => {
  const ip = ws._socket?.remoteAddress;
  console.log(`[+] Client متصل: ${ip}`);
  ws.send(JSON.stringify({ type: 'ok' }));
  clientWs = ws;

  ws.on('message', (data) => {
    try {
      const msg = JSON.parse(data);
      if (msg.jobId && ws._printRes?.[msg.jobId]) {
        clearTimeout(ws._printRes[msg.jobId].timer);
        ws._printRes[msg.jobId].res.json(msg);
        delete ws._printRes[msg.jobId];
      }
    } catch {}
  });

  ws.on('close', () => {
    console.log(`[-] Client قطع: ${ip}`);
    if (clientWs === ws) clientWs = null;
  });
});

server.listen(PORT, '0.0.0.0', () => {
  console.log(`\n╔══════════════════════════════════╗`);
  console.log(`║  Ladheez Cloud Print Server      ║`);
  console.log(`║  URL: https://project.onrender.com`);
  console.log(`║  Token: ${TOKEN}`);
  console.log(`╚══════════════════════════════════╝\n`);
});
