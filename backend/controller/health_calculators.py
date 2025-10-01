import os, math, requests
from fastapi import HTTPException
from dotenv import load_dotenv

load_dotenv()

GEMINI_MODEL = "gemini-2.0-flash"
API_KEY = os.getenv("GEMINI_API_KEY")

# ---------------- Gemini Helper ----------------
def call_gemini(prompt: str) -> str:
    if not API_KEY:
        raise HTTPException(status_code=500, detail="Gemini API key not set")
    url = f"https://generativelanguage.googleapis.com/v1beta/models/{GEMINI_MODEL}:generateContent?key={API_KEY}"
    headers = {"Content-Type": "application/json"}
    payload = {
        "contents": [{"parts": [{"text": prompt}]}],
        "generationConfig": {"temperature": 0.7, "topK": 1, "topP": 1, "maxOutputTokens": 512}
    }
    try:
        resp = requests.post(url, json=payload, headers=headers, timeout=30)
        resp.raise_for_status()
        data = resp.json()
        return data["candidates"][0]["content"]["parts"][0]["text"]
    except Exception as e:
        raise HTTPException(status_code=502, detail=f"Gemini API failed: {str(e)}")

# ---------------- Calculators + Advice ----------------

async def bmi_advice_controller(height_cm: float, weight_kg: float):
    height_m = height_cm / 100
    bmi = round(weight_kg / (height_m ** 2), 1)
    if bmi < 18.5:
        category = "Underweight"
    elif 18.5 <= bmi < 25:
        category = "Normal"
    elif 25 <= bmi < 30:
        category = "Overweight"
    else:
        category = "Obese"
    prompt = f"Patient BMI is {bmi} ({category}). Give 3–5 simple health & lifestyle advices."
    advice = call_gemini(prompt)
    return {"bmi": bmi, "category": category, "advice": advice}

async def bmr_advice_controller(weight_kg: float, height_cm: float, age: int, gender: str):
    if gender.lower() == "male":
        bmr = 88.36 + (13.4 * weight_kg) + (4.8 * height_cm) - (5.7 * age)
    else:
        bmr = 447.6 + (9.2 * weight_kg) + (3.1 * height_cm) - (4.3 * age)
    bmr = round(bmr, 1)
    prompt = f"A {age} year old {gender} has BMR {bmr}. Explain in simple words what this means for energy needs."
    advice = call_gemini(prompt)
    return {"bmr": bmr, "advice": advice}

async def calorie_intake_advice_controller(bmr: float, activity_level: str):
    factors = {
        "sedentary": 1.2, "light": 1.375, "moderate": 1.55, "active": 1.725, "very_active": 1.9
    }
    multiplier = factors.get(activity_level.lower(), 1.2)
    maintenance = round(bmr * multiplier, 1)
    prompt = f"Maintenance calories are {maintenance} for activity level {activity_level}. Give diet tips."
    advice = call_gemini(prompt)
    return {"maintenance_calories": maintenance, "advice": advice}

async def body_fat_advice_controller(weight_kg: float, height_cm: float, age: int, gender: str,
                                     neck_cm: float, waist_cm: float, hip_cm: float = None):
    if gender.lower() == "male":
        bf = 495 / (1.0324 - 0.19077 * math.log10(waist_cm - neck_cm) + 0.15456 * math.log10(height_cm)) - 450
    else:
        bf = 495 / (1.29579 - 0.35004 * math.log10(waist_cm + hip_cm - neck_cm) + 0.221 * math.log10(height_cm)) - 450
    bf = round(bf, 1)
    category = "Low" if bf < 10 else "Normal" if bf < 25 else "High"
    prompt = f"Body fat is {bf}% categorized as {category}. Give 3–4 fitness and diet advices."
    advice = call_gemini(prompt)
    return {"body_fat_percentage": bf, "category": category, "advice": advice}

async def ideal_weight_advice_controller(height_cm: float, gender: str):
    if gender.lower() == "male":
        ideal = 50 + 0.9 * ((height_cm - 152) / 2.54)
    else:
        ideal = 45.5 + 0.9 * ((height_cm - 152) / 2.54)
    ideal = round(ideal, 1)
    prompt = f"Height {height_cm} cm {gender}. Ideal weight is {ideal} kg. Explain meaning in simple words."
    advice = call_gemini(prompt)
    return {"ideal_weight_kg": ideal, "advice": advice}

async def vision_advice_controller(test_type: str, answers: list):
    score = sum(answers)
    result = "Normal" if score >= len(answers) * 0.7 else "Needs Checkup"
    prompt = f"Vision test type {test_type} result: {result} (score {score}). Give simple eye care advice."
    advice = call_gemini(prompt)
    return {"result": result, "score": score, "advice": advice}

async def fertility_advice_controller(last_period: str, cycle_length: int = 28):
    from datetime import datetime, timedelta
    last_date = datetime.strptime(last_period, "%Y-%m-%d")
    next_period = last_date + timedelta(days=cycle_length)
    ovulation_day = last_date + timedelta(days=cycle_length - 14)
    fertile_start = ovulation_day - timedelta(days=2)
    fertile_end = ovulation_day + timedelta(days=2)
    prompt = (f"Next period: {next_period.date()}, Ovulation: {ovulation_day.date()}, "
              f"Fertile window: {fertile_start.date()}–{fertile_end.date()}. "
              "Give supportive family planning guidance.")
    advice = call_gemini(prompt)
    return {
        "next_period": str(next_period.date()),
        "ovulation_day": str(ovulation_day.date()),
        "fertility_window": {"start": str(fertile_start.date()), "end": str(fertile_end.date())},
        "advice": advice
    }

