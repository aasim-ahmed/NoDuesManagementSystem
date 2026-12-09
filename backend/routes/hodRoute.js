import { Router } from "express";
import hodController from "../controller/hodController.js";
import { requireAuth, requireSelf } from "../middleware/authMiddleware.js";

const HodRouter = Router();
const self = [requireAuth("hod"), requireSelf()];

HodRouter.post("/register", hodController.register);
HodRouter.post("/login", hodController.login);
HodRouter.post("/resetPassword", hodController.resetPassword);

HodRouter.get("/profile/:id", requireAuth("student", "faculty", "hod"), hodController.getProfile);
HodRouter.put("/update/:id", ...self, hodController.updateUser);
HodRouter.put("/changePassword/:id", ...self, hodController.changePassword);
HodRouter.delete("/delete/:id", ...self, hodController.deleteUser);
HodRouter.get("/:id/students", ...self, hodController.getDepartmentStudents);
HodRouter.get("/:id/stats", ...self, hodController.getStats);

export default HodRouter;
