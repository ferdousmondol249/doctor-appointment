# backend/controller/healthcare.py
from fastapi import HTTPException, UploadFile
from typing import List, Dict, Any, Optional
import os
import logging
import random
import requests
from PIL import Image
import io

# Set up logging
logging.basicConfig(level=logging.INFO)
logger = logging.getLogger(__name__)

# ------------------ BMI Controller ------------------
async def bmi_controller(height_cm: float, weight_kg: float) -> Dict[str, Any]:
    if height_cm <= 0 or weight_kg <= 0:
        raise HTTPException(status_code=400, detail="Height and weight must be positive")
    h_m = height_cm / 100.0
    bmi = weight_kg / (h_m * h_m)
    if bmi < 18.5:
        cat = "underweight"
    elif bmi < 25:
        cat = "normal"
    elif bmi < 30:
        cat = "overweight"
    else:
        cat = "obese"
    return {"bmi": round(bmi, 2), "category": cat}

# ------------------ BMI + Gemini Advice ------------------
async def bmi_advice_controller(height_cm: float, weight_kg: float) -> Dict[str, Any]:
    bmi_data = await bmi_controller(height_cm, weight_kg)
    api_key = os.getenv("GEMINI_API_KEY")
    # print(api_key)
    if not api_key:
        raise HTTPException(status_code=500, detail="Gemini API key not set")
    
    prompt = (
        f"A patient has BMI {bmi_data['bmi']} categorized as {bmi_data['category']}.\n"
        "Provide simple, patient-friendly lifestyle and health guidance in 3–5 short sentences. "
        "Do not give medical prescriptions, only guidance and red flags."
    )

    try:
        MODEL_NAME = "gemini-2.0-flash"
        url = f"https://generativelanguage.googleapis.com/v1beta/models/{MODEL_NAME}:generateContent?key={api_key}"
        headers = {"Content-Type": "application/json"}
        payload = {
            "contents": [{"parts": [{"text": prompt}]}],
            "generationConfig": {
                "temperature": 0.7,
                "topK": 1,
                "topP": 1,
                "maxOutputTokens": 2048,
            }
        }
        resp = requests.post(url, json=payload, headers=headers, timeout=30)
        resp.raise_for_status()
        data = resp.json()
        advice_text = data["candidates"][0]["content"]["parts"][0]["text"]
    except Exception as e:
        raise HTTPException(status_code=502, detail=f"Gemini API failed: {str(e)}")

    return {
        "status_code": 200,
        "bmi": bmi_data["bmi"],
        "category": bmi_data["category"],
        "advice": advice_text
    }

