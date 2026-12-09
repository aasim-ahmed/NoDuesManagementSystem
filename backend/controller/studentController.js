import bcrypt from "bcryptjs";
import StudentModel from "../models/studentModel.js";
import Faculty from "../models/facultyModel.js";
import Hod from "../models/hodModel.js";
import Clearance from "../models/clearanceModel.js";
import { notify } from "../models/notificationModel.js";
import { signToken, hashPassword, validatePassword, changePasswordHandler, resetPasswordHandler } from "../utils/auth.js";
import { facultyForClass, buildSummary, ITEM_KEYS } from "../utils/clearance.js";
import { deptRegex } from "../utils/departments.js";

const STATUS_VALUES = ["Pending", "Approved", "Rejected"];
const UPDATABLE_FIELDS = ["firstname", "lastname", "phonenumber", "branch", "year", "section", "semester", "dob"];

const studentController = {
    register: async (req, res) => {
        const { firstName, lastName, email, password, rollNumber, branch, year, section, semester, phoneNumber, dateOfBirth } = req.body;
        try {
            if (!firstName || !lastName || !email || !rollNumber || !branch || !year || !section || !semester || !phoneNumber || !dateOfBirth) {
                return res.status(400).json({ error: "All fields are required" });
            }
            const invalid = validatePassword(password);
            if (invalid) return res.status(400).json({ error: invalid });

            const roll = String(rollNumber).toUpperCase().trim();
            const mail = String(email).toLowerCase().trim();
            const existing = await StudentModel.findOne({ $or: [{ rollNumber: roll }, { email: mail }] });
            if (existing) {
                return res.status(400).json({
                    error: existing.rollNumber === roll ? "Student with this roll number already exists" : "Email is already registered",
                });
            }

            const saved = await StudentModel.create({
                firstname: firstName, lastname: lastName, email: mail, password: await hashPassword(password),
                rollNumber: roll, branch, year, section, semester, phonenumber: phoneNumber, dob: dateOfBirth,
            });
            res.status(201).json({ token: signToken(saved._id, "student"), user: saved, role: "student" });
        } catch (error) {
            if (error.name === "ValidationError") return res.status(400).json({ error: Object.values(error.errors)[0].message });
            console.error("Registration error:", error);
            res.status(500).json({ error: "Server error during registration" });
        }
    },

    login: async (req, res) => {
        try {
            const { rollNumber, password } = req.body;
            if (!rollNumber || !password) return res.status(400).json({ error: "Roll number and password are required" });
            const user = await StudentModel.findOne({ rollNumber: String(rollNumber).toUpperCase().trim() });
            if (!user || !(await bcrypt.compare(password, user.password))) {
                return res.status(400).json({ error: "Invalid roll number or password" });
            }
            res.json({ token: signToken(user._id, "student"), user, role: "student" });
        } catch (error) {
            res.status(500).json({ error: error.message });
        }
    },

    getProfile: async (req, res) => {
        try {
            const user = await StudentModel.findById(req.params.id);
            if (!user) return res.status(404).json({ error: "User not found" });
            res.json(user);
        } catch (err) {
            res.status(500).json({ error: err.message });
        }
    },

    updateUser: async (req, res) => {
        try {
            const update = Object.fromEntries(UPDATABLE_FIELDS.filter((k) => req.body[k] !== undefined).map((k) => [k, req.body[k]]));
            const user = await StudentModel.findByIdAndUpdate(req.params.id, update, { new: true, runValidators: true });
            if (!user) return res.status(404).json({ error: "User not found" });
            res.json(user);
        } catch (err) {
            if (err.name === "ValidationError") return res.status(400).json({ error: Object.values(err.errors)[0].message });
            res.status(500).json({ error: err.message });
        }
    },

    deleteUser: async (req, res) => {
        try {
            const user = await StudentModel.findByIdAndDelete(req.params.id);
            if (!user) return res.status(404).json({ error: "User not found" });
            await Clearance.deleteMany({ student: user._id });
            res.json({ message: "Account deleted successfully" });
        } catch (error) {
            res.status(500).json({ error: error.message });
        }
    },

    changePassword: changePasswordHandler(StudentModel),
    resetPassword: resetPasswordHandler(StudentModel, "rollNumber", (user, body) =>
        body.dateOfBirth && new Date(user.dob).toISOString().slice(0, 10) === String(body.dateOfBirth).slice(0, 10)
    ),

    // Staff-only list; optional filters ?semester=&section=&branch=
    getList: async (req, res) => {
        try {
            const query = {};
            if (req.query.semester) query.semester = Number(req.query.semester);
            if (req.query.section) query.section = String(req.query.section).toUpperCase();
            if (req.query.branch) query.branch = deptRegex(req.query.branch);
            const students = await StudentModel.find(query).sort({ rollNumber: 1 });
            res.json(students);
        } catch (error) {
            res.status(500).json({ error: error.message });
        }
    },

    // Per-subject dues summary for the logged-in student
    getSummary: async (req, res) => {
        try {
            const student = await StudentModel.findById(req.params.id);
            if (!student) return res.status(404).json({ error: "Student not found" });
            const summary = buildSummary(student, await facultyForClass(student.semester, student.section));
            const clearance = await Clearance.findOne({ student: student._id }).sort({ createdAt: -1 });
            res.json({ student, ...summary, clearance });
        } catch (error) {
            res.status(500).json({ error: error.message });
        }
    },

    // Faculty updates the status of one subject's items for a student
    updateStatus: async (req, res) => {
        const { studentId, subject } = req.body;
        try {
            if (!studentId || !subject) return res.status(400).json({ success: false, error: "studentId and subject are required" });

            const [student, faculty] = await Promise.all([StudentModel.findById(studentId), Faculty.findById(req.user.id)]);
            if (!student) return res.status(404).json({ success: false, error: "Student not found" });
            if (!faculty) return res.status(404).json({ success: false, error: "Faculty not found" });

            const teaches = faculty.teachingDetails.some((d) =>
                d.subject === subject && Number(d.semester) === Number(student.semester) &&
                String(d.section).trim().toUpperCase() === String(student.section).trim().toUpperCase()
            );
            if (!teaches) return res.status(403).json({ success: false, error: "You don't teach this subject to this student's class" });

            const current = student.submissions.get(subject) || {};
            const next = {};
            for (const key of ITEM_KEYS) {
                const value = req.body[key] ?? current[key] ?? "Pending";
                next[key] = value === "Not Submitted" ? "Pending" : value;
                if (!STATUS_VALUES.includes(next[key])) return res.status(400).json({ success: false, error: `Invalid status for ${key}` });
            }
            student.submissions.set(subject, next);
            await student.save();

            const changed = ITEM_KEYS.filter((k) => next[k] !== (current[k] || "Pending") && next[k] !== "Pending");
            if (changed.length) {
                const label = { assignment: "Assignment", labManual: "Lab manual", presentation: "Presentation" };
                const anyRejected = changed.some((k) => next[k] === "Rejected");
                await notify({ id: student._id, role: "student" }, {
                    title: `${subject} updated`,
                    message: changed.map((k) => `${label[k]}: ${next[k]}`).join(" · ") + ` — by ${faculty.firstName} ${faculty.lastName}`,
                    kind: anyRejected ? "danger" : "success",
                    link: "/dues",
                });
            }

            res.json({ success: true, message: "Status updated successfully", submission: next });
        } catch (error) {
            console.error("Update error:", error);
            res.status(500).json({ success: false, error: "Server error while updating status" });
        }
    },

    // Lightweight count used by the student dashboard to show which HOD reviews them
    getDepartmentHod: async (req, res) => {
        try {
            const student = await StudentModel.findById(req.params.id);
            if (!student) return res.status(404).json({ error: "Student not found" });
            const hod = await Hod.findOne({ department: deptRegex(student.branch) }).select("fullName email department");
            res.json(hod);
        } catch (error) {
            res.status(500).json({ error: error.message });
        }
    },
};

export default studentController;
