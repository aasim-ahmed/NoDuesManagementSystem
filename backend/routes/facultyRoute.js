import { Router } from "express";
import facultyController from "../controller/facultyController.js";
import { requireAuth, requireSelf } from "../middleware/authMiddleware.js";

const FacultyRouter = Router();
const self = [requireAuth("faculty"), requireSelf()];
const anyUser = requireAuth("student", "faculty", "hod");

// Public
FacultyRouter.post("/register", facultyController.register);
FacultyRouter.post("/login", facultyController.login);
FacultyRouter.post("/resetPassword", facultyController.resetPassword);

// Directory (any signed-in user)
FacultyRouter.get("/list", anyUser, facultyController.getAllFaculty);
FacultyRouter.get("/bySubject/:subject", anyUser, facultyController.getFacultyBySubject);
FacultyRouter.get("/bySemesterSection/:semester/:section", anyUser, facultyController.getFacultyBySemesterSection);
FacultyRouter.get("/getProfile/:id", anyUser, facultyController.getProfile);

// Self
FacultyRouter.put("/update/:id", ...self, facultyController.updateUser);
FacultyRouter.put("/updatePhoto/:id", ...self, facultyController.updatePhoto);
FacultyRouter.put("/changePassword/:id", ...self, facultyController.changePassword);
FacultyRouter.delete("/delete/:id", ...self, facultyController.deleteUser);
FacultyRouter.get("/:id/students", ...self, facultyController.getMyStudents);
FacultyRouter.post("/:id/addTeachingDetail", ...self, facultyController.addTeachingDetail);
FacultyRouter.get("/:id/getTeachingDetails", anyUser, facultyController.getTeachingDetails);
FacultyRouter.delete("/:id/deleteTeachingDetail/:detailId", ...self, facultyController.deleteTeachingDetail);

export default FacultyRouter;
