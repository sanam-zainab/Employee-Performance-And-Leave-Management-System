const express = require('express');
const cors = require('cors');
const dotenv = require('dotenv');
const connectDB = require('./config/db');

dotenv.config();
connectDB();

const app = express();

// Middleware — allow local frontend origins
const allowedOrigins = [
  process.env.CLIENT_URL,
  'http://localhost:3000',
  'http://127.0.0.1:3000',
].filter(Boolean);

app.use(cors({ origin: allowedOrigins, credentials: true }));
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Routes
app.use('/api/auth',    require('./routes/auth'));
app.use('/api/users',   require('./routes/users'));
app.use('/api/leaves',  require('./routes/leaves'));
app.use('/api/reviews',     require('./routes/reviews'));
app.use('/api/attendance',  require('./routes/attendance'));
app.use('/api/messages',    require('./routes/messages'));

// Health check
app.get('/', (req, res) => res.json({ message: 'EPLMS API is running 🚀' }));

// Global error handler
app.use((err, req, res, next) => {
  console.error(err.stack);
  res.status(500).json({ message: err.message || 'Internal Server Error' });
});

const PORT = process.env.PORT || 5000;
const server = app.listen(PORT, () => {
  console.log(`🚀 Server running on port ${PORT}`);
  console.log(`📡 API: http://localhost:${PORT}/api`);
});

server.on('error', (err) => {
  if (err.code === 'EADDRINUSE') {
    console.error(`❌ Port ${PORT} is already in use.`);
    console.error('   Fix: close the other backend terminal, or run:');
    console.error(`   netstat -ano | findstr :${PORT}`);
    console.error('   taskkill /PID <PID> /F');
    process.exit(1);
  }
  throw err;
});
