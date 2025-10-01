from fastapi import APIRouter, Body, Form, UploadFile, File
from controller.adminAppointmentController import appointmentList
from controller.updateProfileController import updateProfileController
from model.loginModel import LoginSchema
from controller.loginController import loginController
from controller.signupController import signupController
from controller.password_reset_controller import request_password_reset, confirm_password_reset, send_test_email
from typing import Optional
from controller.specialityInsertController import specialityInsertController
from controller.fetchSpecialityController import fetchSpecialityController
from controller.addDoctorController import addDoctorController
from controller.fetchAllDoctorController import fetchAllDoctorController
from controller.myappointmentController import myappointmentController
from model.appointmentModel import AppointmentSchema
from controller.fetchMyAppointmentController import fetchMyAppointmentController
from controller.cancelBookingController import cancelBookingController
from controller.addAdminControler import addAdminController
from controller.findTotalPatient import findTotalPatient
from controller.appointmentCount import stillNotApprove, totalAppointment
from controller.feedbackController import feedback
from controller.feedBackMarkController import feedbackMark
from controller.fetchFeedBackController import fetchFeedback
from controller.unreadFeedBackController import totalUnreadFeedback
from controller.doctorComment import doctorComment
from model.contactMessageModel import ContactMessage
from controller.contactMessageController import postContactMessage, totalNumberOfUnseenContact, getContactMessage, updateContactSeen
from controller.deleteDoctorController import deleteDoctorController
from controller.doctorCheckController import doctorCheckController
from controller.doctorAppointmentsController import getDoctorAppointments, updateAppointmentStatus
from controller.adminAnalyticsController import (
    adminOverview,
    appointmentsByMonth,
    feedbackSentimentSummary,
    appointmentsBySpeciality,
    patientsLast7Days,
    appointmentStatusSummary,
    doctorsBySpeciality,
    patientsBySpeciality,
)
from controller.doctorChangePasswordController import doctorChangePasswordController

router = APIRouter()

@router.post('/signup')
async def signup_router(
    name: str = Form(...),
    email: str = Form(...),
    password: str = Form(...),
    age: float = Form(...),
    phone: str = Form(...),
    gender: str = Form(...),
    address: str = Form(...),
    image: UploadFile = File(...),
    role: str = 'patient'
):
    return await signupController(name, email, password, age, phone, gender, address, image, role)

@router.post('/login')
async def login_router(payload: LoginSchema):
    return await loginController(payload)

# -------- Password Reset (Email OTP) --------
@router.post('/password/reset/request')
async def password_reset_request(email: str = Body(..., embed=True)):
    return await request_password_reset(email)

@router.post('/password/reset/confirm')
async def password_reset_confirm(
    email: str = Body(..., embed=True),
    code: str = Body(..., embed=True),
    new_password: str = Body(..., embed=True)
):
    return await confirm_password_reset(email, code, new_password)

# Dev: test SMTP quickly
@router.post('/password/reset/test-email')
async def password_reset_test_email(to: str = Body(..., embed=True)):
    return await send_test_email(to)

@router.patch('/myprofile')
async def myprofile_router(
    id: str = Form(...),
    name: str = Form(...),
    email: str = Form(...),
    up_password: Optional[str] = Form(None),
    phone: str = Form(...),
    address: Optional[str] = Form(None),
    image: Optional[UploadFile] = File(None)
):
    return await updateProfileController(id, name, email, up_password, phone, address, image)

@router.post('/add-speciality')
async def add_speciality_router(
    speciality: str = Form(...),
    image: UploadFile = File(...)
):
    return await specialityInsertController(speciality, image)

@router.get('/fetch-speciality')
async def fetch_speciality_router():
    return await fetchSpecialityController()

@router.post('/add-doctor')
async def add_doctor_router(
    name: str = Form(...),
    email: str = Form(...),
    speciality: str = Form(...),
    degree: str = Form(...),
    experience: str = Form(...),
    about: str = Form(...),
    fees: int = Form(...),
    address: str = Form(...),
    image: UploadFile = File(...),
    role: str = 'doctor',
    password: str="1234"
):
    return await addDoctorController(name, email, speciality, degree, experience, about, fees, address, image, role, password)

@router.get('/doctors')
async def doctors_router():
    return await fetchAllDoctorController()

