
import type { Request, Response, NextFunction } from "express";
import { timingSafeEqual } from "crypto";
import crypto from "node:crypto";

const AGENT_SERVICE_SECRET = process.env.AGENT_SERVICE_SECRET;

if (!AGENT_SERVICE_SECRET) {
  throw new Error("AGENT_SERVICE_SECRET is not configured");
}

export const authenticateAgentService = (
  req: Request,
  res: Response,
  next: NextFunction,
) => {
  const providedSecret = req.headers["x-agent-secret"];

  if (
    typeof providedSecret !== "string" ||
    !providedSecret
  ) {
    return res.status(401).json({
      success: false,
      message: "Internal service authentication required",
    });
  }

  const expectedBuffer = Buffer.from(AGENT_SERVICE_SECRET);
  const providedBuffer = Buffer.from(providedSecret);

  // timingSafeEqual requires buffers of equal length.
  if (
    expectedBuffer.length !== providedBuffer.length ||
    !timingSafeEqual(expectedBuffer, providedBuffer)
  ) {
    return res.status(401).json({
      success: false,
      message: "Invalid internal service credentials",
    });
  }

  return next();
};




export const internalAgentMiddleware = (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  const configuredSecret = process.env.AGENT_SERVICE_SECRET;
  const receivedSecret = req.headers["x-agent-secret"];

  if (!configuredSecret) {
    console.error("AGENT_SERVICE_SECRET is not configured");

    return res.status(500).json({
      success: false,
      message: "Internal agent authentication is not configured",
    });
  }

  if (
    typeof receivedSecret !== "string" ||
    !receivedSecret
  ) {
    return res.status(401).json({
      success: false,
      message: "Unauthorized internal agent request",
    });
  }

  const expectedBuffer = Buffer.from(configuredSecret);
  const receivedBuffer = Buffer.from(receivedSecret);

  if (
    expectedBuffer.length !== receivedBuffer.length ||
    !crypto.timingSafeEqual(expectedBuffer, receivedBuffer)
  ) {
    return res.status(401).json({
      success: false,
      message: "Unauthorized internal agent request",
    });
  }

  next();
};