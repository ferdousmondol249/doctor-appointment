from fastapi import HTTPException
from DbConfig.db import speciality_collection
from bson import ObjectId

async def fetchSpecialityController():
    try:
        specialities = await speciality_collection.find().to_list(length=None)

        for speciality in specialities:
            if "_id" in speciality:
                speciality["_id"] = str(speciality["_id"])

        if not specialities: 
            return {
                "message": "No speciality found",
                "status_code": 404,
                "data": []
            }

        return {
            "message": "Speciality fetched successfully",
            "status_code": 200,
            "data": specialities
        }
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Failed to fetch speciality: {e}")
