'use strict';

const express = require('express');
const cors = require('cors');
const errorHandler = require('./middleware/errorHandler');

// Routes
const authRoutes = require('./routes/auth.routes');
const seasonRoutes = require('./routes/season.routes');
const farmerRoutes = require('./routes/farmer.routes');
const pricingRoutes = require('./routes/pricing.routes');
const batchRoutes = require('./routes/batch.routes');
const scheduleRoutes = require('./routes/schedule.routes');
const deliveryRoutes = require('./routes/delivery.routes');
const processingRoutes = require('./routes/processing.routes');
const gradingRoutes = require('./routes/grading.routes');
const purchaseRoutes = require('./routes/purchase.routes');
const loanRoutes = require('./routes/loan.routes');
const settlementRoutes = require('./routes/settlement.routes');
const statsRoutes = require('./routes/stats.routes');

const app = express();

// Middleware
app.use(cors());
app.use(express.json());

// Health check
app.get('/health', (req, res) => {
  res.json({
    status: 'OK',
    service: 'Kirinyaga Coffee Chain Backend',
    timestamp: new Date().toISOString()
  });
});

// API Routes
app.use('/api/auth', authRoutes);
app.use('/api/seasons', seasonRoutes);
app.use('/api/farmers', farmerRoutes);
app.use('/api/pricing', pricingRoutes);
app.use('/api/batches', batchRoutes);
app.use('/api/schedules', scheduleRoutes);
app.use('/api/deliveries', deliveryRoutes);
app.use('/api/processing', processingRoutes);
app.use('/api/grading', gradingRoutes);
app.use('/api/purchases', purchaseRoutes);
app.use('/api/loans', loanRoutes);
app.use('/api/settlement', settlementRoutes);
app.use('/api/stats', statsRoutes);

// Error handler - must be last
app.use(errorHandler);

module.exports = app;
