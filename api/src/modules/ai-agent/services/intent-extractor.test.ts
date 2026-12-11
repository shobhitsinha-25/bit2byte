
import { extractBookingIntent } from "./intent-extractor.service.js";

const testMessages = [
  "I need a Node.js mentor for interview preparation under ₹800",

  "Find me a React mentor",

  "I want to book a session for system design",

  "Hello, how does Bit2Byte work?",
];

for (const message of testMessages) {
  console.log("\nInput:", message);

  console.log(
    "Output:",
    extractBookingIntent(message)
  );
}
