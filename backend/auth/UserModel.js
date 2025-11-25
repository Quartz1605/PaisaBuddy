import mongoose from "mongoose";

const Schema = mongoose.Schema;
const ObjectId = mongoose.SchemaTypes.ObjectId

const UserSchema = new Schema({

  email : {
    type : String,
    required : [true,"Phone number is required."],
    unique : true
  },

  password : {
    type : String,
    required : [true, "Password is required"]
  },

  name : {
    type : String,
    required : [true,"Name is required"]
  },

  totalIncome : {
    type : Number,
    default : 0,
    min : [0, "Total income cannot be negative"]
  }

  
})

const UserModel = mongoose.model("UserModel", UserSchema)

export {UserModel}