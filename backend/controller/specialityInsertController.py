import os
import uuid
import shutil
from fastapi import UploadFile, HTTPException,Form,File
from DbConfig.db import speciality_collection



async def specialityInsertController(speciality: str= Form(...), image: UploadFile=File(...)):
    try:


        
        speciality_dir = "Specialities"
        os.makedirs(speciality_dir, exist_ok=True)
        image_path = os.path.join(speciality_dir, image.filename)
        with open(image_path, "wb") as buffer:
            shutil.copyfileobj(image.file, buffer)
            

        existing_speciality = await speciality_collection.find_one({"speciality": speciality})
        if existing_speciality:
            raise HTTPException(status_code=400, detail="Speciality already exists")

       

        # save to db
        await speciality_collection.insert_one({
            "speciality": speciality,
            "image": image_path
        })

        return {"message": "Speciality added successfully", "status_code": 201}

    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Failed to add speciality: {e}")
