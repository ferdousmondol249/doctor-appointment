
from fastapi import HTTPException
from DbConfig.db import doctor_collection


async def fetchAllDoctorController():
    try:
        doctors= await doctor_collection.find().to_list(length=None)

        for doctor in doctors:
            if "_id" in doctor:
                doctor["_id"] = str(doctor["_id"])

        if not doctors:
            return{
                "message":"No Doctor found...",
                "status_code":402,
                "data":[]

            }

        return{
            "message":"Doctor fetching successful",
            "status_code":200,
            "data":doctors
        }
    except Exception as e:
        raise HTTPException(
            status_code=500,
            detail=f'internal server error: {e}'
        )
