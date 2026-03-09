def test_list_tasks_empty(auth_client):
    res = auth_client.get("/tasks")
    assert res.status_code == 200
    assert res.json() == []


def test_create_task(auth_client):
    res = auth_client.post("/tasks", json={"title": "Buy groceries", "priority": "high"})
    assert res.status_code == 201
    data = res.json()
    assert data["title"] == "Buy groceries"
    assert data["priority"] == "high"
    assert data["status"] == "pending"


def test_list_tasks(auth_client):
    auth_client.post("/tasks", json={"title": "Task 1"})
    auth_client.post("/tasks", json={"title": "Task 2"})
    res = auth_client.get("/tasks")
    assert len(res.json()) == 2


def test_update_task(auth_client):
    create_res = auth_client.post("/tasks", json={"title": "Original"})
    task_id = create_res.json()["id"]
    res = auth_client.put(f"/tasks/{task_id}", json={"title": "Updated", "status": "completed"})
    assert res.status_code == 200
    assert res.json()["title"] == "Updated"
    assert res.json()["status"] == "completed"


def test_delete_task(auth_client):
    create_res = auth_client.post("/tasks", json={"title": "To Delete"})
    task_id = create_res.json()["id"]
    del_res = auth_client.delete(f"/tasks/{task_id}")
    assert del_res.status_code == 204
    res = auth_client.get("/tasks")
    assert len(res.json()) == 0


def test_filter_tasks_by_status(auth_client):
    auth_client.post("/tasks", json={"title": "Pending Task"})
    create_res = auth_client.post("/tasks", json={"title": "Done Task"})
    task_id = create_res.json()["id"]
    auth_client.put(f"/tasks/{task_id}", json={"status": "completed"})

    pending = auth_client.get("/tasks?status=pending").json()
    completed = auth_client.get("/tasks?status=completed").json()
    assert len(pending) == 1
    assert len(completed) == 1


def test_create_task_with_recurrence(auth_client):
    res = auth_client.post(
        "/tasks",
        json={
            "title": "Daily standup",
            "recurrence": {"recurrence_type": "daily", "interval": 1},
        },
    )
    assert res.status_code == 201
    assert res.json()["recurrence_rule"]["recurrence_type"] == "daily"
