from fastapi import HTTPException
from DbConfig.db import myappointment_collection


async def fetchMyAppointmentController(user_email):
    

    try:
        data= await myappointment_collection.find({"user_email":user_email}).to_list(length=100)

        if not data:
            return{
                "message":"Your appointment is currently empty now",
                "status_code":200,
                "data":[]
            }

        for item in data:
            item["_id"] = str(item["_id"])

        return{
            "message":"successly fetching appointment",
            "status_code":200,
            "data":data
        }
    except Exception as e:
        raise HTTPException(
            detail='Failed to fetch your appointment',
            status_code=500
        )

