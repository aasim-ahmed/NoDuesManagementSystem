import mongoose from "mongoose";

const ClearanceSchema = new mongoose.Schema({
    student: { type: mongoose.Schema.Types.ObjectId, ref: "Student", required: true, index: true },
    department: { type: String, required: true, trim: true },
    semester: { type: Number, required: true },
    message: { type: String, trim: true, maxlength: 1000, default: "" },
    status: { type: String, enum: ["Pending", "Approved", "Rejected"], default: "Pending", index: true },
    hodRemark: { type: String, trim: true, maxlength: 1000, default: "" },
    reviewedBy: { type: mongoose.Schema.Types.ObjectId, ref: "Hod" },
    reviewedAt: { type: Date },
    certificateNo: { type: String },
    // Snapshot of the dues summary at the time of the request
    progress: { type: Number, default: 0 },
}, { timestamps: true });

const Clearance = mongoose.model("Clearance", ClearanceSchema);
export default Clearance;
