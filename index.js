const express = require('express');
const mongoose = require('mongoose');

const app = express();

app.use(express.json());
const routing = require('./routes/routes');

app.use('/api', routing);

app.get('/', (req, res) => {
  res.send('Server is running!');
});

const mongoUri = process.env.MONGODB_URI || 'mongodb://127.0.0.1:27017/chikx';

const startServer = (port) => {
  const host = process.env.HOST || '0.0.0.0';
  const server = app.listen(port, host, () => {
    console.log(`Server Started on http://${host}:${port}`);
  });

  server.on('error', (err) => {
    if (err.code === 'EADDRINUSE') {
      console.warn(`Port ${port} is busy. Trying ${port + 1}...`);
      startServer(port + 1);
    } else {
      console.error(err);
      process.exit(1);
    }
  });
};

mongoose.connect(mongoUri)
  .then(() => {
    console.log('MongoDB connected');
    startServer(Number(process.env.PORT) || 3000);
  })
  .catch((err) => {
    console.error('MongoDB connection error:', err);
    process.exit(1);
  });