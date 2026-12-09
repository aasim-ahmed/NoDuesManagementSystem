import bcrypt from "bcryptjs";
import Hod from "../models/hodModel.js";
import StudentModel from "../models/studentModel.js";
import Faculty from "../models/facultyModel.js";
import Clearance from "../models/clearanceModel.js";
import { signToken, hashPassword, validatePassword, changePasswordHandler, resetPasswordHandler } from "../utils/auth.js";
import { buildSummaries } from "../utils/clearance.js";
import { deptRegex } from "../utils/departments.js";

const UPDATABLE_FIELDS = ["fullName", "phonenumber"];

const hodController = {
    register: async (req, res) => {
        const { fullName, email, department, employeeId, password, phonenumber } = req.body;
        try {
            if (!fullName || !email || !department || !employeeId || !phonenumber) return res.status(400).json({ error: "All fields are required" });
            const invalid = validatePassword(password);
            if (invalid) return res.status(400).json({ error: invalid });

            const mail = String(email).toLowerCase().trim();
            if (await Hod.findOne({ email: mail })) return res.status(400).json({ error: "Email already registered" });
            if (await Hod.findOne({ employeeId: String(employeeId).trim() })) return res.status(400).json({ error: "Employee ID already registered" });
            if (await Hod.findOne({ department: deptRegex(department) })) return res.status(400).json({ error: "This department already has an HOD account" });

            const saved = await Hod.create({
                fullName, email: mail, department, employeeId: String(employeeId).trim(), password: await hashPassword(password), phonenumber,
            });
            res.status(201).json({ token: signToken(saved._id, "hod"), user: saved, role: "hod" });
        } catch (error) {
            if (error.name === "ValidationError") return res.status(400).json({ error: Object.values(error.errors)[0].message });
            console.error("Registration error:", error);
            res.status(500).json({ error: "Server error" });
        }
    },

    login: async (req, res) => {
        try {
            const { employeeId, password } = req.body;
            if (!employeeId || !password) return res.status(400).json({ error: "Employee ID and password are required" });
            const hod = await Hod.findOne({ employeeId: String(employeeId).trim() });
            if (!hod || !(await bcrypt.compare(password, hod.password))) {
                return res.status(400).json({ error: "Invalid employee ID or password" });
            }
            res.json({ token: signToken(hod._id, "hod"), user: hod, role: "hod" });
        } catch (error) {
            console.error("Login error:", error);
            res.status(500).json({ error: "Server error" });
        }
    },

    getProfile: async (req, res) => {
        try {
            const hod = await Hod.findById(req.params.id);
            if (!hod) return res.status(404).json({ error: "User not found" });
            res.json(hod);
        } catch (error) {
            res.status(500).json({ error: "Server error" });
        }
    },

    updateUser: async (req, res) => {
        try {
            const update = Object.fromEntries(UPDATABLE_FIELDS.filter((k) => req.body[k] !== undefined).map((k) => [k, req.body[k]]));
            const hod = await Hod.findByIdAndUpdate(req.params.id, update, { new: true, runValidators: true });
            if (!hod) return res.status(404).json({ error: "User not found" });
            res.json(hod);
        } catch (error) {
            res.status(500).json({ error: "Server error" });
        }
    },

    deleteUser: async (req, res) => {
        try {
            const hod = await Hod.findByIdAndDelete(req.params.id);
            if (!hod) return res.status(404).json({ error: "User not found" });
            res.json({ message: "Account deleted successfully" });
        } catch (error) {
            res.status(500).json({ error: "Server error" });
        }
    },

    changePassword: changePasswordHandler(Hod),
    resetPassword: resetPasswordHandler(Hod, "employeeId"),

    // Every student in the HOD's department with their dues summary and latest clearance request
    getDepartmentStudents: async (req, res) => {
        try {
            const hod = await Hod.findById(req.params.id);
            if (!hod) return res.status(404).json({ error: "HOD not found" });

            const students = await StudentModel.find({ branch: deptRegex(hod.department) }).sort({ semester: 1, section: 1, rollNumber: 1 });
            const [summaries, requests] = await Promise.all([
                buildSummaries(students),
                Clearance.find({ student: { $in: students.map((s) => s._id) } }).sort({ createdAt: -1 }),
            ]);
            const latest = new Map();
            requests.forEach((r) => { if (!latest.has(String(r.student))) latest.set(String(r.student), r); });

            res.json(students.map((st, i) => ({ ...st.toJSON(), summary: summaries[i], clearance: latest.get(String(st._id)) || null })));
        } catch (error) {
            res.status(500).json({ error: error.message });
        }
    },

    getStats: async (req, res) => {
        try {
            const hod = await Hod.findById(req.params.id);
            if (!hod) return res.status(404).json({ error: "HOD not found" });
            const dept = deptRegex(hod.department);
            const studentIds = (await StudentModel.find({ branch: dept }).select("_id")).map((s) => s._id);
            const [students, faculty, pending, approved, rejected] = await Promise.all([
                studentIds.length,
                Faculty.countDocuments({ department: dept }),
                Clearance.countDocuments({ student: { $in: studentIds }, status: "Pending" }),
                Clearance.countDocuments({ student: { $in: studentIds }, status: "Approved" }),
                Clearance.countDocuments({ student: { $in: studentIds }, status: "Rejected" }),
            ]);
            res.json({ students, faculty, pending, approved, rejected });
        } catch (error) {
            res.status(500).json({ error: error.message });
        }
    },
};

export default hodController;
