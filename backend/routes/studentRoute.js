import { Router } from "express";
import studentController from "../controller/studentController.js";
import { requireAuth, requireSelf } from "../middleware/authMiddleware.js";

const StudentRouter = Router();
const self = [requireAuth("student"), requireSelf()];

// Public
StudentRouter.post("/register", studentController.register);
StudentRouter.post("/login", studentController.login);
StudentRouter.post("/resetPassword", studentController.resetPassword);

// Staff
StudentRouter.get("/getList", requireAuth("faculty", "hod"), studentController.getList);
StudentRouter.post("/updateStatus", requireAuth("faculty"), studentController.updateStatus);

// Self
StudentRouter.get("/profile/:id", requireAuth("student", "faculty", "hod"), studentController.getProfile);
StudentRouter.get("/:id/summary", ...self, studentController.getSummary);
StudentRouter.get("/:id/hod", ...self, studentController.getDepartmentHod);
StudentRouter.put("/update/:id", ...self, studentController.updateUser);
StudentRouter.put("/changePassword/:id", ...self, studentController.changePassword);
StudentRouter.delete("/delete/:id", ...self, studentController.deleteUser);

export default StudentRouter;
