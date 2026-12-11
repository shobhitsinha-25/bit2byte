
import { Router } from "express";

import {
  authenticate,
  authorize,
} from "../../modules/auth/auth.middleware.js";

import { Role } from "../../generated/prisma/client.js";

import {
  chatWithBookingAgent,
} from "./ai-agent.controller.js";

const router = Router();

router.post(
  "/chat",
  authenticate,
  authorize(Role.STUDENT),
  chatWithBookingAgent,
);

export default router;
