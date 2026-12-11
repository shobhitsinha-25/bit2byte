
import type { Request, Response } from "express";
import { getMeteredIceServers } from "./metered.service.js";

export const getIceServers = async (
  _req: Request,
  res: Response
) => {
  try {
    const iceServers = await getMeteredIceServers();

    return res.status(200).json({
      success: true,
      data: {
        iceServers,
      },
    });
  } catch (error) {
    console.error("Failed to retrieve ICE servers:", error);

    return res.status(503).json({
      success: false,
      message: "Unable to initialize video call. Please try again.",
    });
  }
};
