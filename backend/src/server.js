const express = require('express');
const cors = require('cors');
const path = require('path');
const dotenv = require('dotenv');

dotenv.config();

const app = express();
const PORT = process.env.PORT || 5000;

// Enable CORS
app.use(cors());

// Body parsing middleware
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Serve static uploaded files safely
app.use('/uploads', express.static(path.join(__dirname, '../uploads')));

// Routes Initialization
app.use('/api/auth', require('./routes/authRoutes'));
app.use('/api/products', require('./routes/productRoutes'));
app.use('/api/documents', require('./routes/documentRoutes'));
app.use('/api/bom', require('./routes/bomRoutes'));
app.use('/api/ecr', require('./routes/ecrRoutes'));
app.use('/api/dashboard', require('./routes/dashboardRoutes'));
app.use('/api/logs', require('./routes/logRoutes'));
app.use('/api/reports', require('./routes/reportRoutes'));
app.use('/api/notifications', require('./routes/notificationRoutes'));

// Health Check API
app.get('/api/health', (req, res) => {
  res.json({ status: 'OK', message: 'MiniPLM Backend Server Active', timestamp: new Date() });
});

// Global 404 handler
app.use((req, res) => {
  res.status(404).json({ error: `Route '${req.originalUrl}' not found` });
});

// Global error handling middleware
app.use((err, req, res, next) => {
  console.error('Unhandled Error:', err.message);
  res.status(err.status || 500).json({
    error: err.message || 'Internal Server Error'
  });
});

app.listen(PORT, () => {
  console.log(`🚀 MiniPLM Backend Server listening on http://localhost:${PORT}`);
});

module.exports = app;
