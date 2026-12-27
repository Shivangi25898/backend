import { ApiError } from "../utils/Apierror.js";
import {asyncHandler} from "../utils/asyncHandler.js";
import { User } from "../models/user.model.js";
import {uploadOnCloudinary} from "../utils/cloudinary.js"
import {ApiResponse} from "../utils/ApiResponse.js"

const registerUser= asyncHandler(async (req,res)=>{
    const {fullName,email,username,password}= req.body
    console.log("data from req.body" , req.body);
    console.log("email: ",email,);
    if(fullName===""){
        throw new ApiError(400,"Fullname is required")
    }
    if(email===""){
        throw new ApiError(400,"Email is required")
    }
    if(username===""){
        throw new ApiError(400,"Username is required")
    }
    if(password===""){
        throw new ApiError(400,"Password is required")
    }
  const existedUser= await User.findOne({
        $or:[{username},{email}]
    })
    console.log("existedUser is:",existedUser);
    if(existedUser){
        throw new ApiError(409,"Username or email already exists")
    }
    const avatarLocalPath= req.files?.avatar[0]?.path;
    console.log("avatarLocalPath:", avatarLocalPath);
    let coverImageLocalPath;
    if(req.files && Array.isArray(req.files.coverImage) && req.files.coverImage.length>0){
        coverImageLocalPath= req.files?.coverImage[0]?.path;
    }
    if(!avatarLocalPath){
        throw new ApiError(400,"Avatar file is required")
    }
     const avatar= await uploadOnCloudinary(avatarLocalPath);
     console.log("avatar uploaded:",avatar);
     const coverImage= await uploadOnCloudinary(coverImageLocalPath);
     if(!avatar){
        throw new ApiError(400,"Avatar file is required")

     }

  const user=  await User.create({
        fullName,
        username: username.toLowerCase(),
        email,
        password,
        avatar: avatar.url,
        coverImage: coverImage?.url || ""
     })
     const createdUser= await User.findOne(user._id).select("-password -refreshToken")
     console.log( "created user:",   createdUser);
     if(!createdUser){
        throw new ApiError(500,"Something went wrong on server")
     }
     
     return res.status(201).json(
        new ApiResponse(200,createdUser,
            "User is registered successfully")
     )
    
})







//get user details from frotend
//validation-not empty
//check if user already exists: username,email
//check for images,check for avatar
//upload them to cloudinary,avatar
//create user object-create entry in db
//remove password and refresh token from response
// check for user creation
//return res
//  asyncHandler(async (req, res)=>{
//     res.status(200).json({
//         message:"ok"
//     })
// })

export {registerUser}