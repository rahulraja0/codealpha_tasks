const express = require("express")
const {createUserAccount,logInToAccount,updateProfile}=require("../controllers/auth.controller")
const  authMiddleware  = require("../middleware/auth.middleware");
const routes = express.Router()

routes.post("/create-account",createUserAccount)
routes.post("/login",logInToAccount)
routes.put("/updateprofile",authMiddleware,updateProfile)
module.exports = routes;