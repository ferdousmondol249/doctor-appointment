
from bson import ObjectId
from fastapi import HTTPException

from DbConfig.db import feedback_collection

async def doctorComment(doctor_id):

    # doctor_id=ObjectId(doctor_id)
    # print(doctor_id)

    try:
        res = await feedback_collection.find({"doctor_id": doctor_id}).sort("createAt", -1).to_list(length=10)

        payload = []
        for r in res:
            r['_id'] = str(r['_id'])
            p = {
                "userEmail": r.get("userEmail"),
                "message": r.get("message")
            }
            payload.append(p)

        return{
            "status_code":200,
            "data":payload,
            "message":"Feedback is successfuly fetched"
        }

    except Exception as e:
        raise HTTPException(
            status_code=500,
            detail=f"error: {e}"
        )