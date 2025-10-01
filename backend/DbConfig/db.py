import os

from motor.motor_asyncio import AsyncIOMotorClient

from dotenv import load_dotenv


load_dotenv()

MONGODB_URI = os.getenv("MONGODB_URI")
client = AsyncIOMotorClient(MONGODB_URI)


# print(MONGODB_URI)

db = client["MediPortal"]
patient_collection= db['patient']
speciality_collection=db['speciality']
doctor_collection=db['doctor']
myappointment_collection=db['appointment']
admin_collection= db['admin_admin']
feedback_collection=db['feedback']
contact_collection=db['contact']
password_reset_collection=db['password_reset']