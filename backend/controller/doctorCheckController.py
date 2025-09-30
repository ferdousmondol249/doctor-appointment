from fastapi import HTTPException
from DbConfig.db import doctor_collection

async def doctorCheckController(email: str):
    try:
        if not email:
            raise HTTPException(status_code=400, detail="Email is required")
        doc = await doctor_collection.find_one({"email": email})
        if not doc:
            return {"status_code": 200, "isDoctor": False, "data": None, "message": "Not a doctor"}
        doc["_id"] = str(doc["_id"])
        return {"status_code": 200, "isDoctor": True, "data": doc, "message": "Doctor found"}
    except HTTPException as he:
        raise he
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Internal server error: {e}")
