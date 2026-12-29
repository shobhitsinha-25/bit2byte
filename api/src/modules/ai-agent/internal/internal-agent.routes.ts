import { Router, type Request, type Response } from "express";
import { Role } from "../../../generated/prisma/client.js";
import prisma from "../../../config/database.js";

import { internalAgentMiddleware } from "../middleware/internal-agent.middleware.js";

import { findMatchingMentors } from "../tools/mentor.tools.js";
import { findMentorAvailability } from "../tools/availability.tools.js";
import { createPendingBooking } from "../tools/booking.tools.js";
import { createAgentPaymentOrder } from "../tools/payment.tools.js";

const router = Router();

// All routes require the private Python service secret.
router.use(internalAgentMiddleware);

// ------------------------------------------
// Helpers
// ------------------------------------------

async function validateStudent(userId: unknown) {
  if (typeof userId !== "string" || !userId.trim()) {
    return null;
  }

  return prisma.user.findFirst({
    where: {
      id: userId,
      role: Role.STUDENT,
      isActive: true,
    },
    select: {
      id: true,
    },
  });
}

function isOptionalPositiveNumber(value: unknown): boolean {
  return (
    value === undefined ||
    value === null ||
    (typeof value === "number" &&
      Number.isFinite(value) &&
      value > 0)
  );
}

function isOptionalString(value: unknown): boolean {
  return value === undefined || value === null || typeof value === "string";
}

function handleError(
  res: Response,
  error: unknown,
  operation: string
) {
  console.error(`AI agent ${operation} failed:`, error);

  return res.status(500).json({
    success: false,
    message: `Unable to ${operation}`,
  });
}

// ------------------------------------------
// 1. Search mentors
// POST /mentors/search
// ------------------------------------------

router.post("/mentors/search", async (req: Request, res: Response) => {
  try {
    const {
      userId,
      topic,
      budget,
      preferredDate,
      limit,
    } = req.body ?? {};

    const student = await validateStudent(userId);

    if (!student) {
      return res.status(403).json({
        success: false,
        message: "An active student account is required",
      });
    }

    if (
      typeof topic !== "string" ||
      !topic.trim() ||
      !isOptionalPositiveNumber(budget) ||
      !isOptionalString(preferredDate) ||
      (limit !== undefined &&
        (!Number.isInteger(limit) || limit < 1 || limit > 20))
    ) {
      return res.status(400).json({
        success: false,
        message: "Invalid mentor search details",
      });
    }

    const result = await findMatchingMentors({
      topic: topic.trim(),
      budget,
      preferredDate,
      limit: limit ?? 5,
    });

    return res.status(200).json({
      success: true,
      data: result,
    });
  } catch (error) {
    return handleError(res, error, "search mentors");
  }
});

// ------------------------------------------
// 2. Search mentor availability
// POST /availability/search
// ------------------------------------------

router.post(
  "/availability/search",
  async (req: Request, res: Response) => {
    try {
      const {
        userId,
        mentorProfileId,
        topicId,
        budget,
        preferredDate,
        limit,
      } = req.body ?? {};

      const student = await validateStudent(userId);

      if (!student) {
        return res.status(403).json({
          success: false,
          message: "An active student account is required",
        });
      }

      if (
        typeof mentorProfileId !== "string" ||
        !mentorProfileId.trim() ||
        !isOptionalString(topicId) ||
        !isOptionalPositiveNumber(budget) ||
        !isOptionalString(preferredDate) ||
        (limit !== undefined &&
          (!Number.isInteger(limit) || limit < 1 || limit > 20))
      ) {
        return res.status(400).json({
          success: false,
          message: "Invalid availability search details",
        });
      }

      const result = await findMentorAvailability({
        mentorProfileId: mentorProfileId.trim(),
        topicId,
        budget,
        preferredDate,
        limit: limit ?? 10,
      });

      return res.status(200).json({
        success: true,
        data: result,
      });
    } catch (error) {
      return handleError(res, error, "search availability");
    }
  }
);

// ------------------------------------------
// 3. Create pending booking
// POST /bookings
// ------------------------------------------

router.post("/bookings", async (req: Request, res: Response) => {
  try {
    const { userId, availabilityId } = req.body ?? {};

    const student = await validateStudent(userId);

    if (!student) {
      return res.status(403).json({
        success: false,
        message: "An active student account is required",
      });
    }

    if (
      typeof availabilityId !== "string" ||
      !availabilityId.trim()
    ) {
      return res.status(400).json({
        success: false,
        message: "A valid availability ID is required",
      });
    }

    const result = await createPendingBooking({
      studentId: student.id,
      availabilityId: availabilityId.trim(),
    });

    return res.status(200).json({
      success: true,
      data: result,
    });
  } catch (error) {
    return handleError(res, error, "create booking");
  }
});

// ------------------------------------------
// 4. Create Razorpay payment order
// POST /payments/orders
// ------------------------------------------

router.post(
  "/payments/orders",
  async (req: Request, res: Response) => {
    try {
      const {
        userId,
        bookingId,
        idempotencyKey,
      } = req.body ?? {};

      const student = await validateStudent(userId);

      if (!student) {
        return res.status(403).json({
          success: false,
          message: "An active student account is required",
        });
      }

      if (
        typeof bookingId !== "string" ||
        !bookingId.trim() ||
        typeof idempotencyKey !== "string" ||
        !idempotencyKey.trim()
      ) {
        return res.status(400).json({
          success: false,
          message: "Booking ID and idempotency key are required",
        });
      }

      // Verify that this booking belongs to the requesting student.
      const booking = await prisma.booking.findFirst({
        where: {
          id: bookingId.trim(),
          studentId: student.id,
        },
        select: {
          id: true,
        },
      });

      if (!booking) {
        return res.status(404).json({
          success: false,
          message: "Booking not found",
        });
      }

      const result = await createAgentPaymentOrder({
        studentId: student.id,
        bookingId: booking.id,
        idempotencyKey: idempotencyKey.trim(),
      });

      return res.status(200).json({
        success: true,
        data: result,
      });
    } catch (error) {
      return handleError(res, error, "create payment order");
    }
  }
);

export default router;