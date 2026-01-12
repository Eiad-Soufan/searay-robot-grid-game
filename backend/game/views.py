from rest_framework.decorators import api_view
from rest_framework.response import Response
from rest_framework import status

from .domain import move_robot, pick_circle, drop_circle, state_to_dict, is_solved
from .serializers import RobotCommandSerializer
from .storage import get_state, reset_state, add_history, list_history
from .csv_report import history_to_csv_bytes


@api_view(["GET"])
def game_state(request):
    state = get_state()
    return Response({"state": state_to_dict(state), "solved": is_solved(state)})


@api_view(["POST"])
def game_reset(request):
    state = reset_state()
    return Response({"state": state_to_dict(state), "solved": is_solved(state)})


@api_view(["POST"])
def robot_command(request):
    serializer = RobotCommandSerializer(data=request.data)
    serializer.is_valid(raise_exception=True)

    state = get_state()
    cmd_type = serializer.validated_data["type"]
    direction = serializer.validated_data.get("direction")

    ok = False
    error = None

    if cmd_type == "MOVE":
        ok, error = move_robot(state, direction)
    elif cmd_type == "PICK":
        ok, error = pick_circle(state)
    elif cmd_type == "DROP":
        ok, error = drop_circle(state)

    add_history(cmd_type, {"direction": direction} if direction else {}, ok=ok, error=error if not ok else None)

    if not ok:
        return Response(
            {"ok": False, "error": error, "state": state_to_dict(state), "solved": is_solved(state)},
            status=status.HTTP_400_BAD_REQUEST,
        )

    return Response({"ok": True, "state": state_to_dict(state), "solved": is_solved(state)})


@api_view(["GET"])
def history_list(request):
    items = list_history()
    data = [
        {"ts": it.ts, "command": it.command, "payload": it.payload, "ok": it.ok, "error": it.error}
        for it in items
    ]
    return Response({"items": data})


@api_view(["GET"])
def history_csv(request):
    items = list_history()
    csv_bytes = history_to_csv_bytes(items)

    # DRF Response can return bytes, but use HttpResponse-like headers via Response
    resp = Response(csv_bytes, content_type="text/csv")
    resp["Content-Disposition"] = 'attachment; filename="movement_history.csv"'
    return resp
