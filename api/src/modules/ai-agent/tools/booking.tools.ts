
import prisma from "../../../config/database.js";

interface CreatePendingBookingInput {
  studentId: string;
  availabilityId: string;
}

export const createPendingBooking = async ({
  studentId,
  availabilityId,
}: CreatePendingBookingInput) => {
  const now = new Date();

  // Booking window: 15 minutes
  const expiresAt = new Date(
    now.getTime() + 15 * 60 * 1000
  );

  return await prisma.$transaction(async (tx) => {
    // 1. Verify the student
    const student = await tx.user.findFirst({
      where: {
        id: studentId,
        role: "STUDENT",
        isActive: true,
      },
      select: {
        id: true,
        name: true,
      },
    });

    if (!student) {
      throw new Error("Student not found or inactive.");
    }

    // 2. Fetch the selected availability
    const availability = await tx.availability.findUnique({
      where: {
        id: availabilityId,
      },
      select: {
        id: true,
        mentorProfileId: true,
        topicId: true,
        startAt: true,
        endAt: true,
        sessionFee: true,
        currency: true,
        status: true,
      },
    });

    if (!availability) {
      throw new Error("Selected availability does not exist.");
    }

    if (availability.status !== "AVAILABLE") {
      throw new Error("This session is no longer available.");
    }

    if (availability.startAt <= now) {
      throw new Error("This session has already started or expired.");
    }

    // 3. Atomically reserve the slot.
    // Only one transaction can change AVAILABLE to BOOKED.
    const reservation = await tx.availability.updateMany({
      where: {
        id: availabilityId,
        status: "AVAILABLE",
        startAt: {
          gt: now,
        },
      },
      data: {
        status: "BOOKED",
      },
    });

    if (reservation.count !== 1) {
      throw new Error(
        "This session was just booked by someone else. Please select another slot."
      );
    }

    // 4. Create a pending-payment booking
    const booking = await tx.booking.create({
      data: {
        studentId,
        availabilityId,
        amount: availability.sessionFee,
        currency: availability.currency,
        status: "PENDING_PAYMENT",
        expiresAt,
      },
    });

    // 5. Return booking information
    return {
      success: true,
      booking: {
        bookingId: booking.id,
        studentId: booking.studentId,
        availabilityId: booking.availabilityId,
        amount: Number(booking.amount),
        currency: booking.currency,
        status: booking.status,
        expiresAt: booking.expiresAt,
      },
      message:
        "Your session has been reserved. Complete payment within 15 minutes.",
    };
  },
  {
    maxWait:10000,
    timeout:20000,
  },
);
};
