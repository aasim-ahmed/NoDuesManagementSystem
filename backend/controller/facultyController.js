import bcrypt from "bcryptjs";
import Faculty from "../models/facultyModel.js";
import StudentModel from "../models/studentModel.js";
import { signToken, hashPassword, validatePassword, changePasswordHandler, resetPasswordHandler } from "../utils/auth.js";
import { ITEM_KEYS } from "../utils/clearance.js";

const norm = (s) => String(s ?? "").trim().toUpperCase();
const UPDATABLE_FIELDS = ["firstName", "lastName", "department", "experience", "specialization", "contactNumber", "address", "photo"];
const MAX_PHOTO_BYTES = 2 * 1024 * 1024 * 1.37; // ~2MB file as base64

const facultyController = {
    register: async (req, res) => {
        try {
            const { firstName, lastName, email, password, department, employeeId } = req.body;
            if (!firstName || !lastName || !email || !department || !employeeId) {
                return res.status(400).json({ error: "All fields are required" });
            }
            const invalid = validatePassword(password);
            if (invalid) return res.status(400).json({ error: invalid });

            const mail = String(email).toLowerCase().trim();
            const empId = String(employeeId).trim();
            const existing = await Faculty.findOne({ $or: [{ email: mail }, { employeeId: empId }] });
            if (existing) {
                return res.status(400).json({
                    error: existing.email === mail ? "Faculty with this email already exists" : "Faculty with this employee ID already exists",
                });
            }

            const saved = await Faculty.create({
                firstName, lastName, email: mail, password: await hashPassword(password), department, employeeId: empId,
            });
            res.status(201).json({ token: signToken(saved._id, "faculty"), user: saved, faculty: saved, role: "faculty" });
        } catch (error) {
            res.status(500).json({ error: error.message });
        }
    },

    login: async (req, res) => {
        try {
            const { employeeId, password } = req.body;
            if (!employeeId || !password) return res.status(400).json({ error: "Employee ID and password are required" });
            const faculty = await Faculty.findOne({ employeeId: String(employeeId).trim() });
            if (!faculty || !(await bcrypt.compare(password, faculty.password))) {
                return res.status(400).json({ error: "Invalid employee ID or password" });
            }
            res.json({ token: signToken(faculty._id, "faculty"), user: faculty, faculty, role: "faculty" });
        } catch (error) {
            res.status(500).json({ error: error.message });
        }
    },

    getProfile: async (req, res) => {
        try {
            const faculty = await Faculty.findById(req.params.id);
            if (!faculty) return res.status(404).json({ error: "User not found" });
            res.json(faculty);
        } catch (error) {
            res.status(500).json({ error: error.message });
        }
    },

    updateUser: async (req, res) => {
        try {
            const update = Object.fromEntries(UPDATABLE_FIELDS.filter((k) => req.body[k] !== undefined).map((k) => [k, req.body[k]]));
            if (update.photo && update.photo.length > MAX_PHOTO_BYTES) return res.status(400).json({ error: "Photo must be under 2 MB" });
            const faculty = await Faculty.findByIdAndUpdate(req.params.id, update, { new: true, runValidators: true });
            if (!faculty) return res.status(404).json({ error: "User not found" });
            res.json(faculty);
        } catch (error) {
            res.status(500).json({ error: error.message });
        }
    },

    deleteUser: async (req, res) => {
        try {
            const faculty = await Faculty.findByIdAndDelete(req.params.id);
            if (!faculty) return res.status(404).json({ error: "User not found" });
            res.json({ message: "Account deleted successfully" });
        } catch (error) {
            res.status(500).json({ error: error.message });
        }
    },

    changePassword: changePasswordHandler(Faculty),
    resetPassword: resetPasswordHandler(Faculty, "employeeId"),

    addTeachingDetail: async (req, res) => {
        try {
            const semester = Number(req.body.semester);
            const section = norm(req.body.section);
            const subject = String(req.body.subject || "").trim();
            if (!semester || !section || !subject) return res.status(400).json({ error: "Semester, section and subject are required" });

            const faculty = await Faculty.findById(req.params.id);
            if (!faculty) return res.status(404).json({ error: "Faculty not found" });

            const duplicate = faculty.teachingDetails.some((d) =>
                Number(d.semester) === semester && norm(d.section) === section && d.subject.toLowerCase() === subject.toLowerCase());
            if (duplicate) return res.status(400).json({ error: "This class and subject is already added" });

            faculty.teachingDetails.push({ semester, section, subject });
            await faculty.save();
            res.json({ message: "Teaching details added successfully", faculty });
        } catch (error) {
            res.status(500).json({ error: error.message });
        }
    },

    getTeachingDetails: async (req, res) => {
        try {
            const faculty = await Faculty.findById(req.params.id);
            if (!faculty) return res.status(404).json({ error: "Faculty not found" });
            res.json(faculty.teachingDetails);
        } catch (error) {
            res.status(500).json({ error: error.message });
        }
    },

    deleteTeachingDetail: async (req, res) => {
        try {
            const { id, detailId } = req.params;
            const faculty = await Faculty.findById(id);
            if (!faculty) return res.status(404).json({ error: "Faculty not found" });
            faculty.teachingDetails = faculty.teachingDetails.filter((d) => d._id.toString() !== detailId);
            await faculty.save();
            res.json({ message: "Teaching detail deleted successfully", faculty, updatedTeachingDetails: faculty.teachingDetails });
        } catch (error) {
            res.status(500).json({ error: error.message });
        }
    },

    updatePhoto: async (req, res) => {
        try {
            const { photo } = req.body;
            if (!photo) return res.status(400).json({ error: "Photo is required" });
            if (photo.length > MAX_PHOTO_BYTES) return res.status(400).json({ error: "Photo must be under 2 MB" });
            const faculty = await Faculty.findByIdAndUpdate(req.params.id, { photo }, { new: true });
            if (!faculty) return res.status(404).json({ error: "User not found" });
            res.json({ message: "Photo updated successfully", faculty });
        } catch (error) {
            res.status(500).json({ error: error.message });
        }
    },

    // Students in every class this faculty teaches, one row per (student, subject)
    getMyStudents: async (req, res) => {
        try {
            const faculty = await Faculty.findById(req.params.id);
            if (!faculty) return res.status(404).json({ error: "Faculty not found" });
            const classes = faculty.teachingDetails;
            if (!classes.length) return res.json({ classes: [], rows: [] });

            const semesters = [...new Set(classes.map((c) => Number(c.semester)))];
            const students = await StudentModel.find({ semester: { $in: semesters } }).sort({ rollNumber: 1 });

            const rows = [];
            for (const st of students) {
                for (const c of classes) {
                    if (Number(c.semester) !== Number(st.semester) || norm(c.section) !== norm(st.section)) continue;
                    const sub = st.submissions.get(c.subject) || {};
                    rows.push({
                        id: `${st._id}-${c.subject}`,
                        studentId: st._id,
                        studentName: `${st.firstname} ${st.lastname}`,
                        rollNumber: st.rollNumber,
                        email: st.email,
                        branch: st.branch,
                        semester: st.semester,
                        section: st.section,
                        subject: c.subject,
                        updatedAt: st.updatedAt,
                        items: Object.fromEntries(ITEM_KEYS.map((k) => [k, sub[k] && sub[k] !== "Not Submitted" ? sub[k] : "Pending"])),
                    });
                }
            }
            res.json({ classes, rows });
        } catch (error) {
            res.status(500).json({ error: error.message });
        }
    },

    getAllFaculty: async (req, res) => {
        try {
            const query = req.query.department ? { department: req.query.department } : {};
            const list = await Faculty.find(query).select("-photo").sort({ lastName: 1, firstName: 1 });
            res.json(list);
        } catch (error) {
            res.status(500).json({ error: error.message });
        }
    },

    getFacultyBySubject: async (req, res) => {
        try {
            const list = await Faculty.find({ "teachingDetails.subject": req.params.subject }).select("-photo");
            res.json(list);
        } catch (error) {
            res.status(500).json({ error: error.message });
        }
    },

    getFacultyBySemesterSection: async (req, res) => {
        try {
            const semester = Number(req.params.semester);
            const section = norm(req.params.section);
            const list = await Faculty.find({ teachingDetails: { $elemMatch: { semester, section } } }).select("-photo");
            res.json(list.map((f) => ({
                ...f.toJSON(),
                teachingDetails: f.teachingDetails.filter((d) => Number(d.semester) === semester && norm(d.section) === section),
            })));
        } catch (error) {
            res.status(500).json({ error: error.message });
        }
    },
};

export default facultyController;