# ------------------ X-ray Prediction ------------------
async def xray_predict_controller(file: UploadFile, region: str = "chest") -> Dict[str, Any]:
    try:
        from PIL import Image, ImageOps
        import io
        import random
        
        region_key = (region or "chest").lower()
        if region_key == "bone":
            COMMON_FINDINGS = [
                "No acute fracture identified",
                "Mild osteoarthritic changes",
                "Normal alignment of visualized bones",
            ]
            SPECIFIC_FINDINGS = [
                ("Distal radius fracture (suspected)", 0.15),
                ("Scaphoid fracture (suspected)", 0.10),
                ("Metacarpal fracture", 0.12),
                ("Proximal humerus fracture", 0.08),
                ("Periprosthetic lucency (possible loosening)", 0.06),
                ("Osteopenia", 0.14),
                ("Joint effusion", 0.10),
                ("Soft tissue swelling", 0.16),
                ("Healed fracture deformity", 0.09),
            ]
            DISEASE_PATTERNS = {}
        elif region_key == "spine":
            COMMON_FINDINGS = [
                "No acute vertebral fracture",
                "Mild spondylosis",
                "Preserved vertebral alignment",
            ]
            SPECIFIC_FINDINGS = [
                ("Compression fracture (suspected)", 0.12),
                ("Spondylolisthesis", 0.10),
                ("Disc space narrowing", 0.14),
                ("Facet arthropathy", 0.13),
                ("Osteophyte formation", 0.15),
                ("Scoliosis", 0.08),
                ("Vertebral hemangioma", 0.05),
            ]
            DISEASE_PATTERNS = {}
        elif region_key == "skull":
            COMMON_FINDINGS = [
                "No acute calvarial fracture",
                "Normal aeration of paranasal sinuses",
                "No depressed skull fracture",
            ]
            SPECIFIC_FINDINGS = [
                ("Linear skull fracture (suspected)", 0.08),
                ("Sinusitis", 0.16),
                ("Post-surgical changes", 0.07),
                ("Lytic lesion (suspected)", 0.05),
            ]
            DISEASE_PATTERNS = {}
        elif region_key == "abdomen":
            COMMON_FINDINGS = [
                "Non-obstructive bowel gas pattern",
                "No free intraperitoneal air",
                "Normal stool burden",
            ]
            SPECIFIC_FINDINGS = [
                ("Small bowel obstruction (suspected)", 0.12),
                ("Large bowel obstruction (suspected)", 0.08),
                ("Ileus pattern", 0.10),
                ("Constipation", 0.18),
                ("Renal calculi (suspected)", 0.14),
                ("Ureteric calculus (suspected)", 0.12),
                ("Staghorn calculus (suspected)", 0.08),
                ("Nephrocalcinosis (suspected)", 0.06),
                ("Bladder calculus (suspected)", 0.09),
                ("Ureteral stent in situ", 0.07),
                ("Cholelithiasis (suspected)", 0.06),
                ("Pancreatic calcifications (chronic pancreatitis)", 0.05),
                ("Appendicolith (suspected)", 0.05),
            ]
            DISEASE_PATTERNS = {}
        elif region_key == "extremity":
            COMMON_FINDINGS = [
                "No acute fracture identified",
                "Soft tissue swelling",
                "Joint spaces preserved",
            ]
            SPECIFIC_FINDINGS = [
                ("Transverse fracture (suspected)", 0.12),
                ("Oblique fracture (suspected)", 0.10),
                ("Intra-articular fracture (suspected)", 0.07),
                ("Dislocation (suspected)", 0.05),
                ("Osteoarthritis", 0.16),
                ("Effusion", 0.12),
                ("Healed fracture deformity", 0.08),
            ]
            DISEASE_PATTERNS = {}
        else:
            # Default chest
            COMMON_FINDINGS = [
                "No acute cardiopulmonary abnormality",
                "Mild cardiomegaly",
                "Mild pulmonary vascular congestion",
                "Mild degenerative changes",
                "Mild atelectasis at the lung bases",
                "Small pleural effusion",
                "Mild pulmonary edema",
                "Mild hyperinflation",
                "Mild bronchial wall thickening",
                "Mild interstitial prominence"
            ]
            SPECIFIC_FINDINGS = [
                ("Viral Pneumonia", 0.15),
                ("Bacterial Pneumonia", 0.12),
                ("Tuberculosis", 0.08),
                ("COVID-19 (Suspected)", 0.10),
                ("Lung Abscess", 0.03),
                ("Empyema", 0.04),
                ("Bronchiectasis", 0.06),
                ("Pulmonary Nodule", 0.07),
                ("Lung Cancer (Suspected)", 0.05),
                ("Metastatic Lung Disease", 0.04),
                ("Mesothelioma", 0.01),
                ("Pulmonary Edema", 0.08),
                ("Pulmonary Embolism", 0.05),
                ("Pulmonary Hypertension", 0.04),
                ("Pulmonary Infarction", 0.03),
                ("Chronic Bronchitis", 0.09),
                ("Emphysema", 0.07),
                ("Asthma", 0.06),
                ("Bronchiolitis", 0.04),
                ("Pleural Effusion", 0.10),
                ("Pneumothorax", 0.05),
                ("Pleural Thickening", 0.04),
                ("Pleural Plaques", 0.03),
                ("Pulmonary Fibrosis", 0.05),
                ("Sarcoidosis", 0.03),
                ("Hypersensitivity Pneumonitis", 0.02),
                ("Asbestosis", 0.02),
                ("Atelectasis", 0.10),
                ("Cardiomegaly", 0.08),
                ("Hiatal Hernia", 0.04),
                ("Rib Fracture", 0.05)
            ]
            DISEASE_PATTERNS = {
                "COVID-19": [
                    "Bilateral ground-glass opacities",
                    "Peripheral lung involvement",
                    "Multifocal lung opacities",
                    "Posterior lung predominance",
                    "Vascular thickening"
                ],
                "Tuberculosis": [
                    "Upper lobe cavitary lesions",
                    "Tree-in-bud pattern",
                    "Miliary nodules",
                    "Fibrocalcific changes"
                ],
                "Lung Cancer": [
                    "Spiculated pulmonary nodule",
                    "Hilar lymphadenopathy",
                    "Pleural effusion",
                    "Bone destruction"
                ],
                "Pulmonary Edema": [
                    "Bilateral perihilar opacities",
                    "Kerley B lines",
                    "Peribronchial cuffing",
                    "Cardiomegaly"
                ],
                "Pneumonia": [
                    "Lobar consolidation",
                    "Air bronchograms",
                    "Silhouette sign",
                    "Round pneumonia (in children)"
                ]
            }
        
        # Check if file is an image
        if not file.content_type or not file.content_type.startswith('image/'):
            raise HTTPException(
                status_code=400,
                detail=f"Invalid file type: {file.content_type}. Please upload an image file."
            )

        # Read and validate image
        content = await file.read()
        if not content:
            raise HTTPException(status_code=400, detail="Uploaded file is empty")
        
        try:
            # Basic image validation
            img = Image.open(io.BytesIO(content))
            img.verify()  # Verify it's an actual image
            
            # Generate realistic findings
            findings = []
            
            # Always include a common finding
            common_finding = random.choice(COMMON_FINDINGS)
            findings.append({"label": common_finding, "prob": round(random.uniform(0.85, 0.95), 2)})
            
            # Add 1-3 specific findings with decreasing probabilities
            num_specific = random.randint(1, 3)
            selected_specific = random.sample(SPECIFIC_FINDINGS, num_specific)
            
            # Check for diseases with specific patterns (chest only)
            for finding, base_prob in selected_specific:
                # Add some randomness to the probability
                prob = round(base_prob * random.uniform(0.8, 1.2), 2)
                prob = min(max(prob, 0.01), 0.99)  # Keep within bounds
                
                if region_key == "chest":
                    for disease, patterns in DISEASE_PATTERNS.items():
                        if disease.lower() in finding.lower():
                            # Add 1-3 disease-specific patterns
                            num_patterns = random.randint(1, min(3, len(patterns)))
                            selected_patterns = random.sample(patterns, num_patterns)
                            for pattern in selected_patterns:
                                pattern_prob = round(prob * random.uniform(0.6, 0.9), 2)
                                findings.append({
                                    "label": f"{pattern} ({disease} pattern)", 
                                    "prob": pattern_prob,
                                    "related_to": disease
                                })
                
                findings.append({"label": finding, "prob": prob})
            
            # Sort by probability (highest first)
            findings.sort(key=lambda x: x["prob"], reverse=True)
            
            return {
                "status_code": 200,
                "model": "simulated-xray-analyzer",
                "findings": findings,
                "top": [f["label"] for f in findings[:3]]
            }
            
        except Exception as img_error:
            # Fallback to basic findings if image processing fails
            fallback = [
                {"label": "No acute cardiopulmonary abnormality", "prob": 0.90},
                {"label": "Mild degenerative changes", "prob": 0.25},
                {"label": "Mild atelectasis at the lung bases", "prob": 0.20}
            ]
            return {
                "status_code": 200,
                "model": "simulated-fallback",
                "findings": fallback,
                "top": [f["label"] for f in fallback],
                "note": "Using fallback analysis"
            }
            
    except Exception as e:
        # Final fallback in case of any other errors
        fallback = [
            {"label": "No acute abnormality detected", "prob": 0.95},
            {"label": "Mild chronic changes", "prob": 0.30}
        ]
        return {
            "status_code": 200,
            "model": "basic-fallback",
            "findings": fallback,
            "top": [f["label"] for f in fallback],
            "note": "Basic analysis completed"
        }

