require('dotenv').config();
const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');

const path = require('path');

const app = express();
const PORT = process.env.PORT || 3000;

// Middleware
app.use(cors());
app.use(express.json({ limit: '50mb' })); // Increased limit for base64 images

// Database Connection
mongoose.connect(process.env.MONGO_URI || 'mongodb://localhost:27017/budget-tracker')
    .then(() => console.log('Connected to MongoDB'))
    .catch(err => console.error('MongoDB connection error:', err));

// Routes
const transactionRoutes = require('./routes/transactions');
const authRoutes = require('./routes/auth');

app.use('/api/transactions', transactionRoutes);
app.use('/api/auth', authRoutes);

// Serve Static Files
app.use(express.static(path.join(__dirname, '../dist/budget-tracker/browser')));

// Handle SPA Routing
app.get('*', (req, res) => {
    res.sendFile(path.join(__dirname, '../dist/budget-tracker/browser/index.html'));
});

app.listen(PORT, () => {
    console.log(`Server is running on port ${PORT}`);
});
