
import dotenv from "dotenv";
import connectDB from "./db/indexx.js";
import {app} from "./app.js"

dotenv.config({path:'./.env'})
import dns from "node:dns";

dns.setServers(["8.8.8.8", "8.8.4.4"]);

 

connectDB()
.then(()=>{
 app.on("error",(error)=>{
        console.log("ERROR:",error);
         throw error;
     })

    app.listen(process.env.PORT ||8000,()=>{
        console.log(`Server is running at port :${process.env.PORT}`);
    })
})
.catch((err)=>{
console.log("Mongodb connection has failed!!!",err);
})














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