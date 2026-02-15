const express = require("express")
const  authMiddleware  = require("../middleware/auth.middleware");
const {createTask,addComment,deleteTask,updateTask,getAllTasks, getTaskById} = require("../controllers/task.controller")
const routes = express.Router()

routes.post("/list/:listId/tasks",authMiddleware,createTask)
routes.get("/list/:listId/tasks", authMiddleware, getAllTasks);
routes.get("/list/:taskId", authMiddleware, getTaskById);
routes.put("/list/:taskId", authMiddleware, updateTask);
routes.delete("/list/:taskId", authMiddleware, deleteTask);
routes.post("/list/:taskId/comments", authMiddleware, addComment);

module.exports=routes