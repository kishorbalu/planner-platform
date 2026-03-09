def test_list_entries_empty(auth_client):
    res = auth_client.get("/journal")
    assert res.status_code == 200
    assert res.json() == []


def test_create_entry(auth_client):
    res = auth_client.post(
        "/journal",
        json={"content": "Today was a great day.", "mood": "happy"},
    )
    assert res.status_code == 201
    data = res.json()
    assert data["content"] == "Today was a great day."
    assert data["mood"] == "happy"


def test_list_entries(auth_client):
    auth_client.post("/journal", json={"content": "Entry 1"})
    auth_client.post("/journal", json={"content": "Entry 2"})
    res = auth_client.get("/journal")
    assert len(res.json()) == 2


def test_get_prompts(auth_client):
    # Prompts table is empty in test db (no seed), should return empty list
    res = auth_client.get("/journal/prompts")
    assert res.status_code == 200
    assert isinstance(res.json(), list)


def test_create_entry_with_date(auth_client):
    res = auth_client.post(
        "/journal",
        json={"content": "Past entry", "date": "2024-01-15"},
    )
    assert res.status_code == 201
    assert res.json()["date"] == "2024-01-15"
