import cors from "cors";
import express from "express";
import Event from "./models/Event.js";

const app = express();

app.use(cors({ origin: process.env.FRONTEND_URL || "http://localhost:5173" }));
app.use(express.json({ limit: "10kb" }));

app.get("/api/health", (_req, res) => {
  res.json({ status: "ok" });
});

app.post("/api/login", (req, res) => {
  const { email, password } = req.body || {};
  if (email !== process.env.ADMIN_EMAIL || password !== process.env.ADMIN_PASSWORD) {
    return res.status(401).json({ message: "Invalid email or password." });
  }
  return res.json({ email });
});

app.get("/api/events", async (_req, res, next) => {
  try {
    const events = await Event.find().sort({ date: 1 }).lean();
    return res.json(events);
  } catch (error) {
    return next(error);
  }
});

app.post("/api/events", async (req, res, next) => {
  try {
    const { title, date, location = "", description = "" } = req.body || {};
    if (typeof title !== "string" || !title.trim() || !date || Number.isNaN(Date.parse(date))) {
      return res.status(400).json({ message: "A valid event name and date are required." });
    }
    const event = await Event.create({ title, date, location, description });
    return res.status(201).json(event);
  } catch (error) {
    if (error.name === "ValidationError") {
      return res.status(400).json({ message: error.message });
    }
    return next(error);
  }
});

app.get("/api/events/:id", async (req, res, next) => {
  try {
    const event = await Event.findById(req.params.id).lean();
    if (!event) return res.status(404).json({ message: "Event not found." });
    return res.json(event);
  } catch (error) {
    if (error.name === "CastError") return res.status(404).json({ message: "Event not found." });
    return next(error);
  }
});

app.put("/api/events/:id", async (req, res, next) => {
  try {
    const { title, date, location = "", description = "" } = req.body || {};
    if (typeof title !== "string" || !title.trim() || !date || Number.isNaN(Date.parse(date))) {
      return res.status(400).json({ message: "A valid event name and date are required." });
    }
    const event = await Event.findByIdAndUpdate(
      req.params.id,
      { title, date, location, description },
      { new: true, runValidators: true },
    );
    if (!event) return res.status(404).json({ message: "Event not found." });
    return res.json(event);
  } catch (error) {
    if (error.name === "CastError") return res.status(404).json({ message: "Event not found." });
    if (error.name === "ValidationError") return res.status(400).json({ message: error.message });
    return next(error);
  }
});

app.delete("/api/events/:id", async (req, res, next) => {
  try {
    const event = await Event.findByIdAndDelete(req.params.id);
    if (!event) return res.status(404).json({ message: "Event not found." });
    return res.json({ message: "Event deleted." });
  } catch (error) {
    if (error.name === "CastError") return res.status(404).json({ message: "Event not found." });
    return next(error);
  }
});

app.use((error, _req, res, _next) => {
  console.error(error);
  return res.status(500).json({ message: "An unexpected server error occurred." });
});

export default app;
