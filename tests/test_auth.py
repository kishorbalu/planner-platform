def test_register(client):
    res = client.post(
        "/auth/register",
        json={"email": "new@example.com", "password": "secret123", "name": "New User"},
    )
    assert res.status_code == 201
    assert "access_token" in res.json()


def test_register_duplicate_email(client):
    data = {"email": "dup@example.com", "password": "secret", "name": "User"}
    client.post("/auth/register", json=data)
    res = client.post("/auth/register", json=data)
    assert res.status_code == 400


def test_login(client):
    client.post(
        "/auth/register",
        json={"email": "login@example.com", "password": "pass123", "name": "Login User"},
    )
    res = client.post("/auth/login", json={"email": "login@example.com", "password": "pass123"})
    assert res.status_code == 200
    assert "access_token" in res.json()


def test_login_wrong_password(client):
    client.post(
        "/auth/register",
        json={"email": "wp@example.com", "password": "correct", "name": "WP"},
    )
    res = client.post("/auth/login", json={"email": "wp@example.com", "password": "wrong"})
    assert res.status_code == 401


def test_me(auth_client):
    res = auth_client.get("/auth/me")
    assert res.status_code == 200
    assert res.json()["email"] == "test@example.com"


def test_protected_without_token(client):
    res = client.get("/tasks")
    assert res.status_code == 403
