const express = require("express")
const {createBoard,getAllBoards,getSingleBoard,updateBoard,deleteBoard,getBoardById} = require("../controllers/board.controller")
const  authMiddleware  = require("../middleware/auth.middleware");
const routes = express.Router()

routes.post("/:id/boards",authMiddleware,createBoard)
routes.get("/:id/boards",authMiddleware,getAllBoards)
routes.get("/:id/boards/:boardId",authMiddleware,getSingleBoard)
routes.put("/:id/boards/:boardId",authMiddleware,updateBoard)
routes.delete("/:id/boards/:boardId",authMiddleware,deleteBoard)
routes.get("/boards/:boardId", authMiddleware, getBoardById);

module.exports=routes