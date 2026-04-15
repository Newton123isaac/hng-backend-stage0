const express = require("express");
const axios = require("axios");
const cors = require("cors");

const app = express();

// ✅ Enable CORS
app.use(cors());

const PORT = process.env.PORT || 3000;

// Root route
app.get("/", (req, res) => {
  res.send("server is running");
});

// 🔥 MAIN ENDPOINT
app.get("/api/classify", async (req, res) => {
  try {
    const { name } = req.query;

    // ❌ Missing name
    if (!name) {
      return res.status(400).json({
        status: "error",
        message: "Name query parameter is required"
      });
    }

    // ❌ Not a string
    if (typeof name !== "string") {
      return res.status(422).json({
        status: "error",
        message: "Name must be a string"
      });
    }

    // 🔗 Call Genderize API
    const response = await axios.get(
      `https://api.genderize.io?name=${name}`
    );

    const { gender, probability, count } = response.data;

    // ❌ Edge case
    if (!gender || count === 0) {
      return res.status(422).json({
        status: "error",
        message: "No prediction available for the provided name"
      });
    }

    // ✅ Process data
    const sample_size = count;
    const is_confident =
      probability >= 0.7 && sample_size >= 100;

    const processed_at = new Date().toISOString();

    return res.status(200).json({
      status: "success",
      data: {
        name: name.toLowerCase(),
        gender,
        probability,
        sample_size,
        is_confident,
        processed_at
      }
    });

  } catch (error) {
    return res.status(500).json({
      status: "error",
      message: "Failed to process request"
    });
  }
});

// Start server
app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});