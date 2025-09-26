from fastapi import HTTPException
from DbConfig.db import contact_collection


async def postContactMessage(data):

    data=data.dict()

    try:
        res= await contact_collection.insert_one(data)
        data["_id"]=str(res.inserted_id)

        return{
            "status_code":200,
            "data":data,
            "message":"post contact successfully"

        }
    except Exception as e:
        raise HTTPException(
            status_code=500,
            detail=f"error:{e}"
        )


async def totalNumberOfUnseenContact():
    try:
        length= await contact_collection.count_documents({"seen":False})

        return {
            "status_code":200,
            "total":length,
            "message":"total count is successfuly find out"

        }

    except Exception as e:
        raise HTTPException(
            status_code=500,
            detail=f"error : {e}"
        )


async def getContactMessage():
    try:
        res= await contact_collection.find().to_list(length=None)

        for r in res:
            r["_id"]=str(r["_id"])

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