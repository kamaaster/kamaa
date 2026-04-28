const express = require('express');
const cors = require('cors');
const path = require('path');
require('dotenv').config();

const app = express();

// Enable CORS for all routes
app.use(cors());
app.use(express.json());

// Import routes
const authRoutes = require('./routes/auth.routes');
const seasonRoutes = require('./routes/season.routes');
const farmerRoutes = require('./routes/farmer.routes');
const batchRoutes = require('./routes/batch.routes');
const deliveryRoutes = require('./routes/delivery.routes');
const processingRoutes = require('./routes/processing.routes');
const gradingRoutes = require('./routes/grading.routes');
const purchaseRoutes = require('./routes/purchase.routes');
const loanRoutes = require('./routes/loan.routes');
const settlementRoutes = require('./routes/settlement.routes');
const statsRoutes = require('./routes/stats.routes');
const auditRoutes = require('./routes/audit.routes');
const scheduleRoutes = require('./routes/schedule.routes');
const pricingRoutes = require('./routes/pricing.routes');

// Use routes
app.use('/api/auth', authRoutes);
app.use('/api/seasons', seasonRoutes);
app.use('/api/farmers', farmerRoutes);
app.use('/api/batches', batchRoutes);
app.use('/api/deliveries', deliveryRoutes);
app.use('/api/processing', processingRoutes);
app.use('/api/grading', gradingRoutes);
app.use('/api/purchases', purchaseRoutes);
app.use('/api/loans', loanRoutes);
app.use('/api/settlement', settlementRoutes);
app.use('/api/stats', statsRoutes);
app.use('/api/audit', auditRoutes);
app.use('/api/schedules', scheduleRoutes);
app.use('/api/pricing', pricingRoutes);

const PORT = process.env.PORT || 3001;
app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});
