
from fastapi import HTTPException
from DbConfig.db import feedback_collection
from pymongo import DESCENDING

async def fetchFeedback():

    try:


        result= await feedback_collection.find().sort("createdAt", DESCENDING).to_list(length=None)

        for res in result:
            res["_id"]=str(res["_id"])

        return{
            "status_code":200,
            "data":result,
            "message":"Feedback fetching is successful"
        }

    except Exception as e:
        raise HTTPException(
            status_code=500,
            detail=f"Internal server Eror :{e}"
        )