const express = require("express");
const mongoose = require("mongoose");
const cors = require("cors");
require("dotenv").config();

const app = express();

// Global error handlers to prevent the process from exiting on unhandled errors during development
process.on('unhandledRejection', (reason, promise) => {
  console.error('Unhandled Rejection at:', promise, 'reason:', reason);
});
process.on('uncaughtException', (err) => {
  console.error('Uncaught Exception thrown:', err);
});

/* ✅ BODY PARSER (THIS FIXES CANNOT POST) */
app.use(cors());
app.use(express.json());

/* Mount API routes */
app.use('/api/auth', require('./routes/auth'));
app.use('/api/posts', require('./routes/posts'));

/* Dump registered routes for debugging */
console.log('Registered routes:');
app._router.stack.forEach((r) => {
  if (r.route && r.route.path) {
    const methods = Object.keys(r.route.methods).join(',').toUpperCase();
    console.log(`${methods} ${r.route.path}`);
  } else if (r.name === 'router' && r.handle && r.handle.stack) {
    r.handle.stack.forEach((layer) => {
      if (layer.route && layer.route.path) {
        const methods = Object.keys(layer.route.methods).join(',').toUpperCase();
        console.log(`${methods} ${layer.route.path}`);
      }
    });
  }
});

/* TEST ROUTE */
app.get("/", (req, res) => {
  res.send("🚀 VibeSocial API Running");
});

// 404 handler
app.use((req, res, next) => {
  res.status(404).json({ message: 'Not Found' });
});

// Error handler to return helpful message for malformed JSON
app.use((err, req, res, next) => {
  if (err && (err.type === 'entity.parse.failed' || (err instanceof SyntaxError && err.status === 400 && 'body' in err))) {
    console.error('Malformed JSON:', err.message);
    return res.status(400).json({ error: 'Malformed JSON' });
  }
  console.error(err);
  res.status(500).json({ error: 'Internal server error' });
});
/* DATABASE */
if (process.env.MONGO_URI) {
  mongoose
    .connect(process.env.MONGO_URI)
    .then(() => console.log("✅ MongoDB Connected"))
    .catch(err => {
      console.error("❌ Mongo Error:", err.message);
      console.error("⚠️ Continuing without DB — some features will be disabled. Set a valid MONGO_URI in your .env to enable DB.");
    });
} else {
  console.warn("⚠️ MONGO_URI not set — skipping MongoDB connection (development mode).");
}

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => {
  console.log(`🚀 Server running on port ${PORT}`);
});
