from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from routes.routes import router
from routes.healthcare_routes import healthcare_router

from DbConfig.db import client
import os
from fastapi.staticfiles import StaticFiles
from dotenv import load_dotenv

load_dotenv()

app=FastAPI()

# Add CORS middleware
origins_env = os.getenv("FRONTEND_ORIGINS", "http://localhost:5173,http://127.0.0.1:5173")
allow_origins = [o.strip() for o in origins_env.split(",") if o.strip()]

app.add_middleware(
    CORSMiddleware,
    allow_origins=allow_origins,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(router)
app.include_router(healthcare_router)



os.makedirs("upload", exist_ok=True)
os.makedirs("Specialities", exist_ok=True)
os.makedirs("Doctor", exist_ok=True)

app.mount("/upload", StaticFiles(directory="upload"), name="upload")

app.mount("/Specialities", StaticFiles(directory="Specialities"), name="specialities")
app.mount("/Doctor", StaticFiles(directory="Doctor"), name="Doctor")
app.mount("/Admin", StaticFiles(directory="Admin"), name="Admin")



@app.on_event("startup")
async def connect_to_db():
    try:
        # Check if required environment variables are set
        required_vars = ["MONGODB_URI", "SECRET_KEY", "ALGORITHM"]
        missing_vars = [var for var in required_vars if not os.getenv(var)]
        
        if missing_vars:
            print(f"❌ Missing environment variables: {missing_vars}")
            print("Please check your .env file")
            return
            
        await client.admin.command("ping")
        print("✅ Database connected successfully")
    except Exception as e:
        print(f"❌ Database connection failed: {e}")