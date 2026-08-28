const express = require("express");
const bodyParser = require("body-parser");
const { Pool } = require("pg");

const app = express();

// Middleware
app.use(bodyParser.urlencoded({ extended: true }));
app.set("view engine", "ejs");
app.use(express.static("public"));

// PostgreSQL Connection
const pool = new Pool({
    user: "postgres",
    host: "localhost",
    database: "hosteldb",
    password: "Shrawani@123",   // 👉 change this
    port: 5432,
});

// Test DB Connection
pool.connect((err) => {
    if (err) {
        console.log("DB Connection Error ❌", err);
    } else {
        console.log("PostgreSQL Connected ✅");
    }
});


// ================= ROUTES =================

// 🏠 Home Dashboard
app.get("/", async (req, res) => {
    try {
        const students = await pool.query("SELECT COUNT(*) FROM students");
        const rooms = await pool.query("SELECT COUNT(*) FROM rooms");

        res.render("index", {
            students: students.rows[0].count,
            rooms: rooms.rows[0].count
        });
    } catch (err) {
        console.log(err);
        res.send("Error loading dashboard");
    }
});


// ================= STUDENTS =================

// Add Student Page
app.get("/add-student", (req, res) => {
    res.render("addStudent");
});

// Add Student
app.post("/add-student", async (req, res) => {
    try {
        const { name, enrollment, branch, phone } = req.body;

        await pool.query(
            "INSERT INTO students (name, enrollment, branch, phone) VALUES ($1, $2, $3, $4)",
            [name, enrollment, branch, phone]
        );

        res.redirect("/students");
    } catch (err) {
        console.log(err);
        res.send("Error adding student");
    }
});

// View Students
app.get("/students", async (req, res) => {
    try {
        const result = await pool.query("SELECT * FROM students ORDER BY id DESC");
        res.render("students", { students: result.rows });
    } catch (err) {
        console.log(err);
        res.send("Error fetching students");
    }
});


// ================= ROOMS =================

// View Rooms
app.get("/rooms", async (req, res) => {
    try {
        const result = await pool.query("SELECT * FROM rooms ORDER BY id DESC");
        res.render("rooms", { rooms: result.rows });
    } catch (err) {
        console.log(err);
        res.send("Error fetching rooms");
    }
});

// Add Room
app.post("/add-room", async (req, res) => {
    try {
        const { room_number, capacity } = req.body;

        await pool.query(
            "INSERT INTO rooms (room_number, capacity) VALUES ($1, $2)",
            [room_number, capacity]
        );

        res.redirect("/rooms");
    } catch (err) {
        console.log(err);
        res.send("Error adding room");
    }
});


// ================= ROOM ALLOCATION =================

// Allocate Room
app.post("/allocate-room", async (req, res) => {
    try {
        const { student_id, room_id } = req.body;

        await pool.query(
            "INSERT INTO room_allocation (student_id, room_id) VALUES ($1, $2)",
            [student_id, room_id]
        );

        res.redirect("/rooms");
    } catch (err) {
        console.log(err);
        res.send("Error allocating room");
    }
});


// ================= FEES =================

// View Fees
app.get("/fees", async (req, res) => {
    try {
        const result = await pool.query(`
            SELECT f.id, s.name, f.amount, f.status
            FROM fees f
            JOIN students s ON f.student_id = s.id
            ORDER BY f.id DESC
        `);

        res.render("fees", { fees: result.rows });
    } catch (err) {
        console.log(err);
        res.send("Error fetching fees");
    }
});

// Add Fee
app.post("/add-fee", async (req, res) => {
    try {
        const { student_id, amount, status } = req.body;

        await pool.query(
            "INSERT INTO fees (student_id, amount, status) VALUES ($1, $2, $3)",
            [student_id, amount, status]
        );

        res.redirect("/fees");
    } catch (err) {
        console.log(err);
        res.send("Error adding fee");
    }
});


// ================= COMPLAINTS =================

// View Complaints
app.get("/complaints", async (req, res) => {
    try {
        const result = await pool.query(`
            SELECT c.id, s.name, c.issue, c.status
            FROM complaints c
            JOIN students s ON c.student_id = s.id
            ORDER BY c.id DESC
        `);

        res.render("complaints", { complaints: result.rows });
    } catch (err) {
        console.log(err);
        res.send("Error fetching complaints");
    }
});

// Add Complaint
app.post("/add-complaint", async (req, res) => {
    try {
        const { student_id, issue, status } = req.body;

        await pool.query(
            "INSERT INTO complaints (student_id, issue, status) VALUES ($1, $2, $3)",
            [student_id, issue, status]
        );

        res.redirect("/complaints");
    } catch (err) {
        console.log(err);
        res.send("Error adding complaint");
    }
});


// ================= SERVER =================
app.listen(3000, () => {
    console.log("Server running on http://localhost:3000 🚀");
});