
import { Router } from "express";
import {
  getStudentProfileController,
  updateStudentProfileController,
} from "./student-profile.controller.js";
import {
  authenticate,
  authorize,
} from "../../auth/auth.middleware.js";

const router = Router();

router.use(authenticate, authorize("STUDENT"));

router.get("/", getStudentProfileController);
router.put("/", updateStudentProfileController);

export default router;
