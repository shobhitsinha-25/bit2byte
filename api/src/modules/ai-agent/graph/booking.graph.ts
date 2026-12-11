
import {
  StateGraph,
  START,
  END,
} from "@langchain/langgraph";

import {
  BookingAgentState,
  type BookingAgentStateType,
} from "./booking.state.js";

import {
  understandIntent,
  findMentor,
  findAvailability,
  createBooking,
  handleGeneralQuery,
  handleUnknownIntent,
  handleSelection,
  handleBookingConfirmation,
} from "./booking.nodes.js";

// Decide which node should execute next.
const routeIntent = (state: BookingAgentStateType) => {
  // Pending booking confirmation has the highest priority.
  if (state.requiresConfirmation) {
    return "BOOKING_CONFIRMATION";
  }

  // Handle pending mentor or availability selections.
  if (state.awaitingSelection) {
    return "HANDLE_SELECTION";
  }

  switch (state.intent) {
    case "FIND_MENTOR":
      return "FIND_MENTOR";

    case "FIND_AVAILABILITY":
      return "FIND_AVAILABILITY";

    case "CREATE_BOOKING":
      return "CREATE_BOOKING";

    case "GENERAL_QUERY":
      return "GENERAL_QUERY";

    default:
      return "UNKNOWN";
  }
};

// Decide what happens after the selection node.
const routeAfterSelection = (state: BookingAgentStateType) => {
  // Availability selected: stop selection flow.
  // The next node should be booking confirmation.
  if (state.selectedAvailabilityId) {
    return END;
  }

  // Mentor selected: fetch that mentor's availability.
  if (state.selectedMentorId) {
    return "FIND_AVAILABILITY";
  }

  return END;
};

const workflow = new StateGraph(BookingAgentState)

  // Register nodes
  .addNode("understandIntent", understandIntent)
  .addNode("findMentor", findMentor)
  .addNode("findAvailability", findAvailability)
  .addNode("createBooking", createBooking)
  .addNode("handleGeneralQuery", handleGeneralQuery)
  .addNode("handleUnknownIntent", handleUnknownIntent)
  .addNode("handleSelection", handleSelection)
  .addNode("handleBookingConfirmation", handleBookingConfirmation)

  // Initial execution
  .addEdge(START, "understandIntent")

  // Route after understanding intent
  .addConditionalEdges(
    "understandIntent",
    routeIntent,
    {
      BOOKING_CONFIRMATION: "handleBookingConfirmation",
      HANDLE_SELECTION: "handleSelection",
      FIND_MENTOR: "findMentor",
      FIND_AVAILABILITY: "findAvailability",
      CREATE_BOOKING: "createBooking",
      GENERAL_QUERY: "handleGeneralQuery",
      UNKNOWN: "handleUnknownIntent",
    }
  )

  // Route after selection
  .addConditionalEdges(
    "handleSelection",
    routeAfterSelection,
    {
      FIND_AVAILABILITY: "findAvailability",
      [END]: END,
    }
  )

  // End after executing nodes
  .addEdge("findMentor", END)
  .addEdge("findAvailability", END)
  .addEdge("createBooking", END)
  .addEdge("handleBookingConfirmation", END)
  .addEdge("handleGeneralQuery", END)
  .addEdge("handleUnknownIntent", END);

export const bookingGraph = workflow.compile();
