
import prisma from "../../../config/database.js";

interface FindMentorAvailabilityInput {
  mentorProfileId: string;
  topicId?: string;
  preferredDate?: string; // YYYY-MM-DD, interpreted as UTC
  budget?: number;
  limit?: number;
}

export const findMentorAvailability = async ({
  mentorProfileId,
  topicId,
  preferredDate,
  budget,
  limit = 10,
}: FindMentorAvailabilityInput) => {
  const now = new Date();

  // 1. Verify that the mentor exists and is eligible
  const mentor = await prisma.mentorProfile.findFirst({
    where: {
      id: mentorProfileId,
      isVerified: true,
      user: {
        isActive: true,
      },
    },
    select: {
      id: true,
      user: {
        select: {
          name: true,
        },
      },
    },
  });

  if (!mentor) {
    return {
      mentor: null,
      slots: [],
      message: "Mentor not found or not currently eligible.",
    };
  }

  // 2. Build availability filters
  const availabilityWhere: {
    mentorProfileId: string;
    status: "AVAILABLE";
    startAt: {
      gt: Date;
      gte?: Date;
      lte?: Date;
    };
    topicId?: string;
    sessionFee?: {
      lte: number;
    };
  } = {
    mentorProfileId,
    status: "AVAILABLE",
    startAt: {
      gt: now,
    },
  };

  if (topicId) {
    availabilityWhere.topicId = topicId;
  }

  if (budget !== undefined) {
    availabilityWhere.sessionFee = {
      lte: budget,
    };
  }

  // 3. Apply preferred date filter
  if (preferredDate) {
    const datePattern = /^\d{4}-\d{2}-\d{2}$/;

    if (!datePattern.test(preferredDate)) {
      throw new Error("preferredDate must use YYYY-MM-DD format.");
    }

    const startOfDay = new Date(
      `${preferredDate}T00:00:00.000Z`
    );

    if (Number.isNaN(startOfDay.getTime())) {
      throw new Error("Invalid preferred date.");
    }

    const endOfDay = new Date(
      startOfDay.getTime() + 24 * 60 * 60 * 1000
    );

    availabilityWhere.startAt = {
      gt: now,
      gte: startOfDay,
      lte: new Date(endOfDay.getTime() - 1),
    };
  }

  // 4. Fetch available slots
  const slots = await prisma.availability.findMany({
    where: availabilityWhere,
    include: {
      topic: {
        select: {
          id: true,
          name: true,
        },
      },
    },
    orderBy: {
      startAt: "asc",
    },
    take: limit,
  });

  // 5. Return agent-friendly data
  return {
    mentor: {
      mentorProfileId: mentor.id,
      name: mentor.user.name,
    },
    slots: slots.map((slot) => ({
      availabilityId: slot.id,
      topic: slot.topic.name,
      topicId: slot.topicId,
      startAt: slot.startAt,
      endAt: slot.endAt,
      sessionFee: Number(slot.sessionFee),
      currency: slot.currency,
    })),
    message:
      slots.length > 0
        ? `Found ${slots.length} available sessions with ${mentor.user.name}.`
        : `No upcoming available sessions found for ${mentor.user.name}.`,
  };
};
