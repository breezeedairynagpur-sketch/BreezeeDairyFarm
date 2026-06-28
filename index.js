
const express = require("express");
const session = require("express-session");
const dotenv = require("dotenv");
const { Pool } = require("pg");
const multer = require("multer");
const path = require("path");
const bcrypt = require("bcrypt");

dotenv.config();

// Create Express app FIRST
const app = express();

// Middleware
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Session middleware
app.use(session({
    secret: "secret_key_123",
    resave: false,
    saveUninitialized: false
}));

// Continue with your database connection...
const pool = new Pool({
    host: process.env.PGHOST,
    database: process.env.PGDATABASE,
    user: process.env.PGUSER,
    password: process.env.PGPASSWORD,
    port: process.env.PGPORT,
    ssl: {
        rejectUnauthorized: false
    }
});




// multer
const fs = require("fs");
const storage = multer.diskStorage({
    destination: (req, file, cb) => {
        cb(null, "uploads/");
    },
    filename: (req, file, cb) => {
        cb(null, Date.now() + "-" + file.originalname);
    }
});

const upload = multer({ storage });

//mutter
dotenv.config();




// Test DB connection
let dbStatus = "Checking...";

pool.connect()
    .then(client => {
        dbStatus = "DB Connected Successfully ✅";
        client.release();
        console.log(dbStatus);
    })
    .catch(err => {
        dbStatus = "DB Connection Failed ❌";
        console.error(err.message);
    });
app.use(express.static("views"));
app.use(express.static("uploads"));
 
app.get("/pdfs/:batch", async (req, res) => {
    try {
        const batch = req.params.batch;

        // 1. increment viewer count
        await pool.query(
            "UPDATE batch_labtestpdfs SET viewers_number = COALESCE(viewers_number,0) + 1 WHERE batch_number = $1",
            [batch]
        );

        // 2. fetch file
        const result = await pool.query(
            `SELECT 
                REPLACE(REPLACE(file_path, 'uploads\\', ''), 'uploads/', '') AS file_path_clean,
                *
             FROM batch_labtestpdfs 
             WHERE batch_number = $1`,
            [batch]
        );

        res.json(result.rows);
    } catch (err) {
        console.error(err);
        res.status(500).json({ error: "Failed to fetch PDF" });
    }
});

// API for status
app.get("/status", (req, res) => {
    res.json({ status: dbStatus });
});

app.get("/users", async (req, res) => {
    try {
        const result = await pool.query(
            "SELECT id, username, email, role, is_active, created_at FROM users"
        );
        res.json(result.rows);
    } catch (err) {
        console.error(err.message);
        res.status(500).json({ error: "Failed to fetch users" });
    }
});
app.post("/upload", upload.single("pdf"), async (req, res) => {
    try {
        const { batch_number, title } = req.body;

        const filePath = req.file.path;
        const fileName = req.file.originalname;

        await pool.query(
            "INSERT INTO batch_labtestpdfs (batch_number, title, file_name, file_path) VALUES ($1, $2, $3, $4)",
            [batch_number, title, fileName, filePath]
        );

        res.json({ message: "PDF uploaded successfully ✅" });

    } catch (err) {
        console.error(err.message);
        res.status(500).json({ error: "Upload failed" });
    }
});

app.get("/pdf/:batch", async (req, res) => {
    try {
        const batch = req.params.batch;

        const result = await pool.query(
            "SELECT REPLACE(REPLACE(file_path, 'uploads\', ''), 'uploads/', '') AS file_path_clean,* FROM batch_labtestpdfs WHERE batch_number = $1",
            [batch]
        );

        res.json(result.rows);

    } catch (err) {
        res.status(500).json({ error: "Search failed" });
    }
});
// app.use("/uploads", express.static("uploads"));
app.use("/uploads", express.static(path.join(__dirname, "uploads")));


app.get("/me", (req, res) => {
    if (!req.session.user) {
        return res.json({ user: null });
    }

    res.json({ user: req.session.user });
});
app.post("/logout", (req, res) => {
    req.session.destroy();
    res.json({ message: "logged out" });
});
 
// admin login
app.post("/login", async (req, res) => {
    const { email, password } = req.body;

    try {
        const result = await pool.query(
            "SELECT * FROM users WHERE username = $1",
            [email]
        );

        const user = result.rows[0];
        console.log("SELECT * FROM users WHERE username = " + email)
        if (!user) {
            return res.status(401).json({ error: "User not found" });
        }

        const match = (password === user.password_hash);//await bcrypt.compare(password, user.password_hash);

        if (!match) {
            return res.status(401).json({ error: "Wrong password" });
        }

        req.session.user = {
            id: user.id,
            email: user.email,
            role: user.role
        };

        res.json({ message: "Login success", role: user.role });

    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

function isAdmin(req, res, next) {
    if (!req.session.user || req.session.user.role !== "admin") {
        //  return res.status(403).json({ error: "Admin only" });
    }
    next();
}

app.post("/upload", isAdmin, upload.single("pdf"), async (req, res) => {
    try {
        const { batch_number, title } = req.body;

        await pool.query(
            "INSERT INTO batch_labtestpdfs (batch_number, title, file_name, file_path) VALUES ($1,$2,$3,$4)",
            [
                batch_number,
                title,
                req.file.filename,
                req.file.filename
            ]
        );

        res.json({ message: "Uploaded by admin ✅" });

    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

app.delete("/pdf/:id", async (req, res) => {
    try {
        const id = req.params.id;

        const file = await pool.query(
            "SELECT REPLACE(REPLACE(file_path, 'uploads\', ''), 'uploads/', '') AS file_path_clean,* FROM batch_labtestpdfs WHERE id=$1",
            [id]
        );

        if (file.rows.length === 0) {
            return res.status(404).json({ error: "Not found" });
        }

        await pool.query("DELETE FROM batch_labtestpdfs WHERE id=$1", [id]);

        res.json({ message: "Deleted successfully" });

    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});



app.get("/pdfs", async (req, res) => {

    const result = await pool.query(
        "SELECT REPLACE(REPLACE(file_path, 'uploads\', ''), 'uploads/', '') AS file_path_clean,* FROM batch_labtestpdfs ORDER BY uploaded_at DESC"
    );

    res.json(result.rows);

});

app.listen(process.env.PORT, () => {
    console.log(`Server running on port ${process.env.PORT}`);
});