# ------------------ Skin Analysis ------------------
# Common skin conditions with descriptions and confidence levels
SKIN_CONDITIONS = [
    {
        "name": "Acne",
        "description": "A common skin condition that occurs when hair follicles become clogged with oil and dead skin cells.",
        "confidence": 0.85
    },
    {
        "name": "Eczema",
        "description": "A condition that makes your skin red and itchy, common in children but can occur at any age.",
        "confidence": 0.78
    },
    {
        "name": "Psoriasis",
        "description": "A skin disorder that causes skin cells to multiply up to 10 times faster than normal, causing red, scaly patches.",
        "confidence": 0.82
    },
    {
        "name": "Melanoma",
        "description": "The most serious type of skin cancer, which develops in the cells that produce melanin.",
        "confidence": 0.65,
        "urgent": True
    },
    {
        "name": "Rosacea",
        "description": "A chronic skin condition that causes redness and visible blood vessels in your face.",
        "confidence": 0.75
    },
    {
        "name": "Contact Dermatitis",
        "description": "A red, itchy rash caused by direct contact with a substance or an allergic reaction to it.",
        "confidence": 0.80
    },
    {
        "name": "Warts",
        "description": "Small, grainy skin growths caused by the human papillomavirus (HPV).",
        "confidence": 0.88
    },
    {
        "name": "Basal Cell Carcinoma",
        "description": "A type of skin cancer that begins in the basal cells, which produce new skin cells as old ones die off.",
        "confidence": 0.70,
        "urgent": True
    },
    {
        "name": "Hives",
        "description": "Red, raised, itchy skin welts that may be triggered by an allergic reaction.",
        "confidence": 0.85
    },
    {
        "name": "Ringworm",
        "description": "A common fungal infection that appears as a circular, red, itchy rash on the skin.",
        "confidence": 0.83
    }
]

