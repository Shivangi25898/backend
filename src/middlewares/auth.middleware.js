//logout krne k liye middleware
//kya kya required h?
//jo logout ki req aayegi usme cookies ka access rehta h
//cookies se hi hamne token bheja tha toh ham unhi cookies se access token le lenge
//phir uss token ko verify krenge aur vha se user ko find krenge

import { ApiError } from "../utils/Apierror.js";
import { asyncHandler } from "../utils/asyncHandler.js";
import jwt from "jsonwebtoken";
import { User } from "../models/user.model.js";


export const verifyjwt= asyncHandler(async(req,res,next)=>{
    try {
        const token= req.cookies?.accessToken
         || req.header("Authorization")?.replace("Bearer ","")
         if(!token){
            throw new ApiError(400,"Unauthorized request")
         }
       const decodedToken=  jwt.verify(token,process.env.ACCESS_TOKEN_SECRET)
       const user= await User.findById(decodedToken?._id).select("-password -refreshToken")
       if(!user){
        throw new ApiError(400,"Invalid request")
       }
       req.user=user;
       next()
    } catch (error) {
        throw new ApiError(400,error?.message ||"Invalid access Token")
    }
})