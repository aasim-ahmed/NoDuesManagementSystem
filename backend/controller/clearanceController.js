import Clearance from "../models/clearanceModel.js";
import StudentModel from "../models/studentModel.js";
import Hod from "../models/hodModel.js";
import { notify } from "../models/notificationModel.js";
import { facultyForClass, buildSummary } from "../utils/clearance.js";
import { deptRegex, sameDept } from "../utils/departments.js";

const STUDENT_FIELDS = "firstname lastname rollNumber email branch semester section year phonenumber";

const certificateNo = () =>
    `ND-${new Date().getFullYear()}-${Math.random().toString(36).slice(2, 7).toUpperCase()}`;

const summaryFor = async (student) => buildSummary(student, await facultyForClass(student.semester, student.section));

const approve = async (doc, hodId, remark) => {
    doc.status = "Approved";
    doc.hodRemark = remark || "";
    doc.reviewedBy = hodId;
    doc.reviewedAt = new Date();
    doc.certificateNo = doc.certificateNo || certificateNo();
    await doc.save();
    await notify({ id: doc.student._id || doc.student, role: "student" }, {
        title: "Dues clearance approved",
        message: `Your clearance has been approved. Certificate ${doc.certificateNo} is ready to download.`,
        kind: "success", link: "/dues",
    });
    return doc;
};

const clearanceController = {
    // Student raises a clearance request once every subject item is approved
    create: async (req, res) => {
        try {
            const student = await StudentModel.findById(req.user.id);
            if (!student) return res.status(404).json({ error: "Student not found" });

            const existing = await Clearance.findOne({ student: student._id, status: { $in: ["Pending", "Approved"] } });
            if (existing?.status === "Pending") return res.status(400).json({ error: "You already have a request awaiting review" });
            if (existing?.status === "Approved") return res.status(400).json({ error: "Your clearance has already been approved" });

            const summary = await summaryFor(student);
            if (!summary.eligibleForClearance) {
                return res.status(400).json({
                    error: summary.totals.subjects === 0
                        ? "No subjects are assigned to your class yet"
                        : `All items must be approved first (${summary.totals.approvedItems}/${summary.totals.totalItems} approved)`,
                });
            }

            const doc = await Clearance.create({
                student: student._id, department: student.branch, semester: student.semester,
                message: String(req.body.message || "").slice(0, 1000), progress: summary.progress,
            });

            const hods = await Hod.find({ department: deptRegex(student.branch) }).select("_id");
            await notify(hods.map((h) => ({ id: h._id, role: "hod" })), {
                title: "New clearance request",
                message: `${student.firstname} ${student.lastname} (${student.rollNumber}) requested dues clearance.`,
                kind: "info", link: "/hodapproval",
            });

            res.status(201).json(doc);
        } catch (error) {
            res.status(500).json({ error: error.message });
        }
    },

    mine: async (req, res) => {
        try {
            res.json(await Clearance.find({ student: req.user.id }).sort({ createdAt: -1 }));
        } catch (error) {
            res.status(500).json({ error: error.message });
        }
    },

    // HOD: requests from their department, optional ?status=
    department: async (req, res) => {
        try {
            const hod = await Hod.findById(req.user.id);
            if (!hod) return res.status(404).json({ error: "HOD not found" });
            const query = { department: deptRegex(hod.department) };
            if (req.query.status) query.status = req.query.status;
            res.json(await Clearance.find(query).populate("student", STUDENT_FIELDS).sort({ createdAt: -1 }));
        } catch (error) {
            res.status(500).json({ error: error.message });
        }
    },

    decide: async (req, res) => {
        try {
            const { decision, remark } = req.body;
            if (!["Approved", "Rejected"].includes(decision)) return res.status(400).json({ error: "Decision must be Approved or Rejected" });

            const [hod, doc] = await Promise.all([Hod.findById(req.user.id), Clearance.findById(req.params.id).populate("student")]);
            if (!hod) return res.status(404).json({ error: "HOD not found" });
            if (!doc || !doc.student) return res.status(404).json({ error: "Request not found" });
            if (!sameDept(doc.student.branch, hod.department)) return res.status(403).json({ error: "This student is not in your department" });
            if (doc.status !== "Pending") return res.status(400).json({ error: `Request is already ${doc.status.toLowerCase()}` });

            if (decision === "Approved") {
                const summary = await summaryFor(doc.student);
                if (!summary.eligibleForClearance) return res.status(400).json({ error: "Student still has pending or rejected items" });
                await approve(doc, hod._id, remark);
            } else {
                if (!remark?.trim()) return res.status(400).json({ error: "Please add a remark explaining the rejection" });
                doc.status = "Rejected";
                doc.hodRemark = remark.trim();
                doc.reviewedBy = hod._id;
                doc.reviewedAt = new Date();
                await doc.save();
                await notify({ id: doc.student._id, role: "student" }, {
                    title: "Clearance request rejected",
                    message: `Remark from HOD: ${doc.hodRemark}`, kind: "danger", link: "/dues",
                });
            }
            res.json(doc);
        } catch (error) {
            res.status(500).json({ error: error.message });
        }
    },

    // HOD issues clearance directly for an eligible student who hasn't requested yet
    issue: async (req, res) => {
        try {
            const [hod, student] = await Promise.all([Hod.findById(req.user.id), StudentModel.findById(req.params.studentId)]);
            if (!hod) return res.status(404).json({ error: "HOD not found" });
            if (!student) return res.status(404).json({ error: "Student not found" });
            if (!sameDept(student.branch, hod.department)) return res.status(403).json({ error: "This student is not in your department" });

            const existing = await Clearance.findOne({ student: student._id, status: { $in: ["Pending", "Approved"] } });
            if (existing?.status === "Approved") return res.status(400).json({ error: "Clearance already approved" });

            const summary = await summaryFor(student);
            if (!summary.eligibleForClearance) return res.status(400).json({ error: "Student still has pending or rejected items" });

            const doc = existing || new Clearance({ student: student._id, department: student.branch, semester: student.semester, progress: summary.progress });
            await approve(doc, hod._id, req.body.remark);
            res.status(existing ? 200 : 201).json(doc);
        } catch (error) {
            res.status(500).json({ error: error.message });
        }
    },

    // Certificate data: visible to the student it belongs to, or an HOD of that department
    getOne: async (req, res) => {
        try {
            const doc = await Clearance.findById(req.params.id).populate("student", STUDENT_FIELDS).populate("reviewedBy", "fullName department");
            if (!doc || !doc.student) return res.status(404).json({ error: "Not found" });
            if (req.user.role === "student" && String(doc.student._id) !== req.user.id) return res.status(403).json({ error: "Forbidden" });
            if (req.user.role === "hod") {
                const hod = await Hod.findById(req.user.id);
                if (!hod || !sameDept(doc.student.branch, hod.department)) return res.status(403).json({ error: "Forbidden" });
            }
            res.json(doc);
        } catch (error) {
            res.status(500).json({ error: error.message });
        }
    },
};

export default clearanceController;
