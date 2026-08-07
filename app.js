import express from "express";
import cors from "cors";
import dotenv from "dotenv";

dotenv.config({ override: true });

import aiRoutes from "./src/routes/aiRoutes.js";

const app = express();

const PORT = process.env.PORT || 3001;

app.use(
  cors({
    origin: "http://localhost:5173",
  })
);

app.use(
  express.json({
    limit: "15mb",
  })
);

app.get("/api/health", (req, res) => {
  res.json({
    ok: true,
    openaiConfigured: Boolean(process.env.OPENAI_API_KEY),
    model: process.env.OPENAI_MODEL || "gpt-4.1-mini",
  });
});

app.use("/api/ai", aiRoutes);

app.use((req, res) => {
  res.status(404).json({
    error: "Route not found.",
  });
});

app.listen(PORT, () => {
  console.log(`Backend running at http://localhost:${PORT}`);

  console.log(
    `OpenAI configured: ${
      process.env.OPENAI_API_KEY ? "Yes" : "No"
    }`
  );
});