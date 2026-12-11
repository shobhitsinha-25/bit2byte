
import dotenv from "dotenv";

dotenv.config({
  path: ".env.development",
});

import { HumanMessage } from "@langchain/core/messages";
import prisma from "../../../config/database.js";
import { bookingGraph } from "../graph/booking.graph.js";

// TEST 1: Availability discovery
const testBookingGraph = async () => {
  console.log("\n========== TEST 1: AVAILABILITY DISCOVERY ==========");

  const result = await bookingGraph.invoke({
    userId: "test-user-123",
    conversationId: "test-conversation-availability",

    selectedMentorId: "cmw3ncegm0003egz893epikfx",
    selectedTopicId: "cmw3ouqql0002egz8hs5q8bsg",

    messages: [
      new HumanMessage("Show me available slots for this mentor"),
    ],
  });

  console.log("Intent:", result.intent);
  console.log("Agent Response:", result.response);
  console.log("Available Slots:");
  console.dir(result.availableSlots, { depth: null });
  console.log("Awaiting Selection:", result.awaitingSelection);
  console.log("Error:", result.error);
};

// TEST 2: Mentor selection
const testMentorSelection = async () => {
  console.log("\n========== TEST 2: MENTOR SELECTION ==========");

  const result = await bookingGraph.invoke({
    userId: "test-student-id",
    conversationId: "test-conversation-id",

    messages: [new HumanMessage("1")],

    intent: "UNKNOWN",

    preferences: {
      topicIds: [],
    },

    recommendedMentors: [
      {
        mentorProfileId: "cmw3ncegm0003egz893epikfx",
        name: "SHOBHIT SINHA",
        headline: "DSA Mentor",
        expertise: ["C++ Programming"],
      },
    ],

    selectedMentorId: undefined,
    selectedTopicId: undefined,
    selectedAvailabilityId: undefined,

    availableSlots: [],
    awaitingSelection: "MENTOR",

    bookingId: undefined,
    paymentOrderId: undefined,

    requiresConfirmation: false,
    missingInformation: [],

    response: undefined,
    bookingStatus: undefined,
    error: undefined,
  });

  console.log("Selected Mentor ID:", result.selectedMentorId);
  console.log("Awaiting Selection:", result.awaitingSelection);
  console.log("Response:", result.response);
};

// TEST 3: Availability selection
const testAvailabilitySelection = async () => {
  console.log("\n========== TEST 3: AVAILABILITY SELECTION ==========");

  const result = await bookingGraph.invoke({
    userId: "test-student-id",
    conversationId: "test-conversation-id",

    messages: [new HumanMessage("1")],

    intent: "UNKNOWN",

    preferences: {
      topicIds: [],
    },

    recommendedMentors: [],

    selectedMentorId: "cmw3ncegm0003egz893epikfx",
    selectedTopicId: undefined,

    availableSlots: [
      {
        availabilityId: "cmxg2pxt70000lcz8cqqk4zio",
        topic: "C++ Programming",
        topicId: "test-topic-id",
        startAt: new Date("2026-12-10T08:57:00.000Z"),
        endAt: new Date("2026-12-10T17:57:00.000Z"),
        sessionFee: 600,
        currency: "INR",
      },
    ],

    selectedAvailabilityId: undefined,
    awaitingSelection: "AVAILABILITY",

    bookingId: undefined,
    paymentOrderId: undefined,

    requiresConfirmation: false,
    missingInformation: [],

    response: undefined,
    bookingStatus: undefined,
    error: undefined,
  });

  console.log("Selected Availability ID:", result.selectedAvailabilityId);
  console.log("Requires Confirmation:", result.requiresConfirmation);
  console.log("Awaiting Selection:", result.awaitingSelection);
  console.log("Response:", result.response);
};



// Test YES confirmation
const testYesConfirmation = async () => {
  console.log("\n========== TEST 4: YES CONFIRMATION ==========");

  const result = await bookingGraph.invoke({
    userId: "test-user-123",
    conversationId: "test-confirmation-yes",
    intent: "UNKNOWN",
    requiresConfirmation: true,
    selectedMentorId: "cmw3ncegm0003egz893epikfx",
    selectedTopicId: "cmw3ouqql0002egz8hs5q8bsg",
    selectedAvailabilityId: "cmxg2pxt70000lcz8cqqk4zio",
    preferences: {
  topicIds: [],
  timezone: "Asia/Kolkata",
},
    messages: [new HumanMessage("YES")],
  });

  console.log("Response:", result.response);
  console.log("Requires Confirmation:", result.requiresConfirmation);
};

// Test NO confirmation
const testNoConfirmation = async () => {
  console.log("\n========== TEST 5: NO CONFIRMATION ==========");

  const result = await bookingGraph.invoke({
    userId: "test-user-123",
    conversationId: "test-confirmation-no",
    intent: "UNKNOWN",
    requiresConfirmation: true,
    selectedAvailabilityId: "cmxg2pxt70000lcz8cqqk4zio",
    preferences: {
  topicIds: [],
  timezone: "Asia/Kolkata",
},
    messages: [new HumanMessage("NO")],
  });

  console.log("Response:", result.response);
  console.log("Requires Confirmation:", result.requiresConfirmation);
  console.log("Selected Availability:", result.selectedAvailabilityId);
};

// Test invalid confirmation
const testInvalidConfirmation = async () => {
  console.log("\n========== TEST 6: INVALID CONFIRMATION ==========");

  const result = await bookingGraph.invoke({
    userId: "test-user-123",
    conversationId: "test-confirmation-invalid",
    intent: "UNKNOWN",
    requiresConfirmation: true,
    selectedAvailabilityId: "cmxg2pxt70000lcz8cqqk4zio",
    preferences: {
  topicIds: [],
  timezone: "Asia/Kolkata",
},
    messages: [new HumanMessage("Maybe later")],
  });

  console.log("Response:", result.response);
  console.log("Requires Confirmation:", result.requiresConfirmation);
};

// Execute tests sequentially
const runTests = async () => {
  try {
    await testBookingGraph();
    await testMentorSelection();
    await testAvailabilitySelection();
    await testYesConfirmation();
    await testNoConfirmation();
    await testInvalidConfirmation();

    console.log("\n========== ALL TESTS COMPLETED ==========");
  } catch (error) {
    console.error("\nTest execution failed:", error);
  } finally {
    await prisma.$disconnect();
    console.log("Prisma disconnected.");
  }
};

runTests();
