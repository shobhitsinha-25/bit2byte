
import { Router } from "express";
import {
  getMentorProfileController,
  updateMentorProfileController,
} from "./mentor-profile.controller.js";
import {
  authenticate,
  authorize,
} from "../../auth/auth.middleware.js";

const router = Router();

router.use(authenticate, authorize("MENTOR"));

router.get("/", getMentorProfileController);
router.put("/", updateMentorProfileController);

export default router;
