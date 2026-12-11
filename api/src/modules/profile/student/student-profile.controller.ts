
import type { Request, Response } from "express";
import {
  getStudentProfile,
  updateStudentProfile,
} from "./student-profile.service.js";
import { updateStudentProfileSchema } from "./student-profile.validation.js";

export const getStudentProfileController = async (
  req: Request,
  res: Response
) => {
  try {
    const profile = await getStudentProfile(req.user!.id);

    return res.status(200).json({
      success: true,
      message: "Student profile fetched successfully",
      data: profile,
    });
  } catch (error) {
    console.error("Get student profile error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to fetch student profile",
    });
  }
};

export const updateStudentProfileController = async (
  req: Request,
  res: Response
) => {
  try {
    const validation = updateStudentProfileSchema.safeParse(req.body);

    if (!validation.success) {
      return res.status(400).json({
        success: false,
        message: "Validation failed",
        errors: validation.error.flatten().fieldErrors,
      });
    }

    const profile = await updateStudentProfile(
      req.user!.id,
      validation.data
    );

    return res.status(200).json({
      success: true,
      message: "Student profile updated successfully",
      data: profile,
    });
  } catch (error: any) {
    console.error("Update student profile error:", error);

    if (error.code === "P2002") {
      return res.status(409).json({
        success: false,
        message: "This email address is already in use",
      });
    }

    return res.status(500).json({
      success: false,
      message: "Failed to update student profile",
    });
  }
};
