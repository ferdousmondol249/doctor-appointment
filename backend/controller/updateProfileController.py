from fastapi import HTTPException, UploadFile, Form, File
from DbConfig.db import patient_collection
from passlib.context import CryptContext
import shutil
import os
from typing import Optional
from bson import ObjectId

# Initialize password hashing
pwd_context = CryptContext(schemes=['bcrypt'], deprecated='auto')

async def updateProfileController(
    id: str = Form(...),
    name: str = Form(...),
    email: str = Form(...),
    up_password: Optional[str] = Form(None),
    phone: str = Form(...),
    address: Optional[str] = Form(None),
    image: Optional[UploadFile] = File(None)
):
    try:
        # Convert string id to ObjectId for MongoDB
        try:
            object_id = ObjectId(id)
        except:
            raise HTTPException(status_code=400, detail="Invalid user ID format")
        
        # Find user by ObjectId
        user = await patient_collection.find_one({"_id": object_id})

        if not user:
            raise HTTPException(status_code=404, detail="User not found")

        # Keep existing image path as default
        image_path = user.get("image",None)  
        
        # Handle image upload if provided
        if image:
            upload_dir = "upload"
            os.makedirs(upload_dir, exist_ok=True)
            image_path = f"{upload_dir}/{image.filename}"

            # Save the uploaded image
            with open(image_path, "wb") as buffer:
                shutil.copyfileobj(image.file, buffer)

        existing_user= await patient_collection.find_one({"email": email, "_id": {"$ne": object_id}})

        if existing_user:
            raise HTTPException(
                status_code=400,
                detail='This email is already taken by another account'
            )

        # Prepare update data
        update_data = {
            "name": name,
            "email": email,
            "phone": phone,
            "address": address,
           
        }

        # Handle password update
        if up_password:
            hashed_password = pwd_context.hash(up_password)
            update_data["password"] = hashed_password
        else:
            update_data["password"] = user["password"]

        if image_path:
            update_data["image"]=image_path

        # Update the user profile in database
        result = await patient_collection.update_one(
            {"_id": object_id},
            {"$set": update_data}
        )

        if result.modified_count == 0:
            raise HTTPException(status_code=400, detail="Failed to update profile")

        # Get the updated user data
        updated_user = await patient_collection.find_one({"_id": object_id})
        updated_user["_id"] = str(updated_user["_id"])

        return {
            "status_code": 200,
            "data": updated_user,
            "message": "Profile updated successfully"
        }

    except HTTPException:
        # Re-raise HTTP exceptions
        raise
    except Exception as e:
        raise HTTPException(
            status_code=500,
            detail=f"Profile update failed: {str(e)}"
        )
        
        
