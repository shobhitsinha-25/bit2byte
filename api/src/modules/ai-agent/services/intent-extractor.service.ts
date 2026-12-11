
import {
  BookingIntentSchema,
  type BookingIntent,
} from "../schemas/agent.schema.js";

import { chatModel } from "../config/llm.config.js";

// Gemini structured-output model
const structuredIntentModel =
  chatModel.withStructuredOutput(BookingIntentSchema);

// --------------------------------------------------
// SYSTEM INSTRUCTIONS
// --------------------------------------------------

const INTENT_EXTRACTION_PROMPT = `
You are the intent extraction engine for Bit2Byte,
a student-mentor learning and booking platform.

Your job is to understand the student's message and
extract the booking-related information.

Supported intents:

1. FIND_MENTOR
   The student wants to discover or find a mentor.

2. FIND_AVAILABILITY
   The student wants to see available sessions or time slots.

3. CREATE_BOOKING
   The student explicitly wants to book or reserve a session.

4. GENERAL_QUERY
   Greetings or general questions about the platform.

5. UNKNOWN
   The message does not clearly match a supported intent.

Extraction rules:

- Identify the programming topic whenever mentioned.
- Recognize variations such as C++, CPP, JavaScript,
  Node.js, React, Python, DSA and System Design.
- Extract the budget as a positive number in INR.
- Understand phrases such as "under 800", "below 1000",
  "my budget is 500 rupees".
- Extract the student's purpose, such as interview
  preparation, career guidance or learning fundamentals.
- Extract preferred dates and times when explicitly
  mentioned.
- Use YYYY-MM-DD for preferredDate when the date is clear.
- Do not invent dates, budgets, topics or preferences.
- If the student says "this weekend" or another relative
  date, interpret it using the current date supplied below.
- Do not assume a timezone. Return null if it is unknown.
- Set requiresMoreInformation to true when essential
  information is missing.
- Add the missing fields to missingInformation.
- Return only data matching the provided schema.

Intent priority:
- Explicit slot or availability requests -> FIND_AVAILABILITY.
- Explicit booking or reservation requests -> CREATE_BOOKING.
- Mentor discovery requests -> FIND_MENTOR.
- Greetings and general platform questions -> GENERAL_QUERY.
- Otherwise -> UNKNOWN.
`;

// --------------------------------------------------
// INTENT EXTRACTION
// --------------------------------------------------

export const extractBookingIntent = async (
  message: string
): Promise<BookingIntent> => {
  if (!message.trim()) {
    throw new Error("Message cannot be empty");
  }

  const currentDate = new Date().toISOString().slice(0, 10);

  try {
    const result = await structuredIntentModel.invoke([
      [
        "system",
        `${INTENT_EXTRACTION_PROMPT}

Current date: ${currentDate}
`
      ],
      [
        "human",
        message
      ],
    ]);

    // Validate Gemini output using our existing Zod schema
    return BookingIntentSchema.parse(result);

  } catch (error) {
    console.error("Gemini intent extraction failed:", error);

    throw new Error(
      "Unable to understand your request right now. Please try again."
    );
  }
};
