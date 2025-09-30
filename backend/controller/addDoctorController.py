from fastapi import Form, UploadFile, File, HTTPException
import os
import shutil
import secrets
import string
from passlib.context import CryptContext
from bson import ObjectId
from DbConfig.db import doctor_collection

pwd_context = CryptContext(schemes=['bcrypt'], deprecated='auto')


async def addDoctorController(
    name: str = Form(...),
    email: str = Form(...),
    speciality: str = Form(...),
    degree: str = Form(...),
    experience: str = Form(...),
    about: str = Form(...),
    fees: int = Form(...),
    address: str = Form(...),
    image: UploadFile = File(...),
    role:str ='doctor',
    password: str = "1234"
):
    try:
        upload_dir = "Doctor"
        os.makedirs(upload_dir, exist_ok=True)
        image_path = f"{upload_dir}/{image.filename}"

        with open(image_path, "wb") as buffer:
            shutil.copyfileobj(image.file, buffer)

        existing_doctor = await doctor_collection.find_one({"email": email})

        if existing_doctor:
            raise HTTPException(
                status_code=401,
                detail="Doctor is already Listed...!"
            )


        hashed_password = pwd_context.hash(password)

        payload = {
            "name": name,
            "email": email,
            "speciality": speciality,
            "degree": degree,
            "experience": experience,
            "about": about,
            "fees": fees,
            "address": address,
            'role':role,
            "image": image_path,
            "password": hashed_password
        }

        result = await doctor_collection.insert_one(payload)
        payload["_id"] = str(result.inserted_id)

        res = {
            "message": "New Doctor is Successfully added",
            "data": payload,
            "status_code": 200
        }
        return res

    except HTTPException as he:
        raise he
    except Exception as e:
        raise HTTPException(
            status_code=500,
            detail=f"Something went wrong to add new doctor: {str(e)}"
        )
