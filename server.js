const express = require('express');
const sqlite3 = require('sqlite3').verbose();
const path = require('path');

const app = express();
app.use(express.json());
app.use(express.static(path.join(__dirname, 'public')));

// 1. Setup the Database
const db = new sqlite3.Database('./store.db');

db.serialize(() => {
    // Create Tables
    db.run("CREATE TABLE IF NOT EXISTS users (id INTEGER PRIMARY KEY, username TEXT UNIQUE, password TEXT)");
    db.run("CREATE TABLE IF NOT EXISTS products (id INTEGER PRIMARY KEY, name TEXT, description TEXT, price REAL, image TEXT)");
    db.run("CREATE TABLE IF NOT EXISTS orders (id INTEGER PRIMARY KEY, user_id INTEGER, total REAL, status TEXT)");

    // Clear the old database and inject the new premium Indian products
    db.run("DELETE FROM products", () => {
        const stmt = db.prepare("INSERT INTO products (name, description, price, image) VALUES (?, ?, ?, ?)");
        
        stmt.run(
            "Premium Wireless ANC Headphones", 
            "Flagship active noise-cancelling over-ear headphones with deep bass and 40-hour battery life. Perfect for coding and deep focus.", 
            14999.00, 
            "https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=800&q=80"
        );
        
        stmt.run(
            "Mechanical Gaming Keyboard", 
            "Tactile mechanical switches with a sleek aluminum chassis, per-key RGB backlighting, and premium coiled cable.", 
            6499.00, 
            "https://images.unsplash.com/photo-1587829741301-dc798b83add3?w=800&q=80"
        );
        
        stmt.run(
            "Ceramic Minimalist Mug", 
            "Handcrafted matte stoneware mug. Holds heat perfectly for your late-night coding sessions.", 
            899.00, 
            "https://images.unsplash.com/photo-1514432324607-a09d9b4aefdd?w=800&q=80"
        );
        
        stmt.finalize();
    });
});

// 2. API Routes
// Register a new user
app.post('/api/register', (req, res) => {
    const { username, password } = req.body;
    db.run("INSERT INTO users (username, password) VALUES (?, ?)", [username, password], function(err) {
        if (err) return res.status(400).json({ error: "Username already exists" });
        res.json({ success: true, userId: this.lastID });
    });
});

// Login
app.post('/api/login', (req, res) => {
    const { username, password } = req.body;
    db.get("SELECT * FROM users WHERE username = ? AND password = ?", [username, password], (err, row) => {
        if (row) res.json({ success: true, userId: row.id, username: row.username });
        else res.status(401).json({ error: "Invalid credentials" });
    });
});

// Get Products
app.get('/api/products', (req, res) => {
    db.all("SELECT * FROM products", (err, rows) => {
        res.json(rows);
    });
});

// Place an Order
app.post('/api/orders', (req, res) => {
    const { userId, total } = req.body;
    db.run("INSERT INTO orders (user_id, total, status) VALUES (?, ?, ?)", [userId, total, 'Processing'], function(err) {
        if (err) return res.status(500).json({ error: "Order failed" });
        res.json({ success: true, orderId: this.lastID });
    });
});

// Start the server
app.listen(3000, () => {
    console.log("Premium Backend is running! Ready for the frontend.");
});