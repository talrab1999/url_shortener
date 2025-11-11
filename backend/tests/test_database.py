import sqlite3
import database


def test_init_db_creates_urls_table(test_db):
    # Using patched DATABASE from fixture
    with database.get_db() as db:
        cursor = db.execute(
            "SELECT name FROM sqlite_master WHERE type='table' AND name='urls'"
        )
        row = cursor.fetchone()
        assert row is not None
        assert row["name"] == "urls"


def test_can_insert_and_read_from_urls_table(test_db):
    long_url = "https://example.com/some-long-url"
    short_code = "abc12345"

    with database.get_db() as db:
        db.execute(
            "INSERT INTO urls (short_code, long_url) VALUES (?, ?)",
            (short_code, long_url),
        )
        db.commit()

        cur = db.execute(
            "SELECT short_code, long_url FROM urls WHERE short_code = ?",
            (short_code,),
        )
        row = cur.fetchone()

    assert row is not None
    assert row["short_code"] == short_code
    assert row["long_url"] == long_url
