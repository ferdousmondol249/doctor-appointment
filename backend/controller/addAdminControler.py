from fastapi import HTTPException, UploadFile, File
import os
from DbConfig.db import admin_collection
import shutil
from passlib.context import CryptContext


pwd_context = CryptContext(schemes=['bcrypt'], deprecated='auto')



async def addAdminController(
    name: str = File(...),
    email: str = File(...),
    password: str =File(...),
    image : UploadFile = File(...),
    role: str ='admin'
):
    try:
        if not name and email:
            raise HTTPException(
                detail="please fillup all the field"
            )
        
      

        upload_dir = "Admin"
        os.makedirs(upload_dir, exist_ok=True)
        image_path = f"{upload_dir}/{image.filename}"

        with open(image_path, "wb") as buffer:
            shutil.copyfileobj(image.file, buffer)

        # Fix the MongoDB query syntax
        existing_admin= await admin_collection.find_one({"email":email})

        if existing_admin:
            raise HTTPException(
                status_code=500,
                detail="Admin is already exist. just Login"
            )

        hashed_password = pwd_context.hash(password)

        new_patient = {
            "name": name,
            "email": email,
            "password": hashed_password,
            "role":role,
            "image": image_path
        }

        result = await admin_collection.insert_one(new_patient)
        new_patient["_id"] = str(result.inserted_id)
        new_patient.pop("password", None)

        return {
            "status_code": 200,
            "data": new_patient,
            "message": "Admin create successful"
        }

    except Exception as e:
        raise HTTPException(
            status_code=500,
            detail=f'Admin creation is  Failed: {str(e)}'
        )




