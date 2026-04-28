require('dotenv').config();
const express = require('express');
const cors = require('cors');

const authRoutes       = require('./routes/auth.routes');
const seasonRoutes     = require('./routes/season.routes');
const pricingRoutes    = require('./routes/pricing.routes');
const farmerRoutes     = require('./routes/farmer.routes');
const scheduleRoutes   = require('./routes/schedule.routes');
const batchRoutes      = require('./routes/batch.routes');
const deliveryRoutes   = require('./routes/delivery.routes');
const processingRoutes = require('./routes/processing.routes');
const gradingRoutes    = require('./routes/grading.routes');
const purchaseRoutes   = require('./routes/purchase.routes');
const loanRoutes       = require('./routes/loan.routes');
const settlementRoutes = require('./routes/settlement.routes');
const statsRoutes      = require('./routes/stats.routes');
const auditRoutes      = require('./routes/audit.routes');
const errorHandler     = require('./middleware/errorHandler');

const app = express();

app.use(cors());
app.use(express.json());

app.use('/api/auth',       authRoutes);
app.use('/api/seasons',    seasonRoutes);
app.use('/api/pricing',    pricingRoutes);
app.use('/api/farmers',    farmerRoutes);
app.use('/api/schedules',  scheduleRoutes);
app.use('/api/batches',    batchRoutes);
app.use('/api/deliveries', deliveryRoutes);
app.use('/api/processing', processingRoutes);
app.use('/api/grading',    gradingRoutes);
app.use('/api/purchases',  purchaseRoutes);
app.use('/api/loans',      loanRoutes);
app.use('/api/settlement', settlementRoutes);
app.use('/api/stats',      statsRoutes);
app.use('/api/audit',      auditRoutes);

app.get('/health', (req, res) => res.json({ status: 'ok' }));
app.use(errorHandler);

module.exports = app;
