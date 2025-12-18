const express = require("express");
const mongoose = require("mongoose");
const cors = require("cors");
require("dotenv").config();

const authRoutes = require("./routes/auth");
const grammarRoutes = require("./routes/grammar");

const app = express();

/* ================== MIDDLEWARE ================== */
app.use(cors());
app.use(express.json());

// Log every request
app.use((req, res, next) => {
  console.log("➡️ Request:", req.method, req.url);
  next();
});

/* ================== ROUTES ================== */

// Health check
app.get("/", (req, res) => {
  res.send("English Grammar Backend is running");
});

// Register routes (IMPORTANT ORDER)
app.use("/api/auth", authRoutes);
app.use("/api/grammar", grammarRoutes);

/* ================== DATABASE ================== */

const MONGO_URI = process.env.MONGO_URI;

if (!MONGO_URI) {
  console.error("❌ MONGO_URI is missing in .env file");
  process.exit(1);
}

mongoose
  .connect(MONGO_URI)
  .then(() => console.log("✅ MongoDB connected successfully"))
  .catch((err) => {
    console.error("❌ MongoDB connection failed:", err.message);
    process.exit(1);
  });

/* ================== SERVER ================== */

const PORT = process.env.PORT || 5000;

app.listen(PORT, () => {
  console.log(`🚀 Server running on port ${PORT}`);
});
