import express from "express"
import cors from "cors"

const app = express();

// Middleware
app.use(cors());
app.use(express.json())

app.get("/api/health", (req, res) => {
  res.json({ ok: true });
});

export default app;