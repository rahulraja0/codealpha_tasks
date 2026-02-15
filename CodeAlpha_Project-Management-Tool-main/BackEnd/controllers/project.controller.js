const mongoose = require("mongoose")
const Project = require("../models/Project")
const User = require("../models/User");

// create a new project
const createNewProject = async (req,res)=>{
    try{
        const userId = req.user.userId;
        const {name,description,color,visibility}=req.body
        if (!name || name.trim() === '') {
            return res.status(400).json({ success: false,error: 'Project name is required' });
        }
        const newProject = await Project.create({name,description,color,visibility,owner:userId})
        res.status(201).json({ success: true,newProject ,  message : "Project Created SucessFully"});
    }
    catch(e)
    {
        console.log(e)
        return res.json({success: false,message:"Sorry Some Issues In Server Side"})
    }
}

// get all product of the particular user
const getAllProjects = async (req,res)=>{
    try
    {
        const userId = req.user.userId;
        const projects = await Project.find({
            $or:[
                { owner: userId },
                { members: { $in: [userId] } } 
            ]
        }).populate('owner', 'name email').populate('members', 'name email').sort({ createdAt: -1 });
        return res.status(200).json({
                success: true,
                count: projects.length,
                projects: projects
                });
    }
    catch(e)
    {
        console.log(e)
        return res.json({success: false,message:"Sorry Some Issues In Server Side"})
    }
}


// Get Single Project
const getSingleProject = async(req,res)=>{
    try 
    {
        const projectId = req.params.id;
        const userId = req.user.userId;
        const projects = await Project.findById(projectId)
        const hasRights = projects.owner.equals(userId) ||projects.members.some(member=>member.equals(userId)) 
        if(!hasRights)
        {
            return res.json({success: false,message:"Sorry You Does Not Have The Rights To Access"})
        }
        await projects.populate('owner', 'name email');
        await projects.populate('members', 'name email');
        return res.json({success: true,projects})
    } 
    catch (e) 
    {
        console.log(e)
        return res.json({success: false,message:"Sorry Some Issues In Server Side"})
    }
}

// Update Project Details 

const updateProjectDetails = async (req, res) => {
    try {
        const userId = req.user.userId;
        const projectId = req.params.id;
        const { name, description, settings } = req.body;
        const project = await Project.findById(projectId);
        if (!project) {
            return res.json({ success: false,message: "Project not found" });
        }
        const hasRight = project.owner.equals(userId);
        if (!hasRight) {
            return res.json({success: false,message: "Only project owner can edit details" });
        }

        if (name !== undefined) project.name = name;
        if (description !== undefined) project.description = description;

        await project.save();

        await project.populate('owner', 'name email');
        await project.populate('members', 'name email');
        
        return res.status(200).json({
            success: true,
            message: "Project updated successfully",
            project: project
        });
        
    } 
    catch (e) {
        console.log(e);
        return res.json({success: false,message: "Server error"});
    }
};

// Delete Project 
const deleteProject = async (req, res) => {
    try {
        const userId = req.user.userId;
        const projectId = req.params.id;
        
        const project = await Project.findById(projectId);
        if (!project) {
            return res.status(404).json({
                success: false,
                message: "Project not found"
            });
        }
        
        const hasRight = project.owner.equals(userId);
        if (!hasRight) {
            return res.status(403).json({
                success: false,
                message: "Only project owner can delete project"
            });
        }
        await Project.findByIdAndDelete(projectId);
        
        return res.status(200).json({
            success: true,
            message: "Project and all related data deleted successfully"
        });
        
    } catch (e) {
        console.log(e);
        return res.status(500).json({
            success: false,
            message: "Server error"
        });
    }
};

// Add Members By Owner
const addMembers = async(req,res)=>{
    try 
    {
        const userId = req.user.userId;
        const projectId = req.params.id;
        const {email} = req.body
        const project = await Project.findById(projectId);
         if (!project) {
            return res.json({ success: false,message: "Project not found" });
        }
        const hasRight = project.owner.equals(userId);
        if (!hasRight) {
            return res.json({success: false,message: "Only project owner can Only Add Member" });
        }
        const isExisitingUser = await User.findOne({ email });
        if(!isExisitingUser)
        {
            return res.json({success: false,message: "User Is Not In Ask To Create Account" });
        }
        const isAlreadyMember = project.members.some(member => 
        member.toString() === isExisitingUser._id.toString()
        )
        if(isAlreadyMember)
        {
            return res.json({success: false,message: "User Is Already In Project" });
        }
        project.members.push(isExisitingUser._id)
        await project.save();
        return res.json({success:true,message:"User Added SucessFully"})
    } 
    catch (e) 
    {
        console.log(e);
        return res.json({success: false,message: "Server error"});
    }
}
module.exports={createNewProject,getAllProjects,getSingleProject,updateProjectDetails,deleteProject,addMembers};