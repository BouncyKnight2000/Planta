const express = require('express');
const cors = require('cors');
const fs = require('fs');
const path = require('path');

const app = express();
app.use(cors());
app.use(express.json());

const USERS_FILE = path.join(__dirname, 'users.json');
const PRODUCTS_FILE = path.join(__dirname, 'products.json');

// Middleware to verify dummy token
const authenticateToken = (req, res, next) => {
    const authHeader = req.headers['authorization'];
    const token = authHeader && authHeader.split(' ')[1];

    if (!token) {
        return res.status(401).json({ error: 'Access denied. No token provided.' });
    }

    // Since we use dummy tokens starting with 'dummy_token_', we'll just check for that prefix
    if (!token.startsWith('dummy_token_')) {
        return res.status(401).json({ error: 'Invalid token.' });
    }

    next();
};

// Initialize users.json if it doesn't exist
if (!fs.existsSync(USERS_FILE)) {
    fs.writeFileSync(USERS_FILE, JSON.stringify([]));
}

app.post('/auth/login', (req, res) => {
    const { email } = req.body;

    if (!email) {
        return res.status(400).json({ error: 'Email is required' });
    }

    try {
        const usersData = fs.readFileSync(USERS_FILE, 'utf8');
        const users = JSON.parse(usersData);

        // check if user exists
        const userExists = users.find(u => u.email === email);

        if (!userExists) {
            // Register new user
            users.push({ email, createdAt: new Date().toISOString() });
            fs.writeFileSync(USERS_FILE, JSON.stringify(users, null, 2));
            console.log(`Registered new user: ${email}`);
        } else {
            console.log(`User logged in: ${email}`);
        }

        const token = `dummy_token_${Date.now()}_${Math.random().toString(36).substring(7)}`;

        res.json({
            token,
            email
        });

    } catch (err) {
        console.log("Error processing login:", err);
        res.status(500).json({ error: 'Internal server error' });
    }
});

app.get('/api/products', authenticateToken, (req, res) => {
    try {
        if (!fs.existsSync(PRODUCTS_FILE)) {
            return res.status(404).json({ error: 'Products not found' });
        }
        const productsData = fs.readFileSync(PRODUCTS_FILE, 'utf8');
        const products = JSON.parse(productsData);
        res.json(products);
    } catch (err) {
        console.log("Error fetching products:", err);
        res.status(500).json({ error: 'Internal server error' });
    }
});

const PORT = 3000;
app.listen(PORT, () => {
    console.log(`Server is running on http://localhost:${PORT}`);
});
