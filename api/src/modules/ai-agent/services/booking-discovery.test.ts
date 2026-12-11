
import "../../../config/load-env.js";

const { default: prisma } = await import(
  "../../../config/database.js"
);

const { createPendingBooking } = await import(
  "../tools/booking.tools.js"
);

const testBooking = async () => {
  try {
    // Find an active student
    const student = await prisma.user.findFirst({
      where: {
        role: "STUDENT",
        isActive: true,
      },
      select: {
        id: true,
        name: true,
      },
    });

    if (!student) {
      console.log("No active student found.");
      return;
    }

    // Find an upcoming available slot
    const availability = await prisma.availability.findFirst({
      where: {
        status: "AVAILABLE",
        startAt: {
          gt: new Date(),
        },
      },
      select: {
        id: true,
        startAt: true,
        sessionFee: true,
      },
      orderBy: {
        startAt: "asc",
      },
    });

    if (!availability) {
      console.log("No upcoming available slots found.");
      return;
    }

    console.log("Student:", student.name);
    console.log("Availability:", availability);

    const result = await createPendingBooking({
      studentId: student.id,
      availabilityId: availability.id,
    });

    console.log("\nBooking result:");
    console.dir(result, { depth: null });
  } catch (error) {
    console.error("Booking creation failed:", error);
  } finally {
    await prisma.$disconnect();
  }
};

await testBooking();
