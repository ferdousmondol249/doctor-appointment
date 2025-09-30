from fastapi import HTTPException, Body
from typing import Literal
from datetime import datetime
from bson import ObjectId
from DbConfig.db import myappointment_collection, patient_collection, doctor_collection


async def getDoctorAppointments(doctor_email: str):
    try:
        if not doctor_email:
            raise HTTPException(status_code=400, detail="doctor_email is required")
        doctor = await doctor_collection.find_one({"email": doctor_email})
        if not doctor:
            return {"status_code": 200, "data": [], "message": "Doctor not found"}
        doc_id = str(doctor["_id"])

        appts = await myappointment_collection.find({"doctor_id": doc_id}).to_list(length=None)

        payload = []
        for a in appts:
            a_id = str(a.get("_id"))
            patient = await patient_collection.find_one({"email": a.get("user_email")})
            patient_info = None
            if patient:
                patient_info = {
                    "id": str(patient.get("_id")),
                    "name": patient.get("name"),
                    "image": patient.get("image"),
                    "email": patient.get("email")
                }
            payload.append({
                "_id": a_id,
                "date": a.get("date"),
                "time": a.get("time"),
                "status": a.get("status", "pending"),
                "isApprove": a.get("isApprove", False),
                "online_pay": a.get("online_pay", False),
                "createdAt": a.get("createdAt"),
                "updatedAt": a.get("updatedAt"),
                "patient": patient_info
            })
        # Sort by date/time ascending
        try:
            payload.sort(key=lambda x: datetime.strptime(f"{x['date']} {x['time']}", "%Y-%m-%d %H:%M"))
        except Exception:
            pass
        return {"status_code": 200, "data": payload, "message": "Doctor appointments fetched"}
    except HTTPException as he:
        raise he
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Internal server error: {e}")


async def updateAppointmentStatus(appointment_id: str, status: Literal['pending', 'completed', 'cancelled']):
    try:
        try:
            _id = ObjectId(appointment_id)
        except Exception:
            raise HTTPException(status_code=400, detail="Invalid appointment id")

        now_iso = datetime.utcnow().strftime('%Y-%m-%dT%H:%M:%SZ')
        res = await myappointment_collection.update_one(
            {"_id": _id},
            {"$set": {"status": status, "updatedAt": now_iso}}
        )
        if res.matched_count == 0:
            raise HTTPException(status_code=404, detail="Appointment not found")
        return {"status_code": 200, "message": "Status updated"}
    except HTTPException as he:
        raise he
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Internal server error: {e}")
