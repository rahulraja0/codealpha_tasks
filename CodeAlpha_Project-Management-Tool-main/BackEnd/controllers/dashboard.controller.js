const Project = require("../models/Project");
const Board = require("../models/Board");
const TaskList = require("../models/TaskList");
const Task = require("../models/Task");

const getDashboardStats = async (req, res) => {
  try {
    const userId = req.user.id;
    
    // Get user's projects
    const projects = await Project.find({
      $or: [
        { owner: userId },
        { members: userId }
      ]
    }).select('_id name description members').lean();
    
    // Get project IDs
    const projectIds = projects.map(p => p._id);
    
    // Get all boards for these projects
    const boards = await Board.find({ projectId: { $in: projectIds } })
      .select('_id projectId')
      .lean();
    
    // Get all task lists for these boards
    const boardIds = boards.map(b => b._id);
    const taskLists = await TaskList.find({ boardId: { $in: boardIds } })
      .select('_id')
      .lean();
    
    // Count total tasks
    const taskListIds = taskLists.map(tl => tl._id);
    const totalTasks = await Task.countDocuments({ 
      listId: { $in: taskListIds } 
    });
    
    // Count unique members across all projects
    const allMemberIds = projects.reduce((acc, project) => {
      if (project.members && project.members.length > 0) {
        acc.push(...project.members.map(m => m.toString()));
      }
      return acc;
    }, [userId.toString()]); // Include current user
    
    const uniqueMembers = [...new Set(allMemberIds)];
    
    res.json({
      success: true,
      stats: {
        projects: projects.length,
        members: uniqueMembers.length,
        tasks: totalTasks
      },
      recentProjects: projects.slice(0, 5).map(p => ({
        id: p._id,
        name: p.name,
        description: p.description,
        memberCount: p.members?.length || 0
      }))
    });
    
  } catch (error) {
    console.error("Dashboard stats error:", error);
    res.status(500).json({
      success: false,
      message: "Failed to fetch dashboard statistics"
    });
  }
};

module.exports =getDashboardStats