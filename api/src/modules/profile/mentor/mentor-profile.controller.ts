
import type { Request, Response } from "express";
import {
  getMentorProfile,
  updateMentorProfile,
} from "./mentor-profile.service.js";
import { updateMentorProfileSchema } from "./mentor-profile.validation.js";

export const getMentorProfileController = async (
  req: Request,
  res: Response
) => {
  try {
    const profile = await getMentorProfile(req.user!.id);

    return res.status(200).json({
      success: true,
      message: "Mentor profile fetched successfully",
      data: profile,
    });
  } catch (error) {
    console.error("Get mentor profile error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to fetch mentor profile",
    });
  }
};

export const updateMentorProfileController = async (
  req: Request,
  res: Response
) => {
  try {
    const validation = updateMentorProfileSchema.safeParse(req.body);

    if (!validation.success) {
      return res.status(400).json({
        success: false,
        message: "Validation failed",
        errors: validation.error.flatten().fieldErrors,
      });
    }

    const profile = await updateMentorProfile(
      req.user!.id,
      validation.data
    );

    return res.status(200).json({
      success: true,
      message: "Mentor profile updated successfully",
      data: profile,
    });
  } catch (error: any) {
    console.error("Update mentor profile error:", error);

    if (error.code === "P2002") {
      return res.status(409).json({
        success: false,
        message: "This email address is already in use",
      });
    }

    return res.status(500).json({
      success: false,
      message: "Failed to update mentor profile",
    });
  }
};
