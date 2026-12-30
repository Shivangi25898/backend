import mongoose ,{Schema} from "mongoose"
const subscriptionSchema= new Schema(
    {
  susbcriber:{
    type: Schema.Types.ObjectId,
    ref:"User",
    required:true
  },
  channel:{     //one to whom subscriber is subscribing
    type: Schema.Types.ObjectId,
    ref:"User",
    required:true
  }

}, 
{timestamps:true})
const Subscribe= model.
mongoose("Subscribe",subscriptionSchema)