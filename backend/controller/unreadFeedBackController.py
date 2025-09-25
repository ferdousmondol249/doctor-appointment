

from fastapi import HTTPException
from DbConfig.db import feedback_collection


async def totalUnreadFeedback():

    try:

        length=await feedback_collection.count_documents({"isSeen":False})

        return{
            "status_code":200,
            "total":length
        }

    except Exception as e:
        raise HTTPException(
            status_code=500,
            detail=f"error: {e}"
        )