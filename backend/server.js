require("dotenv").config();

const express = require("express");
const cors = require("cors");
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");
const db = require("./database");

const app = express();

const PORT = 5001;

app.use(express.json());
app.use(cors());


// ==========================================
// JWT SECRET
// ==========================================

const JWT_SECRET = process.env.JWT_SECRET;

if (!JWT_SECRET) {
    throw new Error("JWT_SECRET is missing from .env");
}


// ==========================================
// HOME
// ==========================================

app.get("/", (req, res) => {
    res.send("Aakash Portfolio Backend is running!");
});


// ==========================================
// CONTACT FORM
// SAVE NEW MESSAGE
// ==========================================

app.post("/api/messages", (req, res) => {

    const { name, email, message } = req.body;

    if (!name || !email || !message) {

        return res.status(400).json({
            success: false,
            message: "Name, email and message are required."
        });

    }

    try {

        const statement = db.prepare(`
            INSERT INTO messages (name, email, message)
            VALUES (?, ?, ?)
        `);

        const result = statement.run(
            name,
            email,
            message
        );

        res.status(201).json({
            success: true,
            message: "Message saved successfully!",
            id: result.lastInsertRowid
        });

    } catch (error) {

        console.error(error);

        res.status(500).json({
            success: false,
            message: "Failed to save message."
        });

    }

});


// ==========================================
// ADMIN LOGIN
// ==========================================

app.post("/api/login", (req, res) => {

    const { username, password } = req.body;

    if (!username || !password) {

        return res.status(400).json({
            success: false,
            message: "Username and password are required."
        });

    }

    try {

        const admin = db.prepare(`
            SELECT * FROM admins
            WHERE username = ?
        `).get(username);

        if (!admin) {

            return res.status(401).json({
                success: false,
                message: "Invalid username or password."
            });

        }

        const passwordMatch = bcrypt.compareSync(
            password,
            admin.password
        );

        if (!passwordMatch) {

            return res.status(401).json({
                success: false,
                message: "Invalid username or password."
            });

        }

        const token = jwt.sign(
            {
                id: admin.id,
                username: admin.username
            },
            JWT_SECRET,
            {
                expiresIn: "2h"
            }
        );

        res.json({
            success: true,
            message: "Login successful!",
            token
        });

    } catch (error) {

        console.error(error);

        res.status(500).json({
            success: false,
            message: "Login failed."
        });

    }

});


// ==========================================
// JWT AUTHENTICATION MIDDLEWARE
// ==========================================

function authenticateToken(req, res, next) {

    const authHeader = req.headers["authorization"];

    if (!authHeader) {

        return res.status(401).json({
            success: false,
            message: "Access token required."
        });

    }

    const token = authHeader.split(" ")[1];

    if (!token) {

        return res.status(401).json({
            success: false,
            message: "Invalid authorization format."
        });

    }

    try {

        const decoded = jwt.verify(
            token,
            JWT_SECRET
        );

        req.admin = decoded;

        next();

    } catch (error) {

        return res.status(403).json({
            success: false,
            message: "Invalid or expired token."
        });

    }

}


// ==========================================
// GET ALL CONTACT MESSAGES
// ==========================================

app.get(
    "/api/messages",
    authenticateToken,
    (req, res) => {

        try {

            const messages = db.prepare(`
                SELECT
                    id,
                    name,
                    email,
                    message,
                    created_at,
                    is_read
                FROM messages
                ORDER BY id DESC
            `).all();

            res.json({
                success: true,
                messages: messages
            });

        } catch (error) {

            console.error(error);

            res.status(500).json({
                success: false,
                message: "Failed to load messages."
            });

        }

    }
);


// ==========================================
// DELETE CONTACT MESSAGE
// ==========================================

app.delete(
    "/api/messages/:id",
    authenticateToken,
    (req, res) => {

        const messageId = req.params.id;

        try {

            const result = db.prepare(`
                DELETE FROM messages
                WHERE id = ?
            `).run(messageId);

            if (result.changes === 0) {

                return res.status(404).json({
                    success: false,
                    message: "Message not found."
                });

            }

            res.json({
                success: true,
                message: "Message deleted successfully!"
            });

        } catch (error) {

            console.error(error);

            res.status(500).json({
                success: false,
                message: "Failed to delete message."
            });

        }

    }
);


// ==========================================
// START SERVER
// ==========================================

app.listen(PORT, () => {

    console.log(
        `Server running at http://localhost:${PORT}`
    );

});