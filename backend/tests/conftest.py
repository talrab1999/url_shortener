import pytest
from fastapi.testclient import TestClient

import database
import main


@pytest.fixture
def test_db(tmp_path, monkeypatch):
    """
    Create an isolated SQLite DB file for each test session
    and point database.DATABASE to it.
    """
    test_db_path = tmp_path / "test_urls.db"

    # Patch the DATABASE path used by get_db()
    monkeypatch.setattr(database, "DATABASE", str(test_db_path))

    # Init schema on this test DB
    database.init_db()

    # Yield the path in case tests want direct access
    yield str(test_db_path)


@pytest.fixture
def client(test_db):
    """
    FastAPI client that uses the test DB (because DATABASE is patched).
    The startup event (init_db) will also run against this DB.
    """
    with TestClient(main.app) as c:
        yield c
