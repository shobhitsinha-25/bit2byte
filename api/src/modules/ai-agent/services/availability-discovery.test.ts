
import "../../../config/load-env.js";

const { default: prisma } = await import(
  "../../../config/database.js"
);

const { findMentorAvailability } = await import(
  "../tools/availability.tools.js"
);

const testAvailabilityDiscovery = async () => {
  try {
    console.log("\n--- Availability Discovery Test ---\n");

    const mentor = await prisma.mentorProfile.findFirst({
      where: {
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
      console.log("No eligible mentor found in database.");
      return;
    }

    console.log("Testing mentor:", mentor.user.name);

    const result = await findMentorAvailability({
      mentorProfileId: mentor.id,
      limit: 10,
    });

    console.dir(result, {
      depth: null,
    });
  } catch (error) {
    console.error("Availability discovery failed:", error);
  } finally {
    await prisma.$disconnect();
  }
};

await testAvailabilityDiscovery();
