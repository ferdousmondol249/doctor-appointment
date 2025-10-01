# backend/controller/prescription.py
from fastapi import HTTPException, UploadFile
from typing import Dict, Any
import os
import requests
import json
import re
import base64

MODEL_NAME = "gemini-2.0-flash"

async def prescription_analyze_controller(prescription_text: str) -> Dict[str, Any]:
    if not prescription_text or not prescription_text.strip():
        raise HTTPException(status_code=400, detail="Prescription text is required")

    api_key = os.getenv("GEMINI_API_KEY")
    if not api_key:
        raise HTTPException(status_code=500, detail="Gemini API key not set")

    prompt = f"""
You are a clinical pharmacist assistant. Extract structured medication data from the following prescription text.
Return ONLY valid JSON with this schema:
{{
  "medications": [
    {{"name": string, "dose": string | null, "form": string | null, "route": string | null, "frequency": string | null, "duration": string | null, "instructions": string | null}}
  ],
  "warnings": [string],
  "summary": string
}}

Rules:
- Preserve original drug names as written (brand or generic). Do not invent items.
- If a field is missing, set it to null (do not guess).
- Keep summary short (2-3 sentences) and patient-friendly.

Prescription:
{prescription_text}
"""

    try:
        url = f"https://generativelanguage.googleapis.com/v1beta/models/{MODEL_NAME}:generateContent?key={api_key}"
        headers = {"Content-Type": "application/json"}
        payload = {
            "contents": [{"parts": [{"text": prompt}]}],
            "generationConfig": {"temperature": 0.2, "topK": 1, "topP": 0.9, "maxOutputTokens": 1024}
        }
        resp = requests.post(url, json=payload, headers=headers, timeout=30)
        resp.raise_for_status()
        data = resp.json()
        text = data["candidates"][0]["content"]["parts"][0]["text"].strip()
        # Extract JSON block
        m = re.search(r"\{[\s\S]*\}$", text, re.MULTILINE)
        parsed = json.loads(m.group(0)) if m else json.loads(text)
        # Basic validation
        if "medications" not in parsed:
            parsed["medications"] = []
        if "warnings" not in parsed:
            parsed["warnings"] = []
        if "summary" not in parsed:
            parsed["summary"] = ""
        return {"status": "success", **parsed}
    except Exception as e:
        raise HTTPException(status_code=502, detail=f"Failed to analyze prescription: {str(e)}")


async def prescription_analyze_image_controller(file: UploadFile) -> Dict[str, Any]:
    """Analyze a prescription IMAGE and extract structured medications using Gemini multimodal."""
    api_key = os.getenv("GEMINI_API_KEY")
    if not api_key:
        raise HTTPException(status_code=500, detail="Gemini API key not set")

    if not file or not file.content_type or not file.content_type.startswith('image/'):
        raise HTTPException(status_code=400, detail=f"Invalid file type: {file.content_type}. Please upload an image file.")

    content = await file.read()
    if not content:
        raise HTTPException(status_code=400, detail="Uploaded file is empty")

    b64 = base64.b64encode(content).decode('utf-8')

    prompt = (
        "You are a clinical pharmacist assistant. Read the prescription image and extract medications into JSON with fields: "
        "name, dose, form, route, frequency, duration, instructions. Include 'warnings' list and a short 'summary'. "
        "Return ONLY valid JSON and do not hallucinate missing data."
    )

    url = f"https://generativelanguage.googleapis.com/v1beta/models/{MODEL_NAME}:generateContent?key={api_key}"
    headers = {"Content-Type": "application/json"}
    payload = {
        "contents": [
            {
                "parts": [
                    {"text": prompt},
                    {
                        "inlineData": {
                            "mimeType": file.content_type,
                            "data": b64
                        }
                    }
                ]
            }
        ],
        "generationConfig": {"temperature": 0.2, "topK": 1, "topP": 0.9, "maxOutputTokens": 1024}
    }

    try:
        resp = requests.post(url, json=payload, headers=headers, timeout=45)
        resp.raise_for_status()
        data = resp.json()
        text = data["candidates"][0]["content"]["parts"][0]["text"].strip()
        m = re.search(r"\{[\s\S]*\}$", text, re.MULTILINE)
        parsed = json.loads(m.group(0)) if m else json.loads(text)
        if "medications" not in parsed:
            parsed["medications"] = []
        if "warnings" not in parsed:
            parsed["warnings"] = []
        if "summary" not in parsed:
            parsed["summary"] = ""
        return {"status": "success", **parsed}
    except Exception as e:
        raise HTTPException(status_code=502, detail=f"Failed to analyze prescription image: {str(e)}")
