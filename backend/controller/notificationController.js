import Notification from "../models/notificationModel.js";

const notificationController = {
    list: async (req, res) => {
        try {
            const items = await Notification.find({ recipient: req.user.id }).sort({ createdAt: -1 }).limit(100);
            const unread = await Notification.countDocuments({ recipient: req.user.id, read: false });
            res.json({ items, unread });
        } catch (error) {
            res.status(500).json({ error: error.message });
        }
    },
    unreadCount: async (req, res) => {
        try {
            res.json({ unread: await Notification.countDocuments({ recipient: req.user.id, read: false }) });
        } catch (error) {
            res.status(500).json({ error: error.message });
        }
    },
    markRead: async (req, res) => {
        try {
            const item = await Notification.findOneAndUpdate({ _id: req.params.id, recipient: req.user.id }, { read: true }, { new: true });
            if (!item) return res.status(404).json({ error: "Notification not found" });
            res.json(item);
        } catch (error) {
            res.status(500).json({ error: error.message });
        }
    },
    markAllRead: async (req, res) => {
        try {
            await Notification.updateMany({ recipient: req.user.id, read: false }, { read: true });
            res.json({ message: "All notifications marked as read" });
        } catch (error) {
            res.status(500).json({ error: error.message });
        }
    },
    remove: async (req, res) => {
        try {
            await Notification.deleteOne({ _id: req.params.id, recipient: req.user.id });
            res.json({ message: "Deleted" });
        } catch (error) {
            res.status(500).json({ error: error.message });
        }
    },
};

export default notificationController;
