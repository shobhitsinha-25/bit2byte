
import type { Request, Response } from "express";
import { runBookingAgent } from "./services/agent.service.js";

export const chatWithBookingAgent = async (
  req: Request,
  res: Response,
) => {
  try {
    const userId = req.user?.id;

    if (!userId) {
      return res.status(401).json({
        success: false,
        message: "Authentication required",
      });
    }

    const { message, conversationId } = req.body;

    // Validate message
    if (
      typeof message !== "string" ||
      !message.trim()
    ) {
      return res.status(400).json({
        success: false,
        message: "A valid message is required",
      });
    }

    // Validate conversationId if supplied
    if (
      conversationId !== undefined &&
      (typeof conversationId !== "string" || !conversationId.trim())
    ) {
      return res.status(400).json({
        success: false,
        message: "Invalid conversation ID",
      });
    }

    const result = await runBookingAgent({
      userId,
      message: message.trim(),
      conversationId,
    });

    return res.status(200).json({
      success: true,
      message: "AI agent response generated successfully",
      data: result,
    });
  } catch (error) {
    console.error("AI Agent Controller Error:", error);

    return res.status(500).json({
      success: false,
      message:
        error instanceof Error
          ? error.message
          : "Something went wrong while processing your message",
    });
  }
};
