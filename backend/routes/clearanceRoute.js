import { Router } from "express";
import clearanceController from "../controller/clearanceController.js";
import { requireAuth } from "../middleware/authMiddleware.js";

const ClearanceRouter = Router();

ClearanceRouter.post("/", requireAuth("student"), clearanceController.create);
ClearanceRouter.get("/mine", requireAuth("student"), clearanceController.mine);
ClearanceRouter.get("/department", requireAuth("hod"), clearanceController.department);
ClearanceRouter.post("/issue/:studentId", requireAuth("hod"), clearanceController.issue);
ClearanceRouter.put("/:id/decision", requireAuth("hod"), clearanceController.decide);
ClearanceRouter.get("/:id", requireAuth("student", "hod"), clearanceController.getOne);

export default ClearanceRouter;
