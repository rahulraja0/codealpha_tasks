const express = require("express")
const routes = express.Router()
const  authMiddleware  = require("../middleware/auth.middleware");
const {createNewProject,getAllProjects,getSingleProject,updateProjectDetails,deleteProject,addMembers} = require("../controllers/project.controller")

routes.post("/",authMiddleware,createNewProject)
routes.post("/:id/member",authMiddleware,addMembers)
routes.get("/",authMiddleware,getAllProjects)
routes.get("/:id",authMiddleware,getSingleProject)
routes.put("/:id",authMiddleware,updateProjectDetails)
routes.delete("/:id",authMiddleware,deleteProject)
module.exports=routes;