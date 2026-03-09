from datetime import date


def test_list_habits_empty(auth_client):
    res = auth_client.get("/habits")
    assert res.status_code == 200
    assert res.json() == []


def test_create_habit(auth_client):
    res = auth_client.post("/habits", json={"name": "Morning run", "frequency": "daily"})
    assert res.status_code == 201
    assert res.json()["name"] == "Morning run"
    assert res.json()["streak"] == 0


def test_check_habit(auth_client):
    create_res = auth_client.post("/habits", json={"name": "Meditate"})
    habit_id = create_res.json()["id"]

    res = auth_client.post(
        f"/habits/{habit_id}/check",
        json={"date": str(date.today()), "completed": True},
    )
    assert res.status_code == 200
    assert res.json()["streak"] == 1


def test_check_habit_not_found(auth_client):
    res = auth_client.post(
        "/habits/00000000-0000-0000-0000-000000000000/check",
        json={"completed": True},
    )
    assert res.status_code == 404
