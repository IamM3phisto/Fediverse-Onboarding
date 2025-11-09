from pydantic import BaseModel
from typing import List

class UserCreate(BaseModel):
    username: str
    password: str

class UserLogin(BaseModel):
    username: str
    password: str

class UserOut(BaseModel):
    id: int
    username: str

class Token(BaseModel):
    access_token: str
    token_type: str

class InterestsIn(BaseModel):
    interests: List[str]

class InterestsOut(BaseModel):
    username: str
    interests: List[str] 