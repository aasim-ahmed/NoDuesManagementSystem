import jwt from "jsonwebtoken";
import "dotenv/config";

/**
 * Verifies the JWT in the Authorization header ("Bearer <token>" or a raw token)
 * and, when roles are given, that the token belongs to one of them.
 */
export const requireAuth = (...roles) => (req, res, next) => {
    const header = req.header("Authorization") || "";
    const token = header.startsWith("Bearer ") ? header.slice(7) : header;

    if (!token || token === "null" || token === "undefined") {
        return res.status(401).json({ error: "Authentication required" });
    }

    jwt.verify(token, process.env.SECRET_KEY, (err, payload) => {
        if (err) return res.status(401).json({ error: "Session expired, please sign in again" });
        if (roles.length && !roles.includes(payload.role)) {
            return res.status(403).json({ error: "You do not have access to this resource" });
        }
        req.user = payload; // { id, role }
        next();
    });
};

/** Allows the request only if the authenticated user owns the :id in the URL. */
export const requireSelf = (param = "id") => (req, res, next) => {
    if (req.user?.id !== req.params[param]) {
        return res.status(403).json({ error: "You can only manage your own account" });
    }
    next();
};

export default requireAuth;
