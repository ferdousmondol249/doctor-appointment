from fastapi import HTTPException
from model.appointmentModel import AppointmentSchema
from DbConfig.db import myappointment_collection
from bson import ObjectId
from datetime import datetime


async def myappointmentController(payload:AppointmentSchema):
    try:
        data = payload.dict()
        now_iso = datetime.utcnow().strftime('%Y-%m-%dT%H:%M:%SZ')
        # ensure defaults if missing
        data.setdefault('status', 'pending')
        data['createdAt'] = data.get('createdAt') or now_iso
        data['updatedAt'] = now_iso
        
        result=await myappointment_collection.insert_one(data)

        if not result.inserted_id:
            raise HTTPException(
                status_code=500,
                detail="something went wrong to insert"
            )

        return{
            "message":"Appointment stored successfully",
            "status_code":200,
            "data":{**data, "_id": str(result.inserted_id)}
        }

    except Exception as e:
        raise HTTPException(
            detail=f"error : {e}",
            status_code=500
        )