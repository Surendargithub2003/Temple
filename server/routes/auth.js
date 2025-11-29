const express = require('express');
const router = express.Router();

// POST /login
router.post('/login', (req, res) => {
    const { username, password } = req.body;

    // Mock authentication logic
    // In a real app, you would check against a database with hashed passwords
    if (username === 'admin' && password === 'admin') {
        res.json({
            success: true,
            user: {
                username: 'admin',
                name: 'Administrator'
            },
            token: 'mock-jwt-token' // In real app, generate JWT here
        });
    } else {
        res.status(401).json({
            success: false,
            message: 'Invalid credentials'
        });
    }
});

module.exports = router;
