const functions = require("firebase-functions");
const express = require("express");
const cors = require("cors");

const app = express();

// CORS зөвшөөрөх
app.use(cors({ origin: true }));

// Жишээ API route
app.get("/hello", (req, res) => {
  res.json({ message: "Hello from Firebase Functions!" });
});

// Export хийх
exports.api = functions.https.onRequest(app);
