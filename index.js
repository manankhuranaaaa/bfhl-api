const express = require("express");
const cors = require("cors");
const axios = require("axios");

const app = express();
app.use(cors());
app.use(express.json());

const OFFICIAL_EMAIL = "manan0563.be23@chitkara.edu.in";

console.log("EMAIL LOADED =>", OFFICIAL_EMAIL);

/* ---------------- ROOT API ---------------- */
app.get("/", (req, res) => {
  res.status(200).json({
    is_success: true,
    official_email: OFFICIAL_EMAIL,
    message: "API is running"
  });
});

/* ---------------- HEALTH API ---------------- */
app.get("/health", (req, res) => {
  res.status(200).json({
    is_success: true,
    official_email: OFFICIAL_EMAIL
  });
});

/* ---------------- HELPER FUNCTIONS ---------------- */
const getFibonacci = (n) => {
  if (typeof n !== "number" || n < 0) return [];
  let arr = [0, 1];
  for (let i = 2; i < n; i++) {
    arr.push(arr[i - 1] + arr[i - 2]);
  }
  return arr.slice(0, n);
};

const isPrime = (num) => {
  if (num < 2) return false;
  for (let i = 2; i <= Math.sqrt(num); i++) {
    if (num % i === 0) return false;
  }
  return true;
};

const gcd = (a, b) => (b === 0 ? a : gcd(b, a % b));
const hcfArray = (arr) => arr.reduce((a, b) => gcd(a, b));
const lcmArray = (arr) => arr.reduce((a, b) => (a * b) / gcd(a, b));

/* ---------------- POST /bfhl ---------------- */
app.post("/bfhl", async (req, res) => {
  try {
    const body = req.body;
    const keys = Object.keys(body);

    if (keys.length !== 1) {
      return res.status(400).json({
        is_success: false,
        error: "Invalid request structure"
      });
    }

    const key = keys[0];
    let result;

    if (key === "fibonacci") {
      result = getFibonacci(body[key]);
    } 
    else if (key === "prime") {
      if (!Array.isArray(body[key])) {
        return res.status(400).json({ is_success: false });
      }
      result = body[key].filter(isPrime);
    } 
    else if (key === "lcm") {
      result = lcmArray(body[key]);
    } 
    else if (key === "hcf") {
      result = hcfArray(body[key]);
    } 
    else if (key === "AI") {
      const response = await axios.post(
        "https://generativelanguage.googleapis.com/v1beta/models/gemini-pro:generateContent?key=YOUR_GEMINI_API_KEY",
        {
          contents: [{ parts: [{ text: body[key] }] }]
        }
      );

      result =
        response.data.candidates[0].content.parts[0].text
          .trim()
          .split(" ")[0];
    } 
    else {
      return res.status(400).json({
        is_success: false,
        error: "Invalid key"
      });
    }

    res.status(200).json({
      is_success: true,
      official_email: OFFICIAL_EMAIL,
      data: result
    });
  } catch (err) {
    res.status(500).json({
      is_success: false,
      error: "Server error"
    });
  }
});

/* ---------------- START SERVER ---------------- */
const PORT = 3000;
app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});
