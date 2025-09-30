from fastapi import HTTPException
from passlib.context import CryptContext
from DbConfig.db import doctor_collection

pwd_context = CryptContext(schemes=['bcrypt'], deprecated='auto')

async def doctorChangePasswordController(email: str, old_password: str, new_password: str):
    try:
        if not email or not old_password or not new_password:
            raise HTTPException(status_code=400, detail="email, old_password and new_password are required")
        doc = await doctor_collection.find_one({"email": email})
        if not doc:
            raise HTTPException(status_code=404, detail="Doctor not found")
        if not pwd_context.verify(old_password, doc.get('password', '')):
            raise HTTPException(status_code=400, detail="Old password is incorrect")
        hashed = pwd_context.hash(new_password)
        res = await doctor_collection.update_one({"email": email}, {"$set": {"password": hashed}})
        if res.matched_count == 0:
            raise HTTPException(status_code=500, detail="Failed to update password")
        return {"status_code": 200, "message": "Password updated successfully"}
    except HTTPException as he:
        raise he
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Internal server error: {e}")
