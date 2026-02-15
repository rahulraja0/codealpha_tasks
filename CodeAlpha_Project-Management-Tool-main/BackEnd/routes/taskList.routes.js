const express = require("express")
const  authMiddleware  = require("../middleware/auth.middleware");
const routes = express.Router()
const {createTaskList,getTaskLists,getSingleTaskList,updateTaskList,deleteTaskList} = require("../controllers/tasklist.controller")

routes.post("/boards/:boardId/tasklist",authMiddleware,createTaskList)
routes.get("/boards/:boardId/tasklist",authMiddleware,getTaskLists)
routes.get("/boards/:boardId/tasklist/:listId",authMiddleware,getSingleTaskList)
routes.put("/boards/:boardId/tasklist/:listId",authMiddleware,updateTaskList)
routes.delete("/boards/:boardId/tasklist/:listId",authMiddleware,deleteTaskList)

module.exports=routes