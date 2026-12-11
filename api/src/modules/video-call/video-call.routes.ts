
import { Router } from "express";
import { authenticate } from "../auth/auth.middleware.js";
import { getIceServers } from "./video-call.controller.js";

const router = Router();

router.get("/ice-servers", authenticate, getIceServers);

export default router;
