from fastapi import status
from utils import create_unique_short_code
import database


def test_create_short_url_creates_entry(client):
    payload = {"long_url": "https://example.com/test-create"}
    resp = client.post("/api/shorten", json=payload)

    assert resp.status_code == status.HTTP_201_CREATED
    data = resp.json()
    assert data["long_url"] == payload["long_url"]
    assert "short_code" in data
    assert "short_url" in data

    # Verify in DB
    with database.get_db() as db:
        cur = db.execute(
            "SELECT long_url FROM urls WHERE short_code = ?", (data["short_code"],)
        )
        row = cur.fetchone()
    assert row is not None
    assert row["long_url"] == payload["long_url"]


def test_create_short_url_same_url_returns_same_code(client):
    payload = {"long_url": "https://example.com/same-url"}
    r1 = client.post("/api/shorten", json=payload)
    r2 = client.post("/api/shorten", json=payload)

    assert r1.status_code == 201
    assert r2.status_code == 201
    assert r1.json()["short_code"] == r2.json()["short_code"]


def test_create_short_url_invalid_url_returns_422(client):
    # Pydantic HttpUrl + validator will reject
    payload = {"long_url": "not-a-url"}
    resp = client.post("/api/shorten", json=payload)
    assert resp.status_code == status.HTTP_422_UNPROCESSABLE_CONTENT


def test_redirect_existing_short_code(client):
    long_url = "https://example.com/redirect-me"
    code = create_unique_short_code(long_url)

    # seed DB
    with database.get_db() as db:
        db.execute(
            "INSERT INTO urls (short_code, long_url) VALUES (?, ?)",
            (code, long_url),
        )
        db.commit()

    resp = client.get(f"/{code}", follow_redirects=False)

    assert resp.status_code in (307, 302)
    assert resp.headers["location"] == long_url


def test_redirect_unknown_short_code_goes_to_frontend_error(client):
    code = "unknown123"

    resp = client.get(f"/{code}", follow_redirects=False)

    assert resp.status_code in (302, 307)
    assert resp.headers["location"] == f"http://localhost:3000/error?code={code}"


def test_get_url_info_existing(client):
    long_url = "https://example.com/info"
    code = create_unique_short_code(long_url)

    with database.get_db() as db:
        db.execute(
            "INSERT INTO urls (short_code, long_url) VALUES (?, ?)",
            (code, long_url),
        )
        db.commit()

    resp = client.get(f"/api/urls/{code}")
    assert resp.status_code == 200
    data = resp.json()
    assert data["short_code"] == code
    assert data["long_url"] == long_url
    assert "created_at" in data


def test_get_url_info_not_found(client):
    resp = client.get("/api/urls/doesnotexist")
    assert resp.status_code == status.HTTP_404_NOT_FOUND
    body = resp.json()
    assert "not found" in body["detail"].lower()


def test_delete_shortened_url_success(client):
    long_url = "https://example.com/delete-me"
    code = create_unique_short_code(long_url)

    with database.get_db() as db:
        db.execute(
            "INSERT INTO urls (short_code, long_url) VALUES (?, ?)",
            (code, long_url),
        )
        db.commit()

    resp = client.delete(f"/api/urls/{code}")
    assert resp.status_code == 200
    assert resp.json()["short_code"] == code

    # ensure it's gone
    with database.get_db() as db:
        cur = db.execute(
            "SELECT * FROM urls WHERE short_code = ?", (code,)
        )
        assert cur.fetchone() is None


def test_delete_shortened_url_not_found(client):
    resp = client.delete("/api/urls/doesnotexist")
    assert resp.status_code == status.HTTP_404_NOT_FOUND


def test_get_all_shortened_urls_pagination_endpoint(client):
    # Seed some data
    with database.get_db() as db:
        for i in range(15):
            url = f"https://example.com/p/{i}"
            code = create_unique_short_code(url)
            db.execute(
                "INSERT INTO urls (short_code, long_url) VALUES (?, ?)",
                (code, url),
            )
        db.commit()

    resp = client.get("/api/urls?page=1&page_size=10")
    assert resp.status_code == 200
    data = resp.json()
    assert data["page"] == 1
    assert data["page_size"] == 10
    assert data["total"] == 15
    assert data["total_pages"] == 2
    assert len(data["urls"]) == 10
