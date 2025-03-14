import express from 'express';
import cors from 'cors';
import "dotenv/config";
import bodyParser from 'body-parser';
import StudentRouter from './routes/studentRoute.js';
import FacultyRouter from './routes/facultyRoute.js';
import HodRouter from './routes/hodRoute.js';
import ConnectDB from './config/dbConfig.js';

// Uncomment this line if authentication is required
// import authMiddleware from './middleware/authMiddleware.js';

const app = express();

// Middleware Setup
app.use(express.json({ limit: "50mb" }));  // Allow large image uploads
app.use(express.urlencoded({ extended: true, limit: "50mb" }));  
app.use(bodyParser.json());
app.use(cors());

// Default Route
app.get('/', (req, res) => {
    res.send("Hello, World!");
});

// Routes
app.use("/Student", StudentRouter);
app.use("/Faculty", FacultyRouter);
app.use("/Hod", HodRouter);

// Database Connection
ConnectDB();

// Start Server
const PORT = process.env.PORT || 5000;
app.listen(PORT, () => {
    console.log(`Server running on port ${PORT}`);
});
