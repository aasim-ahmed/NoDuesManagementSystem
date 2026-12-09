import mongoose from "mongoose";

const NotificationSchema = new mongoose.Schema({
    recipient: { type: mongoose.Schema.Types.ObjectId, required: true, index: true },
    recipientRole: { type: String, enum: ["student", "faculty", "hod"], required: true },
    title: { type: String, required: true, trim: true },
    message: { type: String, required: true, trim: true },
    kind: { type: String, enum: ["info", "success", "warning", "danger"], default: "info" },
    link: { type: String },
    read: { type: Boolean, default: false, index: true },
}, { timestamps: true });

const Notification = mongoose.model("Notification", NotificationSchema);

export const notify = async (recipients, payload) => {
    const list = Array.isArray(recipients) ? recipients : [recipients];
    if (!list.length) return;
    try {
        await Notification.insertMany(list.map((r) => ({ ...payload, recipient: r.id, recipientRole: r.role })));
    } catch (err) {
        console.error("Failed to create notification:", err.message);
    }
};

export default Notification;