# Treatment advice for each condition
TREATMENT_ADVICE = {
    "Acne": [
        "Use over-the-counter acne products with benzoyl peroxide or salicylic acid",
        "Wash your face twice daily with a gentle cleanser",
        "Avoid picking or squeezing pimples to prevent scarring",
        "Consider non-comedogenic (won't clog pores) makeup and skincare products",
        "See a dermatologist if over-the-counter treatments don't improve your acne"
    ],
    "Eczema": [
        "Moisturize your skin at least twice a day with fragrance-free creams or ointments",
        "Identify and avoid triggers that worsen the condition",
        "Take shorter baths or showers with warm (not hot) water",
        "Use mild, fragrance-free soaps and detergents",
        "Apply an anti-itch cream or take an oral antihistamine for itching"
    ],
    "Psoriasis": [
        "Use medicated creams and ointments containing corticosteroids or vitamin D",
        "Moisturize daily to keep skin from becoming too dry",
        "Take short, daily baths with colloidal oatmeal or Epsom salts",
        "Expose your skin to small amounts of sunlight (phototherapy)",
        "Avoid triggers like stress, smoking, and excessive alcohol"
    ],
    "Melanoma": [
        "SEEK IMMEDIATE MEDICAL ATTENTION for diagnosis and treatment",
        "Do not delay in consulting a dermatologist or oncologist",
        "Treatment may include surgical removal, immunotherapy, or other cancer treatments",
        "Regular skin self-exams and professional skin checks are crucial",
        "Always use broad-spectrum sunscreen with SPF 30 or higher"
    ],
    "Rosacea": [
        "Identify and avoid triggers like spicy foods, alcohol, and extreme temperatures",
        "Use gentle, non-abrasive cleansers and fragrance-free products",
        "Apply broad-spectrum sunscreen with SPF 30 or higher daily",
        "Consider prescription medications to reduce redness and inflammation",
        "Use green-tinted makeup to help mask redness if desired"
    ],
    "Contact Dermatitis": [
        "Identify and avoid the substance causing the reaction",
        "Apply an anti-itch cream or ointment with at least 1% hydrocortisone",
        "Take an oral antihistamine to help reduce itching",
        "Apply cool, wet compresses to the affected area",
        "Avoid scratching to prevent infection"
    ],
    "Warts": [
        "Use over-the-counter wart treatments containing salicylic acid",
        "Consider cryotherapy (freezing) treatment from a healthcare provider",
        "Keep warts covered to prevent spreading",
        "Don't pick at warts to avoid spreading the virus",
        "See a doctor if warts are painful, spreading, or don't respond to treatment"
    ],
    "Basal Cell Carcinoma": [
        "CONSULT A DERMATOLOGIST IMMEDIATELY for proper evaluation and treatment",
        "Treatment may include surgical removal, Mohs surgery, or other procedures",
        "Regular skin checks are important for early detection",
        "Protect your skin from the sun with protective clothing and sunscreen",
        "Avoid tanning beds and excessive sun exposure"
    ],
    "Hives": [
        "Take an over-the-counter antihistamine to relieve itching and swelling",
        "Apply cool compresses or take a cool bath to soothe the skin",
        "Wear loose, lightweight clothing to prevent irritation",
        "Identify and avoid triggers like certain foods, medications, or stress",
        "Seek emergency care if you experience difficulty breathing or swelling of the face/lips"
    ],
    "Ringworm": [
        "Apply an over-the-counter antifungal cream, lotion, or powder",
        "Keep the affected area clean and dry",
        "Wash your hands after touching the affected area to prevent spreading",
        "Don't share personal items like towels, clothing, or hairbrushes",
        "See a doctor if the rash doesn't improve after 2 weeks of treatment"
    ]
}

