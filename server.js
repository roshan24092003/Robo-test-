import express from "express";
import cors from "cors";
import dotenv from "dotenv";
import path from "path";
import { fileURLToPath } from "url";
import Groq from "groq-sdk";
import fs from "fs";

dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
app.use(express.json());
app.use(cors());

// --------------------------
// STATIC FRONTEND
// --------------------------
app.use(express.static(path.join(__dirname, "public")));

// --------------------------
// GROQ CLIENT
// --------------------------
const groq = new Groq({
  apiKey: process.env.GROQ_API_KEY,
});

// --------------------------
// /generate API
// --------------------------
app.post("/generate", async (req, res) => {
  try {
    const { feature } = req.body;

    const completion = await groq.chat.completions.create({
      model: "llama-3.1-8b-instant",
      messages: [
        {
          role: "user",
          content: `Generate detailed test cases for: ${feature}.
          
          Include:
          - Test Case ID
          - Title
          - Preconditions
          - Test Steps
          - Expected Results
          - Boundary Value Analysis`
        }
      ]
    });

    return res.json({ 
      testcases: completion.choices[0].message.content 
    });

  } catch (error) {
    console.error("Groq API Error:", error);
    return res.status(500).json({ error: "Groq API error" });
  }
});

// --------------------------
// CONTACT FORM API
// --------------------------
app.post("/contact", (req, res) => {
  const { name, email, subject, message } = req.body;

  console.log("📩 New Contact Message:");
  console.log(req.body);

  const filePath = path.join(__dirname, "messages.json");

  let existing = [];
  if (fs.existsSync(filePath)) {
    try {
      existing = JSON.parse(fs.readFileSync(filePath, "utf8"));
    } catch (err) {
      existing = [];
    }
  }

  existing.push({
    name,
    email,
    subject,
    message,
    time: new Date().toISOString()
  });

  fs.writeFileSync(filePath, JSON.stringify(existing, null, 2));

  return res.json({ message: "Message received successfully!" });
});

// --------------------------
// FALLBACK ROUTE (Express 5 SAFE)
// --------------------------
app.get( (req, res) => {
  res.sendFile(path.join(__dirname, "public", "index.html"));
});

// --------------------------
// START SERVER
// --------------------------
const PORT = process.env.PORT || 5000;
app.listen(PORT, () => {
  console.log(`🚀 Server running at http://localhost:${PORT}`);
});
