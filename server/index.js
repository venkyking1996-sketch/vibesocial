const express = require("express");
const mongoose = require("mongoose");
require("dotenv").config();

const app = express();

// JSON body parser with error handler
app.use(express.json());
app.use((err, req, res, next) => {
  if (err instanceof SyntaxError && err.status === 400 && 'body' in err) {
    console.error('Invalid JSON received in request body:', err.message);
    return res.status(400).json({ error: 'Invalid JSON' });
  }
  next(err);
});

// Process-level handlers
process.on('uncaughtException', (err) => {
  console.error('Uncaught exception:', err);
});
process.on('unhandledRejection', (reason, promise) => {
  console.error('Unhandled Rejection at:', promise, 'reason:', reason);
});

// Test route
app.get("/", (req, res) => {
  res.send("🚀 VibeSocial API Running");
});

// MongoDB Connection
if (process.env.MONGO_URI) {
  mongoose
    .connect(process.env.MONGO_URI)
    .then(() => console.log("✅ MongoDB Connected"))
    .catch((err) => {
      console.error("❌ MongoDB Error:", err.message);
      process.exit(1);
    });
} else {
  console.warn("⚠️ MONGO_URI not set — skipping MongoDB connection (development mode).");
}

// Server
const PORT = process.env.PORT || 5000;
app.listen(PORT, () => {
  console.log(`🚀 Server running on port ${PORT}`);
});