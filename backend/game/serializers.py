from rest_framework import serializers


class RobotCommandSerializer(serializers.Serializer):
    type = serializers.ChoiceField(choices=["MOVE", "PICK", "DROP"])
    direction = serializers.ChoiceField(
        choices=["UP", "DOWN", "LEFT", "RIGHT"],
        required=False,
        allow_null=True,
    )

    def validate(self, attrs):
        t = attrs.get("type")
        d = attrs.get("direction", None)

        if t == "MOVE" and not d:
            raise serializers.ValidationError({"direction": "direction is required when type=MOVE"})
        if t in ("PICK", "DROP") and d:
            raise serializers.ValidationError({"direction": "direction must not be provided for PICK/DROP"})
        return attrs
