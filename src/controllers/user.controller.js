import { ApiError } from "../utils/Apierror.js";
import {asyncHandler} from "../utils/asyncHandler.js";
import { User } from "../models/user.model.js";
import {uploadOnCloudinary} from "../utils/cloudinary.js"
import {ApiResponse} from "../utils/ApiResponse.js"
import jwt from "jsonwebtoken"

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
//req from user/frontend
//find user
// check password
//access and refresh token
//send cookies
const generateAccessRefreshTokens= async(userId)=>{
 const user= await User.findById(userId)
 const accessToken= user.generateAccessToken();
 const refreshToken= user.generateRefreshToken();
 user.refreshToken=refreshToken
await user.save({validateBeforeSave: false})
 return {refreshToken, accessToken}

}
const loginUser= asyncHandler(async (req,res)=>{
    const {email,username,password}= req.body
   if(!username && !email){
    throw new ApiError
    (400,"username or email is required")
   } 
 const user=  await User.findOne({
    $or:[{username},{email}]
   })
   if(!user){
    throw new ApiError(404,"User not found")
   }
   const isPasswordValid= user.isPasswordCorrect(password)
   if(!isPasswordValid){
    throw new ApiError(401,"Password is wrong")
   }
 const {refreshToken,accessToken}= await generateAccessRefreshTokens(user._id);
 const loggedinUser= await User.findById(user._id).select("-password -refreshToken")
  
 const options={
    httpOnly: true,
 secure:true
 }
 return res.status(200)
 .cookie("accessToken", accessToken,options)
 .cookie("refreshToken",refreshToken,options)
 .json(
    new ApiResponse(200,loggedinUser,"You are logged in!!")
)



})

const logoutUser= asyncHandler(async(req,res)=>{
  await  User.findByIdAndUpdate(
        req.user._id,
        {
            $set:{
                refreshToken:undefined
            }
        },
        {
            new:true
        }
    )
    const options={
        httpOnly:true,
        secure:true
    }
    res.status(200)
    .clearCookie("accessToken",options)
    .clearCookie("refreshToken",options)
    .json(
        new ApiResponse(200,{},"User logged out")
    )
})
const refreshAccessToken= asyncHandler(async(req,res)=>{
    const incomingToken= req.cookies.refreshToken || req.body.refreshToken
    if(!incomingToken){
        throw new ApiError(401,"Invalid Request")  
    }
   const decodedToken=  jwt.verify(incomingToken,process.env.REFRESH_TOKEN_SECRET)
   const user = await User.findById(decodedToken?._id)
   if(!user){
    throw new ApiError(401,"Invalid Request")
   }
   if(incomingToken!==user?.refreshToken){
    throw new ApiError(401,"Refresh Token expired or used")
   }
   const options={
    httpOnly:true,
    secure:true
   }
    const {nrefreshToken, accessToken}= await  generateAccessRefreshTokens(user._id)
    res.status(200)
    .cookie("accessToken",accessToken,options)
    .cookie("refreshToken",nrefreshToken,options)
    .json(
        new ApiResponse(200,
        {accessToken,nrefreshToken},
        "Token is generated"
       ) 
    )
})

const changeCurrentPassword= asyncHandler(async(req,res)=>{
    const {oldPassword,newPassword}= req.body
    const user= await User.findById(req.user?._id)
 const isCorrect=  await user.isPasswordCorrect(oldPassword)
 if(!isCorrect){
    throw new ApiError(400,"Wrong old password")
 }
 user.password= newPassword
await user.save({validateBeforeSave:false})

 return res.status(200).json(
   new ApiResponse(200,{},"Password has been changed")
 )

 
})
const getCurrentUser=asyncHandler(async(req,res)=>{
    return res.status(200)
    .json(new ApiResponse(200,req.user,"User is fetched successfully"))
})

const updateAccountDetails=asyncHandler(async(req,res)=>{
    const {fullName,email}= req.body
    if(!fullName || !email){
        throw new ApiError(400,"All fields are required")
    }
    const user= await User.findByIdAndUpdate(
        req.user?._id,
        {
            $set:{
                fullName:fullName,
                email: email
            }
        },
        {new:true}
    ).select("-password -refreshToken")
  
   return res.status(200).json(
    new ApiResponse(200,user,"details have been updated")
   )

})

//how to update a file mtlb images ko kaise handle krna h
//  yha we will be using two middlewares ek multer ek we will construct
const UpdateUserAvatar= asyncHandler(async(req,res)=>{
   const avatarLocalPath= req.file?.path
   if(!avatarLocalPath){
    throw new ApiError(400,"Avatar image not found")
   }
   const avatarImage= await uploadOnCloudinary(avatarLocalPath)
   if(! avatarImage.url){
    throw new ApiError(400,"Error while uploading avarat image")
   }
 const user=  await User.findByIdAndUpdate(
        req.user?._id,
        {
            $set:{
           avatar: avatarImage.url
            }
        },
        {new:true}
    ).select("-password -refreshToken")
    return res.status(200)
    .json(new ApiResponse(200,
        user,"Avatar updated successfully"))

})
const UpdateUserCover= asyncHandler(async(req,res)=>{
   const coverImageLocalPath= req.file?.path
   if(!coverImageLocalPath){
    throw new ApiError(400,"Cover image not found")
   }
   const coverImage= await uploadOnCloudinary(coverImageLocalPath)
   if(! coverImage.url){
    throw new ApiError(400,"Error while uploading cover image")
   }
 const user=  await User.findByIdAndUpdate(
        req.user?._id,
        {
            $set:{
           coverImage: coverImage.url
            }
        },
        {new:true}
    ).select("-password -refreshToken")
    return res.status(200)
    .json(new ApiResponse(200,
        user,"Cover Image updated successfully"))

})



export {registerUser,loginUser,logoutUser,refreshAccessToken
    ,changeCurrentPassword,getCurrentUser,updateAccountDetails,
    UpdateUserAvatar,UpdateUserCover}