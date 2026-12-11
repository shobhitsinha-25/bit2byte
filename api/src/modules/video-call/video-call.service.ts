
import type { Role } from "../../generated/prisma/client.js";
import prisma from "../../config/database.js";

const JOIN_EARLY_MINUTES = 10;
const JOIN_AFTER_END_MINUTES = 15;

interface CallUser {
  id: string;
  role: Role;
}

export const authorizeBookingForCall = async (
  user: CallUser,
  bookingId: string
) => {
  if (user.role !== "STUDENT" && user.role !== "MENTOR") {
    throw new Error("CALL_ROLE_NOT_ALLOWED");
  }

  const booking = await prisma.booking.findFirst({
    where: {
      id: bookingId,
      status: "CONFIRMED",
      ...(user.role === "STUDENT"
        ? { studentId: user.id }
        : {
            availability: {
              mentorProfile: {
                userId: user.id,
              },
            },
          }),
    },
    select: {
      id: true,
      studentId: true,
      student: {
        select: {
          isActive: true,
        },
      },
      availability: {
        select: {
          startAt: true,
          endAt: true,
          mentorProfile: {
            select: {
              userId: true,
              user: {
                select: {
                  isActive: true,
                },
              },
            },
          },
        },
      },
    },
  });

  if (!booking) {
    throw new Error("CALL_BOOKING_NOT_FOUND");
  }

  if (
    !booking.student.isActive ||
    !booking.availability.mentorProfile.user.isActive
  ) {
    throw new Error("CALL_USER_INACTIVE");
  }

  const now = Date.now();

  const earliestJoin =
    booking.availability.startAt.getTime() -
    JOIN_EARLY_MINUTES * 60 * 1000;

  const latestJoin =
    booking.availability.endAt.getTime() +
    JOIN_AFTER_END_MINUTES * 60 * 1000;

  if (now < earliestJoin) {
    throw new Error("CALL_NOT_OPEN");
  }

  if (now > latestJoin) {
    throw new Error("CALL_ENDED");
  }

  return {
    bookingId: booking.id,
    studentId: booking.studentId,
    mentorUserId: booking.availability.mentorProfile.userId,
    startAt: booking.availability.startAt,
    endAt: booking.availability.endAt,
    role: user.role,
  };
};
