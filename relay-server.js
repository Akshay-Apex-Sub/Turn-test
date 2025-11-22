const WebSocket = require('ws');
const PORT = process.env.PORT || 8080;

const wss = new WebSocket.Server({ port: PORT });
console.log(`Relay server running on port ${PORT}...`);

let clients = [];

wss.on('connection', (ws) => {
  if (clients.length >= 2) {
    ws.send('Server full. Try later.');
    ws.close();
    return;
  }

  ws.send('Please send your name:');
  ws.name = null;
  clients.push(ws);

  ws.on('message', (msg) => {
    if (!ws.name) {
      ws.name = msg.toString().trim();
      ws.send(`Hello ${ws.name}, you are connected.`);
      return;
    }
    clients.forEach(c => {
      if (c !== ws && c.readyState === WebSocket.OPEN) {
        c.send(`${ws.name}: ${msg.toString()}`);
      }
    });
  });

  ws.on('close', () => {
    clients = clients.filter(c => c !== ws);
  });
});
