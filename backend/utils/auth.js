import jwt from "jsonwebtoken";
import bcrypt from "bcryptjs";
import "dotenv/config";

export const signToken = (id, role) =>
    jwt.sign({ id: id.toString(), role }, process.env.SECRET_KEY, { expiresIn: "30d" });

export const hashPassword = (password) => bcrypt.hash(password, 10);

export const validatePassword = (password) => {
    if (!password || password.length < 8) return "Password must be at least 8 characters";
    return null;
};

/** Shared change-password handler factory for any user model. */
export const changePasswordHandler = (Model) => async (req, res) => {
    try {
        const { currentPassword, newPassword } = req.body;
        const invalid = validatePassword(newPassword);
        if (!currentPassword) return res.status(400).json({ error: "Current password is required" });
        if (invalid) return res.status(400).json({ error: invalid });

        const user = await Model.findById(req.params.id);
        if (!user) return res.status(404).json({ error: "User not found" });

        const ok = await bcrypt.compare(currentPassword, user.password);
        if (!ok) return res.status(400).json({ error: "Current password is incorrect" });

        user.password = await hashPassword(newPassword);
        await user.save();
        res.json({ message: "Password updated successfully" });
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
};

/**
 * Password reset without email infrastructure: the user proves identity with
 * their login ID plus registered email (and, for students, date of birth).
 */
export const resetPasswordHandler = (Model, idField, extraCheck) => async (req, res) => {
    try {
        const { email, newPassword } = req.body;
        const loginId = req.body[idField];
        const invalid = validatePassword(newPassword);
        if (!loginId || !email) return res.status(400).json({ error: "All fields are required" });
        if (invalid) return res.status(400).json({ error: invalid });

        const query = { [idField]: idField === "rollNumber" ? String(loginId).toUpperCase().trim() : String(loginId).trim() };
        const user = await Model.findOne(query);
        const emailMatches = user && user.email === String(email).toLowerCase().trim();
        if (!user || !emailMatches || (extraCheck && !extraCheck(user, req.body))) {
            return res.status(400).json({ error: "We couldn't verify those details" });
        }

        user.password = await hashPassword(newPassword);
        await user.save();
        res.json({ message: "Password reset successfully. You can now sign in." });
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
};