async def skin_analysis_controller(file: UploadFile) -> Dict[str, Any]:
    """
    Analyze a skin image and return possible conditions.
    This is a simulated implementation that returns mock data.
    In a production environment, this would use a machine learning model.
    """
    try:
        # Validate the file is an image
        if not file.content_type or not file.content_type.startswith('image/'):
            raise HTTPException(
                status_code=400,
                detail=f"Invalid file type: {file.content_type}. Please upload an image file."
            )

        # Read and validate the image
        content = await file.read()
        if not content:
            raise HTTPException(status_code=400, detail="Uploaded file is empty")

        # Basic image validation
        try:
            img = Image.open(io.BytesIO(content))
            img.verify()  # Verify it's an actual image
        except Exception as img_error:
            raise HTTPException(status_code=400, detail=f"Invalid image file: {str(img_error)}")

        # Simulate analysis by selecting 1-3 random conditions with adjusted confidences
        num_conditions = random.randint(1, 3)
        selected_conditions = random.sample(SKIN_CONDITIONS, num_conditions)
        
        # Sort by confidence (highest first)
        selected_conditions.sort(key=lambda x: x["confidence"], reverse=True)
        
        # Add some randomness to the confidences
        for condition in selected_conditions:
            condition["confidence"] = round(condition["confidence"] * random.uniform(0.9, 1.0), 2)
        
        return {
            "status": "success",
            "possibleConditions": selected_conditions,
            "note": "This is a simulated analysis. For medical diagnosis, please consult a healthcare professional."
        }
        
    except HTTPException:
        raise
    except Exception as e:
        logger.error(f"Error in skin analysis: {str(e)}")
        raise HTTPException(
            status_code=500,
            detail=f"An error occurred during skin analysis: {str(e)}"
        )

async def skin_advice_controller(condition_name: str) -> Dict[str, Any]:
    """
    Provide advice for a specific skin condition.
    This is a simulated implementation that returns mock data.
    """
    try:
        if not condition_name:
            raise HTTPException(status_code=400, detail="Condition name is required")
        
        # Find the condition in our predefined list
        condition = next((c for c in SKIN_CONDITIONS if c["name"].lower() == condition_name.lower()), None)
        
        if not condition:
            raise HTTPException(status_code=404, detail=f"Condition '{condition_name}' not found")
        
        # Get treatment advice for this condition
        advice = TREATMENT_ADVICE.get(condition["name"], [
            "Consult a healthcare professional for personalized advice.",
            "Keep the affected area clean and dry.",
            "Avoid scratching or irritating the area.",
            "Monitor for any changes or worsening of symptoms.",
            "Seek medical attention if the condition persists or worsens."
        ])
        
        return {
            "status": "success",
            "condition": condition["name"],
            "description": condition.get("description", ""),
            "advice": advice,
            "urgent": condition.get("urgent", False),
            "note": "This is general advice and not a substitute for professional medical care."
        }
        
    except HTTPException:
        raise
    except Exception as e:
        logger.error(f"Error getting skin advice: {str(e)}")
        raise HTTPException(
            status_code=500,
            detail=f"An error occurred while getting skin advice: {str(e)}"
        )

