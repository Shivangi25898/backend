
import dotenv from "dotenv";
import connectDB from "./db/indexx.js";

dotenv.config({path:'./env'})
console.log("Mongo URI loaded:", !!process.env.MONGODB_URI);
 

connectDB();














 /*
 import express from "express";
 const app=express();
(async()=>{
    try{
 await  mongoose.connect(`${process.env.
    MONGODB_URI}/${DB_NAME}`)
    app.on("error",(error)=>{
        console.log("ERROR:",error);
        throw error;
    })

    app.listen(process.env.PORT,()=>{
        console.log(`App is listening on port ${process.env.PORT}`);
    })
    }
    catch(error){
        console.log("ERROR:",error);
    }
})() 
    */