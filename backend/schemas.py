from pydantic import BaseModel, HttpUrl, field_validator

# pydantic models for request/response validation
class URLCreate(BaseModel):
    long_url: HttpUrl
    
    @field_validator('long_url') #
    def validate_url(cls, v):
        url_str = str(v)
        if not url_str or len(url_str) < 10:
            raise ValueError("URL must be a valid URL")
        return v

class URLResponse(BaseModel):
    short_code: str
    short_url: str
    long_url: str

class ErrorResponse(BaseModel):
    detail: str