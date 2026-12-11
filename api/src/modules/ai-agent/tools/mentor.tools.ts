
import prisma from "../../../config/database.js";

interface FindMentorsInput {
  topic: string;
  budget?: number;
  preferredDate?: string;
  limit?: number;
}

// Resolve different user expressions to a canonical database topic.
const resolveTopic = async (topic: string) => {
  const normalizedTopic = topic.trim().toLowerCase();

  // Common topic aliases
  const aliases: Record<string, string[]> = {
    "c++ programming": ["c++", "cpp", "cplusplus", "c plus plus"],
    "javascript": ["js", "javascript"],
    "python programming": ["python", "py"],
    "data structures": ["dsa", "data structure"],
    "object oriented programming": ["oop", "oops"],
  };

  const searchTerms = [
    normalizedTopic,
    ...(aliases[normalizedTopic] ?? []),
  ];

  // Also find the canonical topic when the user gives an alias.
  const canonicalEntry = Object.entries(aliases).find(
    ([canonical, terms]) =>
      canonical === normalizedTopic ||
      terms.includes(normalizedTopic)
  );

  if (canonicalEntry) {
    searchTerms.push(canonicalEntry[0]);
    searchTerms.push(...canonicalEntry[1]);
  }

  const uniqueTerms = [...new Set(searchTerms)];

  return prisma.topic.findFirst({
    where: {
      isActive: true,
      OR: uniqueTerms.flatMap((term) => [
        {
          slug: term.replace(/\s+/g, "-"),
        },
        {
          name: {
            equals: term,
            mode: "insensitive" as const,
          },
        },
      ]),
    },
  });
};

export const findMatchingMentors = async ({
  topic,
  budget,
  preferredDate,
  limit = 5,
}: FindMentorsInput) => {
  const now = new Date();

  if (!topic.trim()) {
    return {
      topic: null,
      mentors: [],
      message: "Please provide a topic to find mentors.",
    };
  }

  // 1. Resolve the requested topic
  const matchedTopic = await resolveTopic(topic);

  if (!matchedTopic) {
    return {
      topic: null,
      mentors: [],
      message: `No matching topic found for ${topic}.`,
    };
  }

  // 2. Build common availability filters
  const availabilityWhere = {
    status: "AVAILABLE" as const,
    topicId: matchedTopic.id,
    startAt: {
      gt: now,
      ...(preferredDate
        ? {
            gte: new Date(`${preferredDate}T00:00:00.000Z`),
            lt: new Date(
              new Date(`${preferredDate}T00:00:00.000Z`).getTime() +
                24 * 60 * 60 * 1000
            ),
          }
        : {}),
    },
    ...(budget !== undefined
      ? {
          sessionFee: {
            lte: budget,
          },
        }
      : {}),
  };

  // 3. Find mentors with matching expertise
  // and at least one qualifying available slot
  const mentors = await prisma.mentorProfile.findMany({
    where: {
      isVerified: true,
      user: {
        isActive: true,
      },
      expertise: {
        some: {
          topicId: matchedTopic.id,
        },
      },
      availabilities: {
        some: availabilityWhere,
      },
    },
    include: {
      user: {
        select: {
          id: true,
          name: true,
        },
      },
      expertise: {
        include: {
          topic: {
            select: {
              id: true,
              name: true,
            },
          },
        },
      },
      availabilities: {
        where: availabilityWhere,
        orderBy: {
          startAt: "asc",
        },
        take: 5,
      },
    },
    orderBy: {
      yearsOfExperience: "desc",
    },
    take: limit,
  });

  // 4. Return agent-friendly results
  return {
    topic: {
      id: matchedTopic.id,
      name: matchedTopic.name,
    },
    mentors: mentors.map((mentor) => ({
      mentorProfileId: mentor.id,
      userId: mentor.user.id,
      name: mentor.user.name,
      headline: mentor.headline,
      bio: mentor.bio,
      yearsOfExperience: mentor.yearsOfExperience,
      expertise: mentor.expertise.map(
        (item) => item.topic.name
      ),
      availableSlots: mentor.availabilities.map((slot) => ({
        availabilityId: slot.id,
        startAt: slot.startAt,
        endAt: slot.endAt,
        sessionFee: Number(slot.sessionFee),
        currency: slot.currency,
      })),
    })),
    message:
      mentors.length > 0
        ? `Found ${mentors.length} mentors for ${matchedTopic.name}.`
        : `No available mentors found for ${matchedTopic.name}.`,
  };
};
