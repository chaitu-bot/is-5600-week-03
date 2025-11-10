const express = require('express');
const path = require('path');
const EventEmitter = require('events');

const app = express();
const port = process.env.PORT || 3000;
const chatEmitter = new EventEmitter();

// Serve static files from "public" folder
app.use(express.static(path.join(__dirname, 'public')));

// ----- ROUTES -----

// Root route → serve chat page
app.get('/', (req, res) => {
  res.sendFile(path.join(__dirname, 'chat.html'));
});

// JSON route
app.get('/json', (req, res) => {
  res.json({ text: 'hi', number: [1, 2, 3] });
});

// Echo route → demonstrates async/param use
app.get('/echo', (req, res) => {
  const input = req.query.input || '';
  res.json({
    normal: input,
    shouty: input.toUpperCase(),
    charCount: input.length,
    backwards: input.split('').reverse().join('')
  });
});

// Chat route → receive messages and emit them to clients
app.get('/chat', (req, res) => {
  const message = req.query.message;
  if (message) {
    chatEmitter.emit('message', message);
    console.log('Message received:', message);
  }
  res.end();
});

// SSE route → stream chat messages to all connected clients
app.get('/sse', (req, res) => {
  res.setHeader('Content-Type', 'text/event-stream');
  res.setHeader('Cache-Control', 'no-cache');
  res.setHeader('Connection', 'keep-alive');

  const onMessage = (msg) => {
    res.write(`data: ${msg}\n\n`);
  };

  chatEmitter.on('message', onMessage);

  // Remove listener when client disconnects
  req.on('close', () => {
    chatEmitter.off('message', onMessage);
  });
});

// 404 for everything else
app.use((req, res) => {
  res.status(404).send('Not Found');
});

// Start server
app.listen(port, () => {
  console.log(`✅ Server running at http://localhost:${port}`);
});
