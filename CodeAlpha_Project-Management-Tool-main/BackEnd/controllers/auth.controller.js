const mongoose = require("mongoose");
const bcrypt = require('bcrypt');
const User = require("../models/User");
const dotenv = require("dotenv")
const jwt = require("jsonwebtoken")

dotenv.config()

const createUserAccount = async (req,res)=>
{
    try{
        const{name,email,password}=req.body;
        const isExistingUser = await User.findOne({ email });
        if(isExistingUser)
        {
            return res.json({success:false,message:"User Already Exists"})
        }
        const hashedPassword = await bcrypt.hash(password, 10);
        const newUser = await User.create({ name, email, password:hashedPassword});
        return res.json({
            success:true,
            message:"User Created Successfully",
            user:{
                name:newUser.name,
                email:newUser.email,
                password:newUser.password,
            }
        })
    }
    catch(e)
    {
        console.log(e)
        return res.json({success:false,message:"Sorry Some Issues In Server Side"})
    }
}

const logInToAccount = async(req,res)=>{
    try{
        const {email,password}=req.body;
        const isExistingUser = await User.findOne({ email })

        if(!isExistingUser)
        {
            return res.json({success:false,message:"User Not Exists Create New Account"})
        }
        const isMatch = bcrypt.compare(password,isExistingUser.password)
        if(isMatch)
        {
            const token = jwt.sign({userId:isExistingUser._id},process.env.JWT_SECRET,{expiresIn:'7d'});
            return res.json({success:true,message:"Loged In Successfully",token:token,user:isExistingUser.name})
        }
        return res.json({success:false,message:"Crendentials UnMatch"})
    }
    catch(e)
    {
        console.log(e)
        return res.json({success:false,message:"Sorry Some Issues In Server Side"})
    }
}

const updateProfile = async (req,res)=>{
    try{
        const userId  = req.user.userId;
        const{name,email,role}=req.body;
        const user = await User.findById(userId);
        if (!user) {
        return res.status(404).json({success:false, message: "User not found" });
        }
        if (name) user.name = name;
        if (email) user.email = email;

        await user.save();
        res.json({
        success:true,
        message: "Profile updated successfully",
        user: {
            id: user._id,
            name: user.name,
            email: user.email
        }
        });
    }
    catch(e)
    {   
        console.log(e)
        return res.json({success:false,message:"Sorry Some Issues In Server Side"})
    }
}
module.exports={createUserAccount,logInToAccount,updateProfile}