# ---------------- Pure Calculators (no AI) ----------------

async def bmi_calculator(height_cm: float, weight_kg: float):
    """Return BMI, category, and healthy BMI weight range for the given height."""
    if height_cm <= 0 or weight_kg <= 0:
        raise HTTPException(status_code=400, detail="Height and weight must be positive")
    h_m = height_cm / 100.0
    bmi = round(weight_kg / (h_m ** 2), 1)
    if bmi < 18.5:
        category = "Underweight"
    elif bmi < 25:
        category = "Normal"
    elif bmi < 30:
        category = "Overweight"
    else:
        category = "Obese"
    # Healthy BMI range 18.5 - 24.9 converted to weight range for this height
    healthy_min = round(18.5 * (h_m ** 2), 1)
    healthy_max = round(24.9 * (h_m ** 2), 1)
    return {
        "bmi": bmi,
        "category": category,
        "healthy_range": {"min": healthy_min, "max": healthy_max}
    }

async def bmr_calculator(weight_kg: float, height_cm: float, age: int, gender: str):
    if weight_kg <= 0 or height_cm <= 0 or age <= 0:
        raise HTTPException(status_code=400, detail="Invalid inputs for BMR")
    if gender.lower() == "male":
        bmr = 88.36 + (13.4 * weight_kg) + (4.8 * height_cm) - (5.7 * age)
    else:
        bmr = 447.6 + (9.2 * weight_kg) + (3.1 * height_cm) - (4.3 * age)
    return {"bmr": round(bmr, 1)}

async def calorie_intake_calculator(bmr: float, activity_level: str):
    if bmr <= 0:
        raise HTTPException(status_code=400, detail="BMR must be positive")
    factors = {
        "sedentary": 1.2, "light": 1.375, "moderate": 1.55, "active": 1.725, "very_active": 1.9
    }
    multiplier = factors.get(activity_level.lower(), 1.2)
    maintenance = round(bmr * multiplier)
    return {"maintenance_calories": maintenance}

async def body_fat_calculator(weight_kg: float, height_cm: float, age: int, gender: str,
                              neck_cm: float, waist_cm: float, hip_cm: float | None = None):
    if gender.lower() == "male":
        bf = 495 / (1.0324 - 0.19077 * math.log10(waist_cm - neck_cm) + 0.15456 * math.log10(height_cm)) - 450
    else:
        if hip_cm is None:
            raise HTTPException(status_code=400, detail="hip_cm is required for females")
        bf = 495 / (1.29579 - 0.35004 * math.log10(waist_cm + hip_cm - neck_cm) + 0.221 * math.log10(height_cm)) - 450
    bf = round(bf, 1)
    category = "Low" if bf < 10 else "Normal" if bf < 25 else "High"
    return {"body_fat_percentage": bf, "category": category}

async def ideal_weight_calculator(height_cm: float, gender: str):
    if height_cm <= 0:
        raise HTTPException(status_code=400, detail="Height must be positive")
    if gender.lower() == "male":
        ideal = 50 + 0.9 * ((height_cm - 152) / 2.54)
    else:
        ideal = 45.5 + 0.9 * ((height_cm - 152) / 2.54)
    ideal = round(ideal, 1)
    h_m = height_cm / 100.0
    healthy_min = round(18.5 * (h_m ** 2), 1)
    healthy_max = round(24.9 * (h_m ** 2), 1)
    return {
        "ideal_weight_kg": ideal,
        "healthy_weight_range": {"min": healthy_min, "max": healthy_max}
    }

async def vision_test_calculator(test_type: str, answers: list):
    # answers may be a list of dicts with a 'correct' boolean from the frontend
    total = len(answers)
    if total == 0:
        raise HTTPException(status_code=400, detail="Answers cannot be empty")
    try:
        correct_count = sum(1 for a in answers if isinstance(a, dict) and a.get("correct"))
    except Exception:
        # Fallback: if answers are 0/1
        correct_count = sum(int(a) for a in answers)
    accuracy = correct_count / total
    result = "Normal" if accuracy >= 0.7 else "Needs Checkup"
    recommendation = (
        "Your screening appears normal. Continue routine eye care and periodic exams." if result == "Normal"
        else "Consider scheduling a comprehensive eye exam with an optometrist/ophthalmologist."
    )
    return {"result": result, "score": correct_count, "total": total, "recommendation": recommendation}

async def fertility_window_calculator(last_period: str, cycle_length: int = 28):
    from datetime import datetime, timedelta
    last_date = datetime.strptime(last_period, "%Y-%m-%d")
    next_period = last_date + timedelta(days=cycle_length)
    ovulation_day = last_date + timedelta(days=cycle_length - 14)
    fertile_start = ovulation_day - timedelta(days=2)
    fertile_end = ovulation_day + timedelta(days=2)
    # Compute next cycle's fertility window
    next_cycle_start = last_date + timedelta(days=cycle_length)
    next_ovulation = next_cycle_start + timedelta(days=cycle_length - 14)
    next_fertile_start = next_ovulation - timedelta(days=2)
    next_fertile_end = next_ovulation + timedelta(days=2)
    return {
        "next_period": str(next_period.date()),
        "ovulation_day": str(ovulation_day.date()),
        "fertility_window": {"start": str(fertile_start.date()), "end": str(fertile_end.date())},
        "next_fertility_window": {"start": str(next_fertile_start.date()), "end": str(next_fertile_end.date())}
    }

