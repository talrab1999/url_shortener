import hashlib
import string
from typing import Optional

from database import get_db

# short code creator helpers
SHORT_CODE_LENGTH = 8
BASE62_ALPHABET = string.digits + string.ascii_letters


def base62_encode(number: int) -> str:
    """ encode a positive integer into a Base62 string."""
    if number == 0:
        return BASE62_ALPHABET[0]
    
    result = []
    while number > 0:
        remainder = number % 62
        result.append(BASE62_ALPHABET[remainder])
        number = number // 62
    
    return ''.join(reversed(result))


def generate_short_code_from_url(long_url: str) -> str:
    """
    generate a short code using SHA-256 hash and base62 encoding.
    this approach provides: deterministic and collision resistant code.
    it returns a Base62 encoded short code of length SHORT_CODE_LENGTH (which is 8)
    """
    input_string = long_url

    hash_object = hashlib.sha256(input_string.encode('utf-8'))
    hash_digest = hash_object.digest()
    
    # convert the first 8 bytes of the hash to an integer
    hash_int = int.from_bytes(hash_digest[:8], byteorder='big')
    
    # encode to base62
    base62_code = base62_encode(hash_int)
    
    # truncate to desired length
    short_code = base62_code[:SHORT_CODE_LENGTH]
    
    # pad with leading zeros if needed
    if len(short_code) < SHORT_CODE_LENGTH:
        short_code = short_code.zfill(SHORT_CODE_LENGTH)
    
    return short_code



def get_existing_short_code(long_url: str) -> Optional[str]:
    """
    check if a long URL already has a short code in the database.
    same URL reuses the same short code.
    """
    with get_db() as conn:
        cursor = conn.execute(
            "SELECT short_code FROM urls WHERE long_url = ?",
            (long_url,)
        )
        result = cursor.fetchone()
        return result["short_code"] if result else None


def create_unique_short_code(long_url: str) -> str:
    """
    generate a deterministic short code for a URL.
    the same URL always produces the same short code.
    this provides:
    - same URL reuses the same short code
    - hash function is deterministic, no DB query needed
    - skip database insert if URL already exists
    """
    short_code = generate_short_code_from_url(long_url)
    
    return short_code


def get_all_urls() -> list[dict]:
    """
    get all shortened URLs from the database.
    """
    with get_db() as db:
        cursor = db.execute(
            "SELECT short_code, long_url, created_at FROM urls ORDER BY created_at DESC"
        )
        results = cursor.fetchall()
        
        return [
            {
                "short_code": row["short_code"],
                "long_url": row["long_url"],
                "created_at": row["created_at"]
            }
            for row in results
        ]
    

def delete_url(short_code: str) -> bool:
    """
    delete a URL mapping from the database.
    """
    with get_db() as db:
        cursor = db.execute(
            "DELETE FROM urls WHERE short_code = ?",
            (short_code,)
        )
        db.commit()
        return cursor.rowcount > 0
    

def get_paginated_urls(page: int = 1, page_size: int = 10) -> dict:
    """
    get paginated shortened URLs from the database.
    """
    with get_db() as db:
        # Get total count
        count_cursor = db.execute("SELECT COUNT(*) as total FROM urls")
        total = count_cursor.fetchone()["total"]
        
        # Calculate offset
        offset = (page - 1) * page_size
        
        # Get paginated results
        cursor = db.execute(
            "SELECT short_code, long_url, created_at FROM urls ORDER BY created_at DESC LIMIT ? OFFSET ?",
            (page_size, offset)
        )
        results = cursor.fetchall()
        
        urls = [
            {
                "short_code": row["short_code"],
                "long_url": row["long_url"],
                "created_at": row["created_at"]
            }
            for row in results
        ]
        
        # Calculate total pages
        total_pages = (total + page_size - 1) // page_size
        
        return {
            "urls": urls,
            "total": total,
            "page": page,
            "page_size": page_size,
            "total_pages": total_pages,
            "has_next": page < total_pages,
            "has_prev": page > 1
        }