from pydantic import BaseModel, EmailStr
from typing import Literal, Optional

class AppointmentSchema(BaseModel):
    doctor_id: str
    user_email: EmailStr
    time: str
    date: str
    online_pay: bool = False
    isApprove: bool = False
    # New fields
    status: Literal['pending', 'completed', 'cancelled'] = 'pending'
    createdAt: Optional[str] = None  # ISO string
    updatedAt: Optional[str] = None  # ISO string
