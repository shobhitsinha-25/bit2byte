
import asyncio
from apps.agent.intent import extract_booking_intent


async def main():
    messages = [
        "Find me a C++ mentor under 800 rupees",
        "Show me available slots",
        "I want to book this session",
        "Hello",
    ]

    for message in messages:
        result = await extract_booking_intent(message)

        print("\nUser:", message)
        print("Agent:", result.model_dump())


if __name__ == "__main__":
    asyncio.run(main())
