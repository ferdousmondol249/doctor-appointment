

from dotenv import load_dotenv
from fastapi import HTTPException
from DbConfig.db import admin_collection, patient_collection
from passlib.context import CryptContext
import os
from jose import jwt

from model.loginModel import LoginSchema


load_dotenv()


pwd_context = CryptContext(schemes=["bcrypt"], deprecated="auto")

SECRET_KEY = os.getenv("SECRET_KEY")
ALGORITHM = os.getenv("ALGORITHM")



def create_access_token(data:dict):
    return jwt.encode(data, SECRET_KEY, algorithm=ALGORITHM)


async def loginController(payload: LoginSchema):

    email=payload.email
    password=payload.password

    # print(email)
   

    try:
        user=await admin_collection.find_one({"email":email})
        if not user:
            # if not user:
            #     user = await doctor_collection.find_one({"email": email})
            if not user:
                user = await patient_collection.find_one({"email": email})
                

        if not user:
            raise HTTPException(
                status_code=400,
                detail='Email is not found, Please Sign up'
            )
        if not pwd_context.verify(password, user['password']):
            raise HTTPException(
                status_code=400,
                detail='password is not match'
            )

        token = create_access_token({"sub": str(user['_id'])})

        return {
            "message":'user login successfull',
            "token":token,
            "user":{
                "_id": str(user['_id']),
                "name":user['name'],
                "email":user['email'],
                "image":user['image'],
                "role":user['role']

            }
        }


    except Exception as e:
        raise HTTPException(
            status_code=500,
            detail=f'Internal server Error: {str(e)}'
        )    

        
