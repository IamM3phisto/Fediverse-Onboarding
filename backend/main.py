from fastapi import FastAPI, HTTPException, Depends, status
from fastapi.security import OAuth2PasswordBearer, OAuth2PasswordRequestForm
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
import sqlite3
from typing import List

from models import UserCreate, UserLogin, UserOut, Token, InterestsIn, InterestsOut
from auth import get_password_hash, verify_password, create_access_token, decode_access_token

app = FastAPI()

# CORS configuration - simplified since we're using Vite proxy
app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:5173", "http://localhost:3000"],
    allow_credentials=True,
    allow_methods=["GET", "POST", "PUT", "DELETE"],
    allow_headers=["*"],
)

# Database setup
DB_PATH = "./users.db"

def init_db():
    conn = sqlite3.connect(DB_PATH)
    c = conn.cursor()
    c.execute('''
        CREATE TABLE IF NOT EXISTS users (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            username TEXT UNIQUE NOT NULL,
            hashed_password TEXT NOT NULL
        )
    ''')
    c.execute('''
        CREATE TABLE IF NOT EXISTS interests (
            username TEXT PRIMARY KEY,
            interests TEXT
        )
    ''')
    conn.commit()
    conn.close()

init_db()

oauth2_scheme = OAuth2PasswordBearer(tokenUrl="token")

@app.get("/")
def read_root():
    return {"message": "Backend is running!"}

@app.get("/test")
def test_endpoint():
    return {"message": "CORS test successful"}

@app.get("/test-json")
def test_json_endpoint():
    return {"status": "success", "message": "Backend JSON response working", "timestamp": "2024-01-01"}

@app.post("/test-post")
def test_post_endpoint():
    return {"status": "success", "message": "POST endpoint working", "received": "data"}

def get_user(username: str):
    conn = sqlite3.connect(DB_PATH)
    c = conn.cursor()
    c.execute("SELECT id, username, hashed_password FROM users WHERE username = ?", (username,))
    row = c.fetchone()
    conn.close()
    if row:
        return {"id": row[0], "username": row[1], "hashed_password": row[2]}
    return None

def authenticate_user(username: str, password: str):
    user = get_user(username)
    if not user or not verify_password(password, user["hashed_password"]):
        return False
    return user

def get_current_user(token: str = Depends(oauth2_scheme)):
    username = decode_access_token(token)
    if username is None:
        raise HTTPException(status_code=status.HTTP_401_UNAUTHORIZED, detail="Invalid authentication credentials")
    user = get_user(username)
    if user is None:
        raise HTTPException(status_code=status.HTTP_401_UNAUTHORIZED, detail="User not found")
    return user

@app.post("/register", response_model=UserOut)
def register(user: UserCreate):
    if get_user(user.username):
        raise HTTPException(status_code=400, detail="Username already registered")
    hashed_password = get_password_hash(user.password)
    conn = sqlite3.connect(DB_PATH)
    c = conn.cursor()
    c.execute("INSERT INTO users (username, hashed_password) VALUES (?, ?)", (user.username, hashed_password))
    conn.commit()
    user_id = c.lastrowid
    conn.close()
    return {"id": user_id, "username": user.username}

@app.post("/token", response_model=Token)
def login(form_data: OAuth2PasswordRequestForm = Depends()):
    user = authenticate_user(form_data.username, form_data.password)
    if not user:
        raise HTTPException(status_code=400, detail="Incorrect username or password")
    access_token = create_access_token(data={"sub": user["username"]})
    return {"access_token": access_token, "token_type": "bearer"}

@app.get("/me", response_model=UserOut)
def read_users_me(current_user: dict = Depends(get_current_user)):
    return {"id": current_user["id"], "username": current_user["username"]}

@app.post("/save-interests", response_model=InterestsOut)
def save_interests(data: InterestsIn, current_user: dict = Depends(get_current_user)):
    conn = sqlite3.connect(DB_PATH)
    c = conn.cursor()
    c.execute(
        "REPLACE INTO interests (username, interests) VALUES (?, ?)",
        (current_user["username"], ",".join(data.interests))
    )
    conn.commit()
    conn.close()
    return {"username": current_user["username"], "interests": data.interests}

@app.get("/interests", response_model=InterestsOut)
def get_interests(current_user: dict = Depends(get_current_user)):
    conn = sqlite3.connect(DB_PATH)
    c = conn.cursor()
    c.execute("SELECT interests FROM interests WHERE username = ?", (current_user["username"],))
    row = c.fetchone()
    conn.close()
    interests = row[0].split(",") if row and row[0] else []
    return {"username": current_user["username"], "interests": interests} 