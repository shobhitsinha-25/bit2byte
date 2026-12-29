
from langgraph.graph import StateGraph, START, END

from apps.agent.state import BookingAgentState
from apps.agent.nodes import (
    understand_intent,
    find_mentor,
    find_availability,
    create_booking,
    handle_general_query,
    handle_unknown_intent,
    handle_selection,
    handle_booking_confirmation,
)


# =====================================
# ROUTING
# =====================================

def route_intent(state: BookingAgentState) -> str:
    """
    Decide which node should execute after intent extraction.
    """

    if state.get("requiresConfirmation"):
        return "booking_confirmation"

    if state.get("awaitingSelection"):
        return "handle_selection"

    intent = state.get("intent", "UNKNOWN")

    routes = {
        "FIND_MENTOR": "find_mentor",
        "FIND_AVAILABILITY": "find_availability",
        "CREATE_BOOKING": "create_booking",
        "GENERAL_QUERY": "general_query",
        "UNKNOWN": "unknown_intent",
    }

    return routes.get(intent, "unknown_intent")


def route_after_selection(state: BookingAgentState) -> str:
    """
    After selecting a mentor, fetch availability.
    After selecting a slot, wait for confirmation.
    """

    if state.get("selectedMentorId") and not state.get(
        "selectedAvailabilityId"
    ):
        return "find_availability"

    return END

# =====================================
# GRAPH BUILDER
# =====================================

def build_booking_graph():

    workflow = StateGraph(BookingAgentState)

    # Register nodes
    workflow.add_node("understand_intent", understand_intent)
    workflow.add_node("find_mentor", find_mentor)
    workflow.add_node("find_availability", find_availability)
    workflow.add_node("create_booking", create_booking)
    workflow.add_node("general_query", handle_general_query)
    workflow.add_node("unknown_intent", handle_unknown_intent)
    workflow.add_node("handle_selection", handle_selection)
    workflow.add_node(
        "booking_confirmation",
        handle_booking_confirmation,
    )

    # Entry point
    workflow.add_edge(START, "understand_intent")

    # Route based on current conversation state
    workflow.add_conditional_edges(
        "understand_intent",
        route_intent,
    )

    # Terminal nodes
    workflow.add_edge("find_mentor", END)
    workflow.add_edge("find_availability", END)
    workflow.add_edge("create_booking", END)
    workflow.add_edge("general_query", END)
    workflow.add_edge("unknown_intent", END)
    workflow.add_edge("booking_confirmation", END)

    # Selection can lead to availability lookup
    workflow.add_conditional_edges(
        "handle_selection",
        route_after_selection,
    )

    return workflow.compile()


# Compiled graph instance
booking_graph = build_booking_graph()
