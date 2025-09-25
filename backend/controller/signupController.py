
import shutil
from dotenv import load_dotenv
from fastapi import HTTPException, UploadFile, Form, File
import os

from pydantic import FilePath
from DbConfig.db import patient_collection
from passlib.context import CryptContext
from DbConfig.db import admin_collection

load_dotenv()

pwd_context = CryptContext(schemes=['bcrypt'], deprecated='auto')


async def signupController(
    name: str = Form(...),
    email: str = Form(...),
    password: str = Form(...),
    age: float = Form(...),
    phone: str = Form(...),
    gender: str = Form(...),
    address: str = Form(...),
    image: UploadFile = File(...),
    role:str="patient"
):
    try:
        upload_dir = "upload"
        os.makedirs(upload_dir, exist_ok=True)
        image_path = f"{upload_dir}/{image.filename}"

        with open(image_path, "wb") as buffer:
            shutil.copyfileobj(image.file, buffer)

        for coll in [admin_collection, patient_collection]:
            existing_user = await coll.find_one({"email": email})
            if existing_user:
                raise HTTPException(status_code=400, detail=f"Email already exists in {coll.name}")



            if existing_user:
                raise HTTPException(
                    status_code=400,
                    detail='User already has an account. Just login!'
                )

            hashed_password = pwd_context.hash(password)

            new_patient = {
                "name": name,
                "email": email,
                "password": hashed_password,
                "age": age,
                "phone": phone,
                "gender": gender,
                "address": address,
                "role":role,
                "image": image_path
            }

            result = await patient_collection.insert_one(new_patient)
            new_patient["_id"] = str(result.inserted_id)

            return {
                "status_code": 200,
                "data": new_patient,
                "message": "User sign up successful"
            }

    except Exception as e:
        raise HTTPException(
            status_code=500,
            detail=f'Registration Failed: {str(e)}'
        )




