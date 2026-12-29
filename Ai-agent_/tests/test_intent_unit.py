
def test_python_tools_import():
    from apps.tools.mentor_tools import find_mentors_tool
    from apps.tools.availability_tools import find_availability_tool
    from apps.tools.booking_tools import create_pending_booking_tool
    from apps.tools.payment_tools import create_payment_order_tool

    assert callable(find_mentors_tool)
    assert callable(find_availability_tool)
    assert callable(create_pending_booking_tool)
    assert callable(create_payment_order_tool)
