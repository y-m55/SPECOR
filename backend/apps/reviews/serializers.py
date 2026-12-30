from rest_framework import serializers

from .models import Review


class ReviewSerializer(serializers.ModelSerializer):
    user_name = serializers.SerializerMethodField()

    class Meta:
        model = Review
        fields = [
            "id", "product", "rating", "title", "comment", "status",
            "created_at", "user_name", "moderation_note",
        ]
        read_only_fields = ["id", "status", "created_at", "user_name"]

    def get_user_name(self, review):
        name = " ".join(
            part for part in [review.user.first_name, review.user.last_name] if part
        )
        return name or "Verified customer"
