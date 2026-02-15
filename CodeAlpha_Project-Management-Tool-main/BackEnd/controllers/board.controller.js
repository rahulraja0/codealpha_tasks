const mongoose = require("mongoose")
const Board = require("../models/Board")
const Project = require("../models/Project")

const createBoard = async(req, res) => {
    try {
        const userId = req.user.userId;
        const projectId = req.params.id;
        const { title, description } = req.body;

        const project = await Project.findById(projectId);
        if (!project) {
            return res.json({success: false,message: "Project not found"});
        }

        const hasAccess = project.owner.equals(userId)
        
        if (!hasAccess) {
            return res.json({success: false,message:"You don't have access to this project"}); 
        }

        if (!title || title.trim() === '') {
            return res.json({success: false,message: "Board title is required"});
        }

        const boardCount = await Board.countDocuments({ project: projectId });
        const position = boardCount;
        
        const board = new Board({
            title: title.trim(),
            description: description || '',
            project: projectId,
            position: position,
            settings: {} 
        });
        
        await board.save();

        project.boards.push(board._id);
        await project.save();

        return res.json({
            success: true,
            message: "Board created successfully",
            board: board
        });
        
    } 
    catch (e) {
        console.log(e);
        return res.json({success: false,message: "Server error" });
    }
};
const getBoardById = async (req, res) => {
  try {
    const userId = req.user.userId;
    const boardId = req.params.boardId;
    
    const board = await Board.findById(boardId)
      .populate('project', 'name owner members');
    
    if (!board) {
      return res.json({ success: false, message: "Board not found" });
    }
    
    // Check if user has access to the project
    const project = board.project;
    const hasAccess = project.owner.equals(userId) || 
                     project.members.some(member => member.equals(userId));
    
    if (!hasAccess) {
      return res.json({ success: false, message: "You don't have access to this board" });
    }
    
    return res.json({ success: true, board: board });
  } catch (e) {
    console.log(e);
    return res.json({ success: false, message: "Server error" });
  }
};

const getAllBoards = async (req,res) => {
    try{
        const userId = req.user.userId;
        const projectId = req.params.id;
        const project = await Project.findById(projectId);
        if (!project) {
            return res.json({success: false,message: "Project not found"});
        }
        const hasAccess = project.owner.equals(userId) || project.members.some(member => member.equals(userId));
        if (!hasAccess) {
            return res.json({success: false,message:"You don't have access to this project"}); 
        }
         const boards = await Board.find({ project: projectId }).sort({ position: 1 });
         return res.json({success: true,boards})
    }
    catch(e)
    {
        console.log(e);
        return res.json({success: false,message: "Server error" });
    }
}
const getSingleBoard= async (req,res) => {
    try 
    {
        const userId = req.user.userId;
        const projectId = req.params.id;
        const boardId = req.params.boardId
        const project = await Project.findById(projectId);
        if (!project) {
            return res.json({success: false,message: "Project not found"});
        }
        const hasAccess = project.owner.equals(userId) || project.members.some(member => member.equals(userId));
        if (!hasAccess) {
            return res.json({success: false,message:"You don't have access to this project"}); 
        }
        const board = await Board.findById(boardId).populate({
                                                                path: 'project',
                                                                select: 'name owner members',
                                                                populate: [
                                                                {
                                                                    path: 'owner',
                                                                    select: 'name email'
                                                                },
                                                                {
                                                                    path: 'members',
                                                                    select: 'name email'
                                                                }
                                                                ]
                                                            });
        return res.json({success: true,board})
    } 
    catch (e) {
        console.log(e);
        return res.json({success: false,message: "Server error" });
    }
}
const updateBoard= async(req,res)=>{
    try 
    {
        const userId = req.user.userId;
        const projectId = req.params.id;
        const boardId = req.params.boardId
        const {title,description,position} = req.body
        const project = await Project.findById(projectId);
        if (!project) {
            return res.json({success: false,message: "Project not found"});
        }
        const hasAccess = project.owner.equals(userId)
        if (!hasAccess) {
            return res.json({success: false,message:"You don't have access to this project"}); 
        }
        const board = await Board.findById(boardId)

        if (title !== undefined && title.trim() !== '') {
            board.title = title.trim();
        }
        if (description !== undefined) {
            board.description = description;
        }
        if (position !== undefined && !isNaN(position)) {
            board.position = Number(position);
        }
        await board.save()
        return res.json({success: true,message: "Board updated successfully",board: board});
    } 
    catch (e) 
    {
        console.log(e);
        return res.json({success: false,message: "Server error" });
    }
}

const deleteBoard = async (req, res) => {
    try {
        const userId = req.user.userId;
        const projectId = req.params.id;
        const boardId = req.params.boardId;
        
        const project = await Project.findById(projectId);
        if (!project) {
            return res.status(404).json({
                success: false,
                message: "Project not found"
            });
        }
        
        const hasAccess = project.owner.equals(userId);
        if (!hasAccess) {
            return res.status(403).json({
                success: false,
                message: "You don't have access to delete boards in this project"
            });
        }
        
        project.boards = project.boards.filter(
            boardId => boardId.toString() !== boardId
        );
        await project.save();
        await Board.findByIdAndDelete(boardId);
        
        return res.status(200).json({
            success: true,
            message: "Board and all its task lists/tasks deleted successfully"
        });
        
    } catch (e) {
        console.log(e);
        return res.status(500).json({
            success: false,
            message: "Server error"
        });
    }
};
module.exports={createBoard,getAllBoards,getSingleBoard,updateBoard,deleteBoard,getBoardById}