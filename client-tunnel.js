// شغّل هذا الملف على كمبيوتر المطعم
// يتصل بسيرفر Render السحابي ويستقبل أوامر الطباعة

const WebSocket = require('ws');

const CLOUD = process.env.CLOUD_URL || 'wss://ladheez-print.onrender.com';
const TOKEN = process.env.AUTH_TOKEN || 'ladheez-free-2026';
let ws = null;

function connect() {
  console.log(`الاتصال بالسحابة: ${CLOUD}`);
  ws = new WebSocket(CLOUD);

  ws.on('open', () => console.log('✅ متصل بالسحابة'));

  ws.on('message', async (raw) => {
    try {
      const msg = JSON.parse(raw.toString());
      if (msg.type === 'ok') return;

      if (msg.type === 'print') {
        const result = await localFetch('/print', msg.data);
        ws.send(JSON.stringify({ jobId: msg.jobId, ...result }));
      }

      if (msg.type === 'listPrinters') {
        try {
          const r = await localFetch('/printers', {});
          ws.send(JSON.stringify({ jobId: msg.jobId, ...r }));
        } catch (e) {
          ws.send(JSON.stringify({ jobId: msg.jobId, success: false, error: e.message, printers: [] }));
        }
      }
    } catch (e) {
      console.error('خطأ:', e.message);
    }
  });

  ws.on('close', () => {
    console.log('❌ قطع الاتصال. إعادة المحاولة بعد 5 ثوان...');
    setTimeout(connect, 5000);
  });

  ws.on('error', () => ws.close());
}

async function localFetch(path, body) {
  const url = `http://localhost:3000${path}`;
  const options = {
    method: body && Object.keys(body).length ? 'POST' : 'GET',
    headers: {},
    signal: AbortSignal.timeout(60000)
  };
  if (options.method === 'POST') {
    options.headers['Content-Type'] = 'application/json';
    options.body = JSON.stringify(body);
  }
  const res = await fetch(url, options);
  return await res.json();
}

console.log('\n╔══════════════════════════════════╗');
console.log('║  Ladheez Client Tunnel           ║');
console.log(`║  Cloud: ${CLOUD}`);
console.log('╚══════════════════════════════════╝\n');
connect();