@router.delete('/doctor/{doctor_id}')
async def delete_doctor_router(doctor_id: str):
    return await deleteDoctorController(doctor_id)

# ---------- Doctor Panel Helpers ----------
@router.get('/doctor-check')
async def doctor_check_router(email: str):
    return await doctorCheckController(email)

@router.get('/doctor-appointments')
async def doctor_appointments_router(doctor_email: str):
    return await getDoctorAppointments(doctor_email)

@router.patch('/appointment-status/{appointment_id}')
async def appointment_status_router(appointment_id: str, status: str = Body(..., embed=True)):
    return await updateAppointmentStatus(appointment_id, status)

@router.patch('/doctor-change-password')
async def doctor_change_password_router(email: str = Body(..., embed=True), old_password: str = Body(..., embed=True), new_password: str = Body(..., embed=True)):
    return await doctorChangePasswordController(email, old_password, new_password)

@router.post('/my-appointment')
async def myappointment_router(payload: AppointmentSchema):
    return await myappointmentController(payload)

@router.get('/fetch-my-appointment')
async def fetch_my_appointment_router(user_email: str):
    return await fetchMyAppointmentController(user_email)

@router.delete('/cancel-appointment/{appointment_id}')
async def cancel_appointment_router(appointment_id: str):
    return await cancelBookingController(appointment_id)

@router.post('/admin')
async def addAdminController_router(
    name: str = File(...),
    email: str = File(...),
    password: str = File(...),
    image: UploadFile = File(...),
    role: str = "admin"
):
    return await addAdminController(name, email, password, image, role)

@router.get('/total-patient')
async def TotalPatient():
    return await findTotalPatient()

@router.get('/todays-appointment')
async def totalAppointmentCount():
    return await totalAppointment()

@router.get('/admin-appointment')
async def allAppointment():
    return await appointmentList()

@router.post('/send-feedback')
async def feedbackDoctor(
    doctor_id: str = Form(...),
    user_email: str = Form(...),
    message: str = Form(...)
):
    return await feedback(doctor_id, user_email, message)

@router.patch('/mark-feedback-seen/{feedback_id}')
async def mark_feedback_seen(feedback_id: str):
    return await feedbackMark(feedback_id)

@router.get('/fetch-feedback')
async def fetchFeedBackFunction():
    return await fetchFeedback()

@router.get('/total-unseen')
async def total_unseenMessage():
    return await totalUnreadFeedback()

@router.get('/doctor-feedback/{doctor_id}')
async def fetchDoctorFeedbackById(doctor_id: str):
    return await doctorComment(doctor_id)

@router.post('/contact-message')
async def postContact(data: ContactMessage):
    return await postContactMessage(data)

@router.get('/unseen-message')
async def unseenMessage():
    return await totalNumberOfUnseenContact()

@router.get('/get-contact-message')
async def getmessage():
    return await getContactMessage()

async def set_contact_seen(contact_id: str, seen: bool = Body(..., embed=True)):
    return await updateContactSeen(contact_id, seen)

@router.get('/appointment-not-approve')
async def getTotalNotApprove():
    return await stillNotApprove()

# ---------- Admin Analytics ----------
@router.get('/admin/overview')
async def admin_overview_router():
    return await adminOverview()

@router.get('/admin/appointments-by-month')
async def admin_appointments_by_month_router(last_n_months: int = 12):
    return await appointmentsByMonth(last_n_months)

@router.get('/admin/feedback-sentiment')
async def admin_feedback_sentiment_router(days: int = 30):
    return await feedbackSentimentSummary(days)

# ---------- Admin Chart Data ----------
@router.get('/admin/appointments-by-speciality')
async def admin_appointments_by_speciality_router():
    return await appointmentsBySpeciality()

@router.get('/admin/patients-last-7-days')
async def admin_patients_last_7_days_router():
    return await patientsLast7Days()

@router.get('/admin/appointment-status-summary')
async def admin_appointment_status_summary_router():
    return await appointmentStatusSummary()

@router.get('/admin/doctors-by-speciality')
async def admin_doctors_by_speciality_router():
    return await doctorsBySpeciality()

@router.get('/admin/patients-by-speciality')
async def admin_patients_by_speciality_router():
    return await patientsBySpeciality()


