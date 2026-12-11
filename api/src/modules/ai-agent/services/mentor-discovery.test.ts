
import "../../../config/load-env.js";

const { findMatchingMentors } = await import(
  "../tools/mentor.tools.js"
);

const testMentorDiscovery = async () => {
  try {
    console.log("\n--- AI Mentor Discovery Test ---\n");

    const result = await findMatchingMentors({
      topic: "C++ Programming",
      budget: 800,
      limit: 5,
    });

    console.log("Discovery result:");
    console.dir(result, {
      depth: null,
    });

    console.log("\n--- Test Completed ---\n");
  } catch (error) {
    console.error("Mentor discovery failed:", error);
  }
};

await testMentorDiscovery();
