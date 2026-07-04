require("dotenv").config();

const express = require("express");
const path = require("path");
const bodyParser = require("body-parser");
const flash = require("express-flash");
const session = require("express-session");
const fs = require("fs");
const bcrypt = require("bcryptjs");
const cloudinary = require("cloudinary").v2;
const multer = require("multer");

const app = express();
const PORT = process.env.PORT || 3000;

// ---------------- CLOUDINARY CONFIG ----------------
cloudinary.config({
    cloud_name: process.env.CLOUD_NAME,
    api_key: process.env.CLOUD_API_KEY,
    api_secret: process.env.CLOUD_API_SECRET,
});

// ---------------- MULTER (memory storage) ----------------
const storage = multer.memoryStorage();
const upload = multer({ storage });

// ---------------- MIDDLEWARE ----------------
app.use(express.urlencoded({ extended: true }));
app.use(express.json());
app.use(bodyParser.urlencoded({ extended: true }));

app.use(session({
    secret: "secretkey",
    resave: false,
    saveUninitialized: false
}));

app.use(flash());

app.use((req, res, next) => {
    res.locals.loggedIn = !!req.session.loggedIn;
    res.locals.dashboardPage = false;
    next();
});

app.use((req, res, next) => {
    res.locals.isLoggedIn = !!req.session.user;
    next();
});

app.use(express.static("public"));
app.set("view engine", "ejs");

// ---------------- ROUTES ----------------

// Home
app.get("/", (req, res) => {
    res.render("index", {
        message: req.flash("error"),
        loggedIn: false,
        title: "Home"
    });
});

// About
app.get("/about", (req, res) => {
    res.render("about", { title: "About" });
});

// Contact page
app.get("/contact", (req, res) => {
    res.render("contact", {
        success: req.flash("success"),
        error: req.flash("error"),
        loggedIn: false,
        title: "Contact"
    });
});

// Contact form
app.post("/contact/send", (req, res) => {
    const { name, email, message } = req.body;

    if (!name || !email || !message) {
        req.flash("error", "Please fill in all fields before sending.");
        return res.redirect("/contact");
    }

    req.flash("error", "Message sent — thanks! We will get back to you shortly.");
    res.redirect("/contact");
});

// ---------------- IMAGE UPLOAD (CLOUDINARY + AJAX READY) ----------------
app.post("/upload", upload.single("image"), async (req, res) => {

    if (!req.file) {
        return res.status(400).json({ error: "No file received" });
    }

    const stream = cloudinary.uploader.upload_stream(
        { folder: "uploads" },
        (error, result) => {
            if (error) {
                return res.status(500).json({ error });
            }

            // IMPORTANT: return JSON for AJAX instead of redirect
            return res.json({
                url: result.secure_url
            });
        }
    );

    stream.end(req.file.buffer);
});

// Optional success page (still works if you want it later)
app.get("/upload-success", (req, res) => {
    const imageUrl = req.query.url;
    res.render("upload-success", { imageUrl, title: "Upload Success" });
});

// ---------------- START SERVER ----------------
app.listen(PORT, () => {
    console.log(`Server listening on http://localhost:${PORT}`);
});