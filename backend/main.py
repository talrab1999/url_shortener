from fastapi import FastAPI, HTTPException, status
from fastapi.responses import RedirectResponse
from fastapi.middleware.cors import CORSMiddleware
from contextlib import asynccontextmanager
import sqlite3

from database import init_db, get_db
from schemas import URLCreate, URLResponse, ErrorResponse
from utils import create_unique_short_code, get_existing_short_code, get_paginated_urls, delete_url, delete_url

# init DB on application startup
@asynccontextmanager
async def lifespan(app: FastAPI):
    # Startup
    init_db()
    yield

app = FastAPI(lifespan=lifespan)

# CORS for frontend communication
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

@app.post(
    "/api/shorten",
    response_model=URLResponse,
    status_code=status.HTTP_201_CREATED,
    tags=["URL Operations"],
    responses={
        201: {"description": "URL successfully shortened"},
        400: {"model": ErrorResponse, "description": "Invalid URL provided"},
        500: {"model": ErrorResponse, "description": "Internal server error"}
    }
)
async def create_short_url(url_data: URLCreate):
    """
    create a shortened URL using the util functions
    Returns the short code and complete short URL
    """
    try:
        long_url = str(url_data.long_url)
        
        existing_code = get_existing_short_code(long_url)
        if existing_code:
            short_url = f"http://localhost:8000/{existing_code}"
            return URLResponse(
                short_code=existing_code,
                short_url=short_url,
                long_url=long_url
            )
        
        # calling util method
        short_code = create_unique_short_code(long_url)
        
        try:
            with get_db() as conn:
                conn.execute(
                    "INSERT INTO urls (short_code, long_url) VALUES (?, ?)",
                    (short_code, long_url)
                )
                conn.commit()
        except sqlite3.IntegrityError as e:
            """ 
            this can happen in two cases:
            1. hash collision: different URL produces same short_code (very rare)
            2. concurrent request: another request inserted the same URL simultaneously
            """
            existing_code = get_existing_short_code(long_url)
            if existing_code:
                # case 2
                short_code = existing_code
            else:
                # case 1
                raise HTTPException(
                    status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
                    detail="Hash collision detected. Please try again."
                )
        
        short_url = f"http://localhost:8000/{short_code}"
        
        return URLResponse(
            short_code=short_code,
            short_url=short_url,
            long_url=long_url
        )
    
    except HTTPException:
        raise
    except Exception as e:
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"Failed to create short URL: {str(e)}"
        )


@app.get(
    "/{short_code}",
    tags=["URL Operations"],
    responses={
        307: {"description": "Redirect to original URL"},
        404: {"model": ErrorResponse, "description": "Short code not found"}
    }
)
async def redirect_to_url(short_code: str):
    """
    redirect to the original URL using a short code
    """
    with get_db() as conn:
        cursor = conn.execute(
            "SELECT long_url FROM urls WHERE short_code = ?",
            (short_code,)
        )
        result = cursor.fetchone()
    
    if result is None:
        # redirect to frontend error page with the invalid short code
        return RedirectResponse(
            url=f"http://localhost:3000/error?code={short_code}",
            status_code=status.HTTP_302_FOUND
        )
    
    long_url = result["long_url"]
    return RedirectResponse(url=long_url, status_code=status.HTTP_307_TEMPORARY_REDIRECT)


@app.get(
    "/api/urls",
    tags=["URL Operations"],
    responses={
        200: {"description": "Paginated list of shortened URLs"}
    }
)
async def get_all_shortened_urls(page: int = 1, page_size: int = 10):
    """
    get paginated shortened URLs from the database.
    """
    # Ensure page is at least 1
    page = max(page, 1)
    
    result = get_paginated_urls(page, page_size)
    return result



@app.get(
    "/api/urls/{short_code}",
    tags=["URL Operations"],
    responses={
        200: {"description": "URL information retrieved"},
        404: {"model": ErrorResponse, "description": "Short code not found"}
    }
)
async def get_url_info(short_code: str):
    """
    get information about a shortened URL without redirecting, not a must but a nice have
    """
    with get_db() as db:
        cursor = db.execute(
            "SELECT short_code, long_url, created_at FROM urls WHERE short_code = ?",
            (short_code,)
        )
        result = cursor.fetchone()
    
    if result is None:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail=f"Short code '{short_code}' not found"
        )
    
    return {
        "short_code": result["short_code"],
        "long_url": result["long_url"],
        "created_at": result["created_at"]
    }

@app.delete(
    "/api/urls/{short_code}",
    tags=["URL Operations"],
    responses={
        200: {"description": "URL successfully deleted"},
        404: {"model": ErrorResponse, "description": "Short code not found"}
    }
)
async def delete_shortened_url(short_code: str):
    """
    delete a shortened URL from the database.
    """
    deleted = delete_url(short_code)
    
    if not deleted:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail=f"Short code '{short_code}' not found"
        )
    
    return {"message": "URL deleted successfully", "short_code": short_code}


if __name__ == "__main__":
    import uvicorn
    uvicorn.run(app, host="0.0.0.0", port=8000)

