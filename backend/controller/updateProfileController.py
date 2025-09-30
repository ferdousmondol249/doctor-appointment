from fastapi import HTTPException, UploadFile, Form, File
from DbConfig.db import patient_collection, admin_collection, doctor_collection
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
        # -------- Convert string id to ObjectId --------
        try:
            object_id = ObjectId(id)
        except:
            raise HTTPException(status_code=400, detail="Invalid user ID format")
        
        # -------- Check if the user is Admin first --------
        user = await admin_collection.find_one({"_id": object_id})
        collection_to_update = admin_collection  # Default to admin if found

        if not user:
            # If not admin, check in patient collection
            user = await patient_collection.find_one({"_id": object_id})
            collection_to_update = patient_collection

            if not user:
                user=await doctor_collection.find_one({"_id": object_id})
                collection_to_update = doctor_collection

        if not user:
            raise HTTPException(status_code=404, detail="User not found")

        # -------- Keep existing image path as default --------
        image_path = user.get("image", None)

        # -------- Handle image upload --------
        if image:
            upload_dir = "upload"
            os.makedirs(upload_dir, exist_ok=True)
            image_path = f"{upload_dir}/{image.filename}"

            with open(image_path, "wb") as buffer:
                shutil.copyfileobj(image.file, buffer)

        # -------- Ensure unique email --------
        existing_user_admin = await admin_collection.find_one({
            "email": email,
            "_id": {"$ne": object_id}
        })
        existing_user_patient = await patient_collection.find_one({
            "email": email,
            "_id": {"$ne": object_id}
        })

        if existing_user_admin or existing_user_patient:
            raise HTTPException(
                status_code=400,
                detail="This email is already taken by another account"
            )

        # -------- Prepare update data --------
        update_data = {
            "name": name,
            "email": email,
            "phone": phone,
            "address": address,
        }

        # Update password if provided
        if up_password:
            update_data["password"] = pwd_context.hash(up_password)
        else:
            update_data["password"] = user["password"]

        if image_path:
            update_data["image"] = image_path

        # -------- Update user profile --------
        result = await collection_to_update.update_one(
            {"_id": object_id},
            {"$set": update_data}
        )

        if result.modified_count == 0:
            raise HTTPException(status_code=400, detail="Failed to update profile")

        # -------- Fetch updated user --------
        updated_user = await collection_to_update.find_one({"_id": object_id})
        updated_user["_id"] = str(updated_user["_id"])

        # Identify role dynamically
        role = "Admin" if collection_to_update == admin_collection else "Patient"

        return {
            "status_code": 200,
            "role": role,
            "data": updated_user,
            "message": f"{role} profile updated successfully"
        }

    except HTTPException:
        raise
    except Exception as e:
        raise HTTPException(
            status_code=500,
            detail=f"Profile update failed: {str(e)}"
        )

