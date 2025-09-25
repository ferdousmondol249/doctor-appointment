from fastapi import HTTPException
from DbConfig.db import patient_collection

async def findTotalPatient():

    
    try:
        total= await patient_collection.count_documents({})

        return{
            "message":"patient count successful",
            "status_code":200,
            "length":total
        }
    except Exception as e:
        raise HTTPException(
            status_code=500,
            detail='something went wrong to count total patient'
        )