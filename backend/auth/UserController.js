import { UserModel } from "./UserModel.js";
import jwt from "jsonwebtoken";
import bcrypt from "bcrypt";

const maxAge = 20*24*60*60*100;

const createToken = (email) => {

  return jwt.sign({"email" : email},process.env.JWT_SECRET,{expiresIn : maxAge})

}

const userSignupController = async(req,res) => {

  const {email,password,name} = req.body
  
  if(!email){
    return res.status(400).json({"message" : "Phone Number not provided"})
  }

  try{

    const userExist = await UserModel.findOne({"email" : email})

    if(userExist){

      return res.status(400).json({"message" : "User already exists,Pls Login."})

    }

    
    const hashPassword = await bcrypt.hash(password,4);
    req.body.password = hashPassword

    const User = await UserModel.create(req.body)

    if (User) {

      res.cookie("jwt",createToken(email),{
        maxAge,
        secure: false, // Set to true in production with HTTPS
        sameSite: "lax", // Changed from None for localhost
        httpOnly: true // Added for security
      })

      
      
      return res.status(201).json({"message" : "User created successfully."})

    }else{
      return res.status(400).json({"message" : "Error creating user."})
    }

}catch(e){
  return res.status(400).json({"message" : "Some backend error " + e})
}

}

const userLoginController = async(req,res) => {

  const {email,password} = req.body

  if(!email || !password){
    return res.status(400).json({"message" : "email, password are mandatory."})
  }

  const user = await UserModel.findOne({
    "email" : email
  })

  if(!user){
    return res.status(401).json({"message" : "User does not exist. Pls Signup First."})
  }

  const isPasswordCorrect = await bcrypt.compare(password,user.password)

  if(isPasswordCorrect){
    
    res.cookie("jwt",createToken(email),{
      maxAge,
      secure: true, // Set to true in production with HTTPS
      sameSite: "none", // Changed from None for localhost
      httpOnly: true // Added for security
    })

    return res.status(200).json({"message" : "Welcome", "user" : {"firstName" : user.name, "_id": user._id, }})

  }else{
    return res.status(401).json({"message" : "Password is incorrect"})
  }

}

const setTotalIncomeController = async(req,res) => {
  
  const {totalIncome} = req.body
  const userId = req.user?.id

  if(!userId){
    return res.status(401).json({"message" : "User not authenticated"})
  }

  if(!totalIncome || totalIncome < 0){
    return res.status(400).json({"message" : "Valid total income is required"})
  }

  try{

    const user = await UserModel.findByIdAndUpdate(
      userId,
      {totalIncome: totalIncome},
      {new: true, runValidators: true}
    )

    if(!user){
      return res.status(404).json({"message" : "User not found"})
    }

    return res.status(200).json({
      "message" : "Total income updated successfully",
      "user" : {
        "name" : user.name,
        "email" : user.email,
        "totalIncome" : user.totalIncome
      }
    })

  }catch(e){
    return res.status(500).json({"message" : "Error updating total income: " + e})
  }

}

const getTotalIncomeController = async(req,res) => {
  
  const userId = req.user?.id

  if(!userId){
    return res.status(401).json({"message" : "User not authenticated"})
  }

  try{

    const user = await UserModel.findById(userId).select("name email totalIncome")

    if(!user){
      return res.status(404).json({"message" : "User not found"})
    }

    return res.status(200).json({
      "message" : "Total income retrieved successfully",
      "user" : {
        "name" : user.name,
        "email" : user.email,
        "totalIncome" : user.totalIncome
      }
    })

  }catch(e){
    return res.status(500).json({"message" : "Error retrieving total income: " + e})
  }

}

export {userSignupController,userLoginController,setTotalIncomeController,getTotalIncomeController}