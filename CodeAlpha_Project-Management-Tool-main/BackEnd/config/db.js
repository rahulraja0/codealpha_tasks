const mongoose = require("mongoose")
const dotenv = require("dotenv")
dotenv.config()


const dbConnection = async () =>{
    try{
        await mongoose.connect(process.env.MONGO_URL)
        console.log("MongoDB connected successfully")
    }
    catch(e){
        console.error(e)
    }
}

module.exports=dbConnection;