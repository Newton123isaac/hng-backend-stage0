const express = require("express");
const cors = require("cors");
const axios = require("axios");

const app = express();
const PORT = 3000;

app.use(cors({ origin: "*" }));

app.get("/", (req, res) => {
  res.send("Server is running 🚀");
});

app.get("/api/classify", async (req, res) => {
  try {
    const { name } = req.query;

    if (!name || name.trim() === "") {
      return res.status(400).json({
        status: "error",
        message: "Missing or empty name parameter",
      });
    }

    if (typeof name !== "string") {
      return res.status(422).json({
        status: "error",
        message: "name is not a string",
      });
    }

    const cleanName = name.trim().toLowerCase();

    const response = await axios.get("https://api.genderize.io", {
      params: { name: cleanName },
    });

    const { gender, probability, count } = response.data;

    if (gender === null || count === 0) {
      return res.status(200).json({
        status: "error",
        message: "No prediction available for the provided name",
      });
    }

    const result = {
      status: "success",
      data: {
        name: cleanName,
        gender,
        probability,
        sample_size: count,
        is_confident: probability >= 0.7 && count >= 100,
        processed_at: new Date().toISOString(),
      },
    };

    res.json(result);
  } catch (error) {
    if (error.response) {
      return res.status(502).json({
        status: "error",
        message: "Upstream service failure",
      });
    }

    res.status(500).json({
      status: "error",
      message: "Internal server error",
    });
  }
});

app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});