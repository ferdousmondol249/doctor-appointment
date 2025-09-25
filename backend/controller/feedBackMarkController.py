from bson import ObjectId
from fastapi import HTTPException
from DbConfig.db import feedback_collection


async def feedbackMark(feedback_id):

    result= await feedback_collection.update_one(
        {
            "_id":ObjectId(feedback_id)
        },
        {
            "$set":{"isSeen":True}
        }
    )

    if result.modified_count==0:
        raise HTTPException(
            status_code=404,
            detail="Feedback is not found"
        )
    return{
        "message":"Feedback marked as seen",
        "status_code":200
    }