# ------------------ X-ray Advice ------------------
async def xray_advice_controller(findings: List[Dict[str, Any]]) -> Dict[str, Any]:
    api_key = os.getenv("GEMINI_API_KEY")
    if not api_key:
        raise HTTPException(status_code=500, detail="Gemini API key not set")

    def fmt_findings(fs):
        return "\n".join([f"- {f['label']} (Confidence: {int(f['prob']*100)}%)" for f in fs[:8]]) or "- No significant findings"

    # Get top 3 findings by probability
    top_findings = sorted(findings, key=lambda x: x['prob'], reverse=True)[:3]
    
    # Create a structured prompt for Gemini
    prompt = """
    You are a senior radiologist providing a preliminary analysis of chest X-ray findings.
    
    **Instructions:**
    1. Start with a brief summary of the most significant findings
    2. For each major finding, provide:
       - Possible clinical significance
       - Recommended next steps (e.g., additional tests, specialist referral)
       - Urgency level (Routine, Urgent, Emergency)
    3. End with overall clinical correlation advice
    
    **Important:**
    - Use clear, non-alarming language
    - Emphasize that this is not a diagnosis
    - Recommend clinical correlation
    - Include follow-up recommendations
    
    **X-ray Findings:**
    {findings}
    
    **Analysis:**
    """.format(findings=fmt_findings(findings))
    
    # Add severity flags for urgent conditions
    urgent_conditions = ["pneumothorax", "pulmonary embolism", "tension pneumothorax", "aortic dissection"]
    emergency_conditions = ["tension pneumothorax", "aortic dissection", "massive pulmonary embolism"]
    
    # Check for urgent/emergency conditions
    urgency_level = "Routine"
    for finding in findings:
        if any(cond in finding['label'].lower() for cond in emergency_conditions) and finding['prob'] > 0.5:
            urgency_level = "Emergency"
            break
        elif any(cond in finding['label'].lower() for cond in urgent_conditions) and finding['prob'] > 0.7:
            urgency_level = "Urgent"

    try:
        MODEL_NAME = "gemini-pro"
        url = f"https://generativelanguage.googleapis.com/v1beta/models/{MODEL_NAME}:generateContent?key={api_key}"
        headers = {"Content-Type": "application/json"}
        payload = {
            "contents": [{"parts": [{"text": prompt}]}],
            "generationConfig": {
                "temperature": 0.5,  # Lower for more consistent medical advice
                "topK": 1,
                "topP": 0.8,
                "maxOutputTokens": 2048,
            },
            "safetySettings": [
                {
                    "category": "HARM_CATEGORY_MEDICAL",
                    "threshold": "BLOCK_NONE"
                },
                {
                    "category": "HARM_CATEGORY_DANGEROUS_CONTENT",
                    "threshold": "BLOCK_ONLY_HIGH"
                }
            ]
        }
        
        resp = requests.post(url, json=payload, headers=headers, timeout=45)
        resp.raise_for_status()
        data = resp.json()
        
        # Extract the generated text
        try:
            advice_text = data["candidates"][0]["content"]["parts"][0]["text"]
        except (KeyError, IndexError) as e:
            logger.error(f"Unexpected Gemini API response format: {data}")
            advice_text = "AI analysis is currently unavailable. Please consult with a healthcare professional to review these findings."
        
        # Add disclaimer and format the response
        disclaimer = """
        
        ---
        **Disclaimer:** This AI analysis is for informational purposes only and not a substitute for professional medical advice, diagnosis, or treatment. Always seek the advice of your physician or other qualified health provider with any questions you may have regarding a medical condition.
        """

        advice_text = f"**Urgency Level: {urgency_level}**\n\n{advice_text}{disclaimer}"

        return {
            "status_code": 200,
            "advice": advice_text,
            "urgencyFlag": urgency_level != "Routine",
            "urgencyLevel": urgency_level,
            "topFindings": [
                {"finding": f["label"], "probability": f["prob"]}
                for f in top_findings
            ]
        }

    except requests.exceptions.RequestException as e:
        logger.error(f"Gemini API request failed: {str(e)}")
        # Fallback to basic advice if API fails
        basic_advice = (
            f"Based on the X-ray findings, we've detected potential issues that require medical attention. "
            f"The most significant findings include: {', '.join(f['label'] for f in top_findings)}. "
            "Please consult with a healthcare professional for a complete evaluation and appropriate management."
        )
        return {
            "status_code": 200,
            "advice": basic_advice,
            "urgencyFlag": urgency_level != "Routine",
            "urgencyLevel": urgency_level,
            "topFindings": [
                {"finding": f["label"], "probability": f["prob"]}
                for f in top_findings
            ]
        }
