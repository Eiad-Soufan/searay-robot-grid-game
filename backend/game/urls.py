from django.urls import path
from . import views

urlpatterns = [
    path("state", views.game_state),
    path("reset", views.game_reset),
    path("command", views.robot_command),
    path("history", views.history_list),
    path("history.csv", views.history_csv),
]
