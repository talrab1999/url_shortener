import utils
import database


def test_base62_encode_zero():
    assert utils.base62_encode(0) == utils.BASE62_ALPHABET[0]


def test_base62_encode_increasing():
    # Simple sanity: different numbers → different strings
    assert utils.base62_encode(1) != utils.base62_encode(2)
    assert utils.base62_encode(61)  # last single-char in base62


def test_generate_short_code_deterministic():
    url = "https://example.com/same"
    code1 = utils.generate_short_code_from_url(url)
    code2 = utils.generate_short_code_from_url(url)
    assert code1 == code2
    assert len(code1) == utils.SHORT_CODE_LENGTH


def test_create_unique_short_code_uses_hash(test_db):
    url = "https://example.com/unique"
    code = utils.create_unique_short_code(url)
    assert isinstance(code, str)
    assert len(code) == utils.SHORT_CODE_LENGTH


def test_get_existing_short_code_returns_none_when_not_exists(test_db):
    url = "https://no-entry.com"
    assert utils.get_existing_short_code(url) is None


def test_get_existing_short_code_finds_inserted(test_db):
    url = "https://exists.com"
    short_code = utils.create_unique_short_code(url)

    with database.get_db() as db:
        db.execute(
            "INSERT INTO urls (short_code, long_url) VALUES (?, ?)",
            (short_code, url),
        )
        db.commit()

    assert utils.get_existing_short_code(url) == short_code


def test_get_all_urls_returns_list(test_db):
    url1 = "https://a.com"
    url2 = "https://b.com"
    c1 = utils.create_unique_short_code(url1)
    c2 = utils.create_unique_short_code(url2)

    with database.get_db() as db:
        db.execute(
            "INSERT INTO urls (short_code, long_url) VALUES (?, ?)",
            (c1, url1),
        )
        db.execute(
            "INSERT INTO urls (short_code, long_url) VALUES (?, ?)",
            (c2, url2),
        )
        db.commit()

    urls = utils.get_all_urls()
    assert isinstance(urls, list)
    assert len(urls) == 2
    assert {u["short_code"] for u in urls} == {c1, c2}


def test_delete_url_removes_entry(test_db):
    url = "https://delete.com"
    code = utils.create_unique_short_code(url)

    with database.get_db() as db:
        db.execute(
            "INSERT INTO urls (short_code, long_url) VALUES (?, ?)",
            (code, url),
        )
        db.commit()

    deleted = utils.delete_url(code)
    assert deleted is True

    with database.get_db() as db:
        cur = db.execute(
            "SELECT * FROM urls WHERE short_code = ?", (code,)
        )
        assert cur.fetchone() is None


def test_get_paginated_urls_metadata(test_db):
    # insert 25 urls
    with database.get_db() as db:
        for i in range(25):
            url = f"https://example.com/{i}"
            code = utils.create_unique_short_code(url)
            db.execute(
                "INSERT INTO urls (short_code, long_url) VALUES (?, ?)",
                (code, url),
            )
        db.commit()

    page_size = 10
    page1 = utils.get_paginated_urls(page=1, page_size=page_size)
    page3 = utils.get_paginated_urls(page=3, page_size=page_size)

    assert page1["total"] == 25
    assert page1["page_size"] == page_size
    assert page1["total_pages"] == 3
    assert len(page1["urls"]) == 10
    assert len(page3["urls"]) == 5
    assert page1["has_next"] is True
    assert page1["has_prev"] is False
    assert page3["has_next"] is False
    assert page3["has_prev"] is True
