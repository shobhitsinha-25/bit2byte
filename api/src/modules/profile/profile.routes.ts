
import { Router } from "express";
import studentProfileRoutes from "./student/student-profile.routes.js";
import mentorProfileRoutes from "./mentor/mentor-profile.routes.js";

const router = Router();

router.use("/student/profile", studentProfileRoutes);
router.use("/mentor/profile", mentorProfileRoutes);

export default router;
