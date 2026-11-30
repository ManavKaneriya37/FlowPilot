import express from "express";
const app = express();
import cors from "cors";

app.use(cors());
app.use(express.json());

app.get("/", (req, res) => {
  res.send("Welcome to FlowPilot API");
});

app.get("/health", (req, res) => {
  res.status(200).json({
    status: "ok",
    service: "FlowPilot API",
    timestamp: new Date().toISOString(),
  });
});

export default app;