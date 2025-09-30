from fastapi import HTTPException
from bson import ObjectId
from DbConfig.db import contact_collection


async def postContactMessage(data):

    data=data.dict()

    try:
        res= await contact_collection.insert_one(data)
        data["_id"]=str(res.inserted_id)

        return{
            "status_code":200,
            "data":data,
        }

    except Exception as e:
        raise HTTPException(
            status_code=500,
            detail=f"error: {e}"
        )


async def totalNumberOfUnseenContact():
    try:
        length = await contact_collection.count_documents({"seen": False})
        return {
            "status_code": 200,
            "total": length,
            "message": "total count is successfully find out"
        }
    except Exception as e:
        raise HTTPException(
            status_code=500,
            detail=f"error : {e}"
        )


async def updateContactSeen(contact_id: str, seen: bool):
    try:
        result = await contact_collection.update_one(
            {"_id": ObjectId(contact_id)},
            {"$set": {"seen": bool(seen)}}
        )

        if result.matched_count == 0:
            raise HTTPException(status_code=404, detail="Contact message not found")

        return {
            "status_code": 200,
            "message": "Contact message seen status updated",
            "data": {"_id": contact_id, "seen": bool(seen)}
        }
    except HTTPException:
        raise
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"error: {e}")


async def getContactMessage():
    try:
        res= await contact_collection.find().to_list(length=None)

        for r in res:
            r["_id"]=str(r["_id"])
            r["seen"]=bool(r["seen"])

        return{
            "status_code":200,
            "data":res,
            "message":"data fetch successfuly"

        }

    except Exception as e:
        raise HTTPException(
            status_code=500,
            detail=f"error: {e}"
        )