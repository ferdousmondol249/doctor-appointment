from pydantic import BaseModel, EmailStr

class AppointmentSchema(BaseModel):
    doctor_id: str
    user_email: EmailStr
    time: str   
    date: str       
    online_pay: bool = False 
    isApprove: bool= False
