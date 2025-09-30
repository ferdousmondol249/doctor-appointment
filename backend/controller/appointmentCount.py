from fastapi import HTTPException
from DbConfig.db import myappointment_collection
from datetime import date, datetime, timezone

async def totalAppointment():
    try:
        # 1) Exact match on stored 'date' field (expected format YYYY-MM-DD)
        today_local = date.today().strftime("%Y-%m-%d")
        by_date = await myappointment_collection.count_documents({"date": today_local})

        # 2) Fallback: use createdAt ISO day prefix (UTC) if date match yields zero
        # createdAt stored like 'YYYY-MM-DDTHH:MM:SSZ'
        today_utc = datetime.now(timezone.utc).strftime('%Y-%m-%d')
        by_created = 0
        if by_date == 0:
            by_created = await myappointment_collection.count_documents({
                "createdAt": {"$regex": f"^{today_utc}"}
            })

        total = by_date if by_date > 0 else by_created

        return {
            "status_code": 200,
            "total": total,
            "method": "date" if by_date > 0 else "createdAt",
            "message": 'appointment count successful'
        }
    except Exception as e:
        raise HTTPException(
            status_code=500,
            detail=f'Error to fetch total count of appointment: {e}'
        )


async def stillNotApprove():
    try:
        total= await myappointment_collection.count_documents({'isApprove': False})

        return{
            "status_code":200,
            "length":total,
            "message":"successfully execute"
        }

    except Exception as e:
        raise HTTPException(
            status_code=500,
            detail=f"error: {e}"
        )