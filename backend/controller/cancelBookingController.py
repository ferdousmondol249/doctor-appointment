from fastapi import HTTPException
from DbConfig.db import myappointment_collection
from bson import ObjectId

async def cancelBookingController(appointment_id: str):
    
    try:
        result = await myappointment_collection.delete_one({"_id": ObjectId(appointment_id)})

        

        if result.deleted_count == 0:
            raise HTTPException(
                status_code=404,
                detail="Appointment not found"
            )

        return {
            "message": "Appointment deleted successfully",
            "status_code": 200
        }

    except Exception as e:
        raise HTTPException(
            status_code=500,
            detail=f"Internal server error: {str(e)}"
        )
