from fastapi import HTTPException
from bson import ObjectId
import os
from DbConfig.db import doctor_collection


async def deleteDoctorController(doctor_id: str):
    try:
        try:
            _id = ObjectId(doctor_id)
        except Exception:
            raise HTTPException(status_code=400, detail="Invalid doctor id")

        doc = await doctor_collection.find_one({"_id": _id})
        if not doc:
            raise HTTPException(status_code=404, detail="Doctor not found")

        # Attempt to delete the doctor
        result = await doctor_collection.delete_one({"_id": _id})
        if result.deleted_count != 1:
            raise HTTPException(status_code=500, detail="Failed to delete doctor")

        # Remove image file if present
        image_path = doc.get("image")
        if image_path and isinstance(image_path, str):
            try:
                if os.path.exists(image_path):
                    os.remove(image_path)
            except Exception:
                # Do not fail deletion due to file system issues
                pass

        return {
            "message": "Doctor deleted successfully",
            "status_code": 200,
            "data": {"_id": doctor_id}
        }

    except HTTPException as he:
        raise he
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Internal server error: {e}")
