# backend/router/healthcare.py
from fastapi import APIRouter, Body, UploadFile, File, HTTPException, Form
from pydantic import BaseModel, Field
from typing import List, Dict, Any, Optional
from datetime import date
from controller.healthcare import bmi_controller, bmi_advice_controller, xray_predict_controller, xray_advice_controller, skin_analysis_controller, skin_advice_controller
from controller.prescription import prescription_analyze_controller, prescription_analyze_image_controller
from controller.health_calculators import (
    bmi_advice_controller, fertility_advice_controller, vision_advice_controller,
    ideal_weight_advice_controller, body_fat_advice_controller,
    calorie_intake_advice_controller, bmr_advice_controller,
    # Pure calculators (no AI)
    bmi_calculator, bmr_calculator, calorie_intake_calculator,
    body_fat_calculator, ideal_weight_calculator, vision_test_calculator,
    fertility_window_calculator
)

healthcare_router = APIRouter(prefix="/api/health", tags=["Health"])

# -------- BMI only --------
@healthcare_router.post('/bmi')
async def health_bmi(
    height_cm: float = Body(..., embed=True),
    weight_kg: float = Body(..., embed=True)
):
    return await bmi_controller(height_cm, weight_kg)

# -------- BMI + Gemini advice --------
@healthcare_router.post('/bmi/advice')
async def health_bmi_advice(
    height_cm: float = Body(..., embed=True),
    weight_kg: float = Body(..., embed=True)
):
    return await bmi_advice_controller(height_cm, weight_kg)

# -------- X-ray prediction --------
@healthcare_router.post('/xray/predict')
async def health_xray_predict(
    file: UploadFile = File(...),
    region: str = Form("chest")
):
    return await xray_predict_controller(file, region)

# -------- X-ray advice --------
@healthcare_router.post('/advice')
async def health_advice(
    findings: List[Dict[str, Any]] = Body(..., embed=True)
):
    return await xray_advice_controller(findings)



@healthcare_router.post("/skin/analyze")
async def analyze_skin(file: UploadFile = File(...)):
    return await skin_analysis_controller(file)

class SkinConditionRequest(BaseModel):
    condition: str

@healthcare_router.post("/skin/advice")
async def get_skin_advice(request: SkinConditionRequest):
    return await skin_advice_controller(request.condition)



# ---------------- Request Models ----------------
class BMIRequest(BaseModel):
    height_cm: float
    weight_kg: float

class BMRRequest(BaseModel):
    weight_kg: float
    height_cm: float
    age: int
    gender: str

class CalorieRequest(BaseModel):
    bmr: float
    activity_level: str

class BodyFatRequest(BaseModel):
    weight_kg: float
    height_cm: float
    age: int
    gender: str
    neck_cm: float
    waist_cm: float
    hip_cm: float = None

class IdealWeightRequest(BaseModel):
    height_cm: float
    gender: str

class VisionTestRequest(BaseModel):
    test_type: str
    answers: list[Any]

class FertilityRequest(BaseModel):
    last_period: str
    cycle_length: int = 28

class PrescriptionRequest(BaseModel):
    text: str

# # ---------------- Routes ----------------
# @healthcare_router.post("/bmi/advice")
# async def bmi_advice(data: BMIRequest):
#     return await bmi_advice_controller(data.height_cm, data.weight_kg)

@healthcare_router.post("/bmr/advice")
async def bmr_advice(data: BMRRequest):
    return await bmr_advice_controller(data.weight_kg, data.height_cm, data.age, data.gender)

@healthcare_router.post("/calorie-intake/advice")
async def calorie_advice(data: CalorieRequest):
    return await calorie_intake_advice_controller(data.bmr, data.activity_level)

@healthcare_router.post("/body-fat/advice")
async def bodyfat_advice(data: BodyFatRequest):
    return await body_fat_advice_controller(
        data.weight_kg, data.height_cm, data.age, data.gender,
        data.neck_cm, data.waist_cm, data.hip_cm
    )

@healthcare_router.post("/ideal-weight/advice")
async def idealweight_advice(data: IdealWeightRequest):
    return await ideal_weight_advice_controller(data.height_cm, data.gender)

@healthcare_router.post("/vision-test/advice")
async def vision_advice(data: VisionTestRequest):
    return await vision_advice_controller(data.test_type, data.answers)

@healthcare_router.post("/fertility-window/advice")
async def fertility_advice(data: FertilityRequest):
    return await fertility_advice_controller(data.last_period, data.cycle_length)

# ---------------- Non-AI Calculators ----------------
@healthcare_router.post("/calculators/bmi")
async def calculators_bmi(data: BMIRequest):
    return await bmi_calculator(data.height_cm, data.weight_kg)

@healthcare_router.post("/calculators/bmr")
async def calculators_bmr(data: BMRRequest):
    return await bmr_calculator(data.weight_kg, data.height_cm, data.age, data.gender)

@healthcare_router.post("/calculators/calorie-intake")
async def calculators_calorie(data: CalorieRequest):
    return await calorie_intake_calculator(data.bmr, data.activity_level)

@healthcare_router.post("/calculators/body-fat")
async def calculators_bodyfat(data: BodyFatRequest):
    return await body_fat_calculator(
        data.weight_kg, data.height_cm, data.age, data.gender,
        data.neck_cm, data.waist_cm, data.hip_cm
    )

@healthcare_router.post("/calculators/ideal-weight")
async def calculators_idealweight(data: IdealWeightRequest):
    return await ideal_weight_calculator(data.height_cm, data.gender)

@healthcare_router.post("/calculators/vision-test")
async def calculators_vision(data: VisionTestRequest):
    return await vision_test_calculator(data.test_type, data.answers)

@healthcare_router.post("/calculators/fertility-window")
async def calculators_fertility(data: FertilityRequest):
    return await fertility_window_calculator(data.last_period, data.cycle_length)

# --------Prescription analyze --------
@healthcare_router.post('/prescription/analyze')
async def analyze_prescription(data: PrescriptionRequest):
    return await prescription_analyze_controller(data.text)

@healthcare_router.post('/prescription/analyze-image')
async def analyze_prescription_image(file: UploadFile = File(...)):
    return await prescription_analyze_image_controller(file)