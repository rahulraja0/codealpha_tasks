const mongoose= require("mongoose")
const Board = require("../models/Board")
const Project = require("../models/Project")
const User = require("../models/User")
const TaskList = require("../models/TaskList")
const Task = require("../models/Task")

const createTask = async (req, res) => {
    try {
        const userId = req.user.userId;
        const listId = req.params.listId;
        const { title, description, dueDate, assignedTo, labels } = req.body;

        const taskList = await TaskList.findById(listId)
            .populate({
                path: 'board',
                populate: {
                    path: 'project',
                    select: 'owner members'
                }
            });
        
        if (!taskList) {
            return res.json({success: false,message: "Task list not found"});
        }
        const board = taskList.board;
        const project = board.project;
        const hasAccess = project.owner.equals(userId)
        
        if (!hasAccess) {
            return res.json({success: false,message: "You don't have access to create tasks in this list"});
        }

        if (!title || title.trim() === '') {
            return res.json({success: false,message: "Task title is required"})
        }

        const taskCount = await Task.countDocuments({ list: listId });
        const position = taskCount;

        const task = new Task({
            title: title.trim(),
            description: description || '',
            list: listId,
            createdBy: userId,
            position: position,
            dueDate: dueDate || null,
            assignedTo: assignedTo || [],
            labels: labels || [],
            comments: []
        });
        
        await task.save();
        taskList.tasks.push(task._id);
        await taskList.save();
        return res.json({success: true,message: "Task created successfully",task: task});
        
    } 
    catch (e) {
        console.log(e);
        return res.status(500).json({success: false,message: "Server error"});
    }
};
const getAllTasks = async (req, res) => {
    try {
        const userId = req.user.userId;
        const listId = req.params.listId;
        
        // Find list with board -> project populated
        const taskList = await TaskList.findById(listId)
            .populate({
                path: 'board',
                populate: {
                    path: 'project',
                    select: 'owner members'
                }
            });
        
        if (!taskList) {
            return res.status(404).json({
                success: false,
                message: "Task list not found"
            });
        }
        
        // Check access through board -> project
        const board = taskList.board;
        const project = board.project;
        const hasAccess = project.owner.equals(userId) || 
                         project.members.some(member => member.equals(userId));
        
        if (!hasAccess) {
            return res.status(403).json({
                success: false,
                message: "You don't have access to view tasks in this list"
            });
        }
        
        // Get all tasks in this list with populated data
        const tasks = await Task.find({ list: listId })
            .populate('createdBy', 'name email')
            .populate('assignedTo', 'name email')
            .sort({ position: 1 }); // Sort by position for drag-and-drop
        
        return res.status(200).json({
            success: true,
            count: tasks.length,
            tasks: tasks
        });
        
    } catch (error) {
        console.log(error);
        return res.status(500).json({
            success: false,
            message: "Server error"
        });
    }
};
const getTaskById = async (req, res) => {
    try {
        const userId = req.user.userId;
        const taskId = req.params.taskId;
        
        // Find task with all populated data
        const task = await Task.findById(taskId)
            .populate('createdBy', 'name email')
            .populate('assignedTo', 'name email')
            .populate({
                path: 'list',
                populate: {
                    path: 'board',
                    populate: {
                        path: 'project',
                        select: 'owner members'
                    }
                }
            });
        
        if (!task) {
            return res.status(404).json({
                success: false,
                message: "Task not found"
            });
        }
        
        // Check access through list -> board -> project
        const list = task.list;
        const board = list.board;
        const project = board.project;
        const hasAccess = project.owner.equals(userId) || 
                         project.members.some(member => member.equals(userId));
        
        if (!hasAccess) {
            return res.status(403).json({
                success: false,
                message: "You don't have access to view this task"
            });
        }
        
        return res.status(200).json({
            success: true,
            task: task
        });
        
    } catch (error) {
        console.log(error);
        return res.status(500).json({
            success: false,
            message: "Server error"
        });
    }
};
const updateTask = async (req, res) => {
    try {
        const userId = req.user.userId;
        const taskId = req.params.taskId;
        const { 
            title, 
            description, 
            status, 
            position, 
            dueDate, 
            assignedTo, 
            labels 
        } = req.body;
        
        // Find task with list -> board -> project
        const task = await Task.findById(taskId)
            .populate({
                path: 'list',
                populate: {
                    path: 'board',
                    populate: {
                        path: 'project',
                        select: 'owner members'
                    }
                }
            });
        
        if (!task) {
            return res.status(404).json({
                success: false,
                message: "Task not found"
            });
        }
        
        // Check access
        const list = task.list;
        const board = list.board;
        const project = board.project;
        const hasAccess = project.owner.equals(userId) || 
                         project.members.some(member => member.equals(userId));
        
        if (!hasAccess) {
            return res.status(403).json({
                success: false,
                message: "You don't have access to update this task"
            });
        }
        
        // Update allowed fields
        if (title !== undefined && title.trim() !== "") {
            task.title = title.trim();
        }
        
        if (description !== undefined) {
            task.description = description;
        }
        
        if (status !== undefined) {
            task.status = status;
        }
        
        if (position !== undefined && !isNaN(position)) {
            task.position = Number(position);
        }
        
        if (dueDate !== undefined) {
            task.dueDate = dueDate;
        }
        
        if (assignedTo !== undefined) {
            task.assignedTo = assignedTo; // Array of user IDs
        }
        
        if (labels !== undefined) {
            task.labels = labels; // Array of label objects
        }
        
        await task.save();
        
        // Populate before returning
        await task.populate('createdBy', 'name email');
        await task.populate('assignedTo', 'name email');
        
        return res.status(200).json({
            success: true,
            message: "Task updated successfully",
            task: task
        });
        
    } catch (error) {
        console.log(error);
        return res.status(500).json({
            success: false,
            message: "Server error"
        });
    }
};
const deleteTask = async (req, res) => {
    try {
        const userId = req.user.userId;
        const taskId = req.params.taskId;
        
        // Find task with list -> board -> project
        const task = await Task.findById(taskId)
            .populate({
                path: 'list',
                populate: {
                    path: 'board',
                    populate: {
                        path: 'project',
                        select: 'owner members'
                    }
                }
            });
        
        if (!task) {
            return res.status(404).json({
                success: false,
                message: "Task not found"
            });
        }
        
        // Check access
        const list = task.list;
        const board = list.board;
        const project = board.project;
        const hasAccess = project.owner.equals(userId) || 
                         project.members.some(member => member.equals(userId));
        
        if (!hasAccess) {
            return res.status(403).json({
                success: false,
                message: "You don't have access to delete this task"
            });
        }
        
        // Remove task from list's tasks array
        const taskList = await TaskList.findById(list._id);
        if (taskList) {
            taskList.tasks = taskList.tasks.filter(
                taskId => taskId.toString() !== task._id.toString()
            );
            await taskList.save();
        }
        
        // Delete the task
        await Task.findByIdAndDelete(taskId);
        
        return res.status(200).json({
            success: true,
            message: "Task deleted successfully"
        });
        
    } catch (error) {
        console.log(error);
        return res.status(500).json({
            success: false,
            message: "Server error"
        });
    }
};
const addComment = async (req, res) => {
    try {
        const userId = req.user.userId;
        const taskId = req.params.taskId;
        const { text } = req.body;
        
        if (!text || text.trim() === "") {
            return res.status(400).json({
                success: false,
                message: "Comment text is required"
            });
        }
        
        // Find task with list -> board -> project
        const task = await Task.findById(taskId)
            .populate({
                path: 'list',
                populate: {
                    path: 'board',
                    populate: {
                        path: 'project',
                        select: 'owner members'
                    }
                }
            });
        
        if (!task) {
            return res.status(404).json({
                success: false,
                message: "Task not found"
            });
        }
        
        // Check access
        const list = task.list;
        const board = list.board;
        const project = board.project;
        const hasAccess = project.owner.equals(userId) || 
                         project.members.some(member => member.equals(userId));
        
        if (!hasAccess) {
            return res.status(403).json({
                success: false,
                message: "You don't have access to comment on this task"
            });
        }
        
        // Add comment
        task.comments.push({
            user: userId,
            text: text.trim(),
            createdAt: new Date()
        });
        
        await task.save();
        
        // Populate comment user details
        const updatedTask = await Task.findById(taskId)
            .populate('comments.user', 'name email');
        
        return res.status(201).json({
            success: true,
            message: "Comment added successfully",
            task: updatedTask
        });
        
    } catch (error) {
        console.log(error);
        return res.status(500).json({
            success: false,
            message: "Server error"
        });
    }
};

module.exports={createTask,addComment,deleteTask,updateTask,getAllTasks, getTaskById}