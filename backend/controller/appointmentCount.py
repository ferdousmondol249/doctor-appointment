from fastapi import HTTPException
from DbConfig.db import myappointment_collection
from datetime import date

async def totalAppointment():
    

    try:
        total=await myappointment_collection.count_documents({"date":date.today().strftime("%Y-%m-%d")})

        # print(total)

        return{
            "status_code":200,
            "total":total,
            "message":'appointment count successful'
        }
    except Exception as e:
        raise HTTPException(
            status_code=500,
            detail='Error to fetch total count of appointment'
        )
