from DbConfig.db import doctor_collection, myappointment_collection, patient_collection
from bson import ObjectId
from datetime import datetime

async def appointmentList():
    try:
        # Fetch all appointments as a list
        appointments = await myappointment_collection.find().to_list(length=None)

        merged_appointments = []

        for appointment in appointments:
            # Convert appointment _id to string
            appointment["_id"] = str(appointment["_id"])

            # ---- Fetch related patient ----
            patient = await patient_collection.find_one({"email": appointment.get("user_email")})
            patient_info = None
            if patient:
                patient_info = {
                    "id": str(patient["_id"]),
                    "name": patient.get("name"),
                    "image": patient.get("image")
                }

            # ---- Fetch related doctor ----
            doctor = await doctor_collection.find_one({"_id": ObjectId(appointment.get("doctor_id"))})
            doctor_info = None
            if doctor:
                doctor_info = {
                    "id": str(doctor["_id"]),
                    "name": doctor.get("name"),
                    "image": doctor.get("image")
                }

            # ---- Build Final Clean Payload ----
            merged_appointments.append({
                "appointment_id": appointment["_id"],
                "appointment_date": appointment.get("date"),
                "appointment_time": appointment.get("time"),
                "online_payment": appointment.get("online_payment", False),
                "patient": patient_info,
                "doctor": doctor_info
            })

        # -------- Sort by date & time --------
        merged_appointments = sorted(
            merged_appointments,
            key=lambda x: datetime.strptime(f"{x['appointment_date']} {x['appointment_time']}", "%Y-%m-%d %H:%M")
        )

        return {
            "data": merged_appointments,
            "message": "Appointments fetched successfully",
            "status_code": 200
        }

    except Exception as e:
        return {
            "message": f"Failed to fetch appointments: {str(e)}",
            "status_code": 500
        }
