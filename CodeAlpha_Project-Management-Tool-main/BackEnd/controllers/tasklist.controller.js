    const mongoose = require("mongoose")
    const Board = require("../models/Board")
    const Project = require("../models/Project")
    const User = require("../models/User")
    const TaskList = require("../models/TaskList")

    const createTaskList = async (req, res) => {
        try {
            const userId = req.user.userId;
            const boardId = req.params.boardId;
            const { title, description, listType } = req.body;
            const board = await Board.findById(boardId).populate('project', 'owner members');
            if (!board) {
                return res.json({success: false,message: "Board not found"});
            } 
            const project = board.project;
            const hasAccess = project.owner.equals(userId) || project.members.some(member => member.equals(userId));
            if (!hasAccess) {
                return res.json({success: false,message: "You don't have access to create lists in this board"});
            }
            if (!title || title.trim() === '') {
                return res.json({success: false,message: "List title is required"});
            }

            const listCount = await TaskList.countDocuments({ board: boardId });
            const position = listCount;

            const taskList = new TaskList({
                title: title.trim(),
                description: description || '',
                listType: listType || 'custom',
                board: boardId,
                position: position,
                tasks: []
            });
            
            await taskList.save();

            return res.json({success: true,message: "Task list created successfully",taskList: taskList});
            
        } catch (e) {
            console.log(e);
            return res.json({success: false,message: "Server error"});
        }
    };

    const getTaskLists = async (req,res) => {
        try {
            const userId = req.user.userId;
            const boardId = req.params.boardId;
            const board = await Board.findById(boardId).populate('project', 'owner members');
            if (!board) {
                return res.json({success: false,message: "Board not found"});
            } 
            const project = board.project;
            const hasAccess = project.owner.equals(userId) || project.members.some(member => member.equals(userId));
            if (!hasAccess) {
                return res.json({success: false,message: "You don't have access the lists in this board"});
            }
            const taskLists = await TaskList.find({ board: boardId }).sort({ position: 1 });
            
            return res.status(200).json({
                success: true,
                count: taskLists.length,
                taskLists: taskLists
            });
        }
        catch (e) {
            console.log(e);
            return res.json({success: false,message: "Server error"});
        }
    }

    const getSingleTaskList = async (req,res)=>{
        try {
            const userId = req.user.userId;
            const boardId = req.params.boardId;
            const listId = req.params.listId
            const board = await Board.findById(boardId).populate('project', 'owner members');
            if (!board) {
                return res.json({success: false,message: "Board not found"});
            } 
            const project = board.project;
            const hasAccess = project.owner.equals(userId) || project.members.some(member => member.equals(userId));
            if (!hasAccess) {
                return res.json({success: false,message: "You don't have access the lists in this board"});
            }
            const taskLists = await TaskList.findById(listId)
            
            return res.status(200).json({
                success: true,
                taskLists: taskLists
            });
        }
        catch (e) {
            console.log(e);
            return res.json({success: false,message: "Server error"});
        }
    }

    const updateTaskList = async (req, res) => {
        try {
            const userId = req.user.userId;
            const boardId = req.params.boardId;
            const listId = req.params.listId;
            const { title, description, position, listType } = req.body;
            
            const board = await Board.findById(boardId).populate('project', 'owner members');
            if (!board) {
                return res.json({success: false,message: "Board not found"});
            } 
            
            const project = board.project;
            const hasAccess = project.owner.equals(userId) || project.members.some(member => member.equals(userId));
            
            if (!hasAccess) {
                return res.json({success: false,message: "You don't have access to update lists in this board"});
            }
            
            const taskList = await TaskList.findById(listId);
            if (!taskList) {
                return res.json({success: false,message: "Task list not found"});
            }
            if (title !== undefined && title.trim() !== "") {
                taskList.title = title.trim();
            }
            
            if (description !== undefined) {
                taskList.description = description.trim();
            }
            
            if (position !== undefined && !isNaN(position)) {
                taskList.position = Number(position);
            }
            
            if (listType !== undefined && listType.trim() !== "") {
                taskList.listType = listType.trim();
            }
            
            await taskList.save();
            
            return res.json({success: true,message: "Task list updated successfully",taskList: taskList});
            
        } 
        catch (e) {
            console.log(e);
            return res.json({success: false,message: "Server error"});
        }
    };

const deleteTaskList = async (req, res) => {
  try {
    const userId = req.user.userId;
    const boardId = req.params.boardId;
    const listId = req.params.listId;

    const board = await Board.findById(boardId).populate('project', 'owner members');
    if (!board) {
      return res.status(404).json({
        success: false,
        message: "Board not found"
      });
    }

    const project = board.project;

    // Only owner can delete
    if (!project.owner.equals(userId)) {
      return res.status(403).json({
        success: false,
        message: "You don't have access to delete lists in this board"
      });
    }

    // ✅ IMPORTANT: Ensure list belongs to board
    const deletedList = await TaskList.findOneAndDelete({
      _id: listId,
      board: boardId
    });

    if (!deletedList) {
      return res.status(404).json({
        success: false,
        message: "Task list not found in this board"
      });
    }

    return res.status(200).json({
      success: true,
      message: "Task list and all its tasks deleted successfully"
    });

  } catch (e) {
    console.log(e);
    return res.status(500).json({
      success: false,
      message: "Server error"
    });
  }
};

    module.exports= {createTaskList,getTaskLists,getSingleTaskList,updateTaskList,deleteTaskList}