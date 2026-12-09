import express from "express";
import cors from "cors";
import "dotenv/config";
import mongoose from "mongoose";
import StudentRouter from "./routes/studentRoute.js";
import FacultyRouter from "./routes/facultyRoute.js";
import HodRouter from "./routes/hodRoute.js";
import ClearanceRouter from "./routes/clearanceRoute.js";
import NotificationRouter from "./routes/notificationRoute.js";
import ConnectDB from "./config/dbConfig.js";

if (!process.env.SECRET_KEY) {
    console.error("SECRET_KEY is not set. Add it to backend/.env");
    process.exit(1);
}

const app = express();

app.use(express.json({ limit: "5mb" })); // profile photos are sent as base64
app.use(express.urlencoded({ extended: true, limit: "5mb" }));
app.use(cors({ origin: process.env.CLIENT_URL ? process.env.CLIENT_URL.split(",") : true }));

app.get("/", (req, res) => res.json({ name: "PITS Dues Clearance for Students API", status: "ok" }));
app.get("/health", (req, res) =>
    res.json({ status: "ok", db: mongoose.connection.readyState === 1 ? "connected" : "disconnected" })
);

app.use("/Student", StudentRouter);
app.use("/Faculty", FacultyRouter);
app.use("/Hod", HodRouter);
app.use("/Clearance", ClearanceRouter);
app.use("/Notifications", NotificationRouter);

app.use((req, res) => res.status(404).json({ error: `Route ${req.method} ${req.path} not found` }));

// eslint-disable-next-line no-unused-vars
app.use((err, req, res, next) => {
    if (err.type === "entity.too.large") return res.status(413).json({ error: "Upload is too large" });
    if (err.name === "CastError") return res.status(400).json({ error: "Invalid id" });
    console.error(err);
    res.status(500).json({ error: "Internal server error" });
});

ConnectDB();

const PORT = process.env.PORT || 5900;
app.listen(PORT, () => console.log(`Server running on port ${PORT}`));
