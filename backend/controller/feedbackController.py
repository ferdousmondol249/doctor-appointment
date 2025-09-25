
from datetime import datetime
from fastapi import HTTPException
from DbConfig.db import feedback_collection


async def feedback(doctor_id, userEmail, message):



    payload={
        "doctor_id":doctor_id,
        "userEmail":userEmail,
        "message":message,
        "isSeen":False,
        "createAt":datetime.utcnow()
    }

    try:
        res= await feedback_collection.insert_one(payload)

        return{
            "status_code":200,
            "id":str(res.inserted_id),
            "message":"Feedback is successfuly added"
        }

    except Exception as e:
        raise HTTPException(
            status_code=500,
            detail="Something went wrong"
        )



