import React, { useState, useEffect } from 'react';
import { 
  ArrowLeft, 
  Edit, 
  Trash2, 
  Users, 
  Plus, 
  MoreVertical,
  X
} from 'lucide-react';
import CreateBoard from "../Components/CreateBoard";
import AddMember from '../Components/AddMember';
import { useParams, useNavigate } from 'react-router-dom';
import api from "../api.js"


const ProjectDetails = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const [project, setProject] = useState(null);
  const [editingProject, setEditingProject] = useState(false);
  const [projectName, setProjectName] = useState('');
  const [projectDescription, setProjectDescription] = useState('');
  const [showAddMember, setShowAddMember] = useState(false);
  const [showCreateBoard, setShowCreateBoard] = useState(false);
  const [boards, setBoards] = useState([]);


  const fetchBoards = async () => {
    try {
      const response = await api.get(`/api/projects/${id}/boards`);
      console.log("Fetched boards:", response.data.boards);
      setBoards(response.data.boards);
    }
    catch (e) {
      console.log(e);
    }
  }
  const fetchProjectDetails = async () => {
    try {
      const response = await api.get(`/api/projects/${id}`);
      console.log("Fetched project details:", response.data);
      
      const projectData = response.data.projects;
      
      setProject({
        ...projectData,
        owner: projectData.owner || {},
        members: projectData.members || [],
      });
      
      setProjectName(projectData.name);
      setProjectDescription(projectData.description);
    } catch (e) {
      console.log(e);
    }
  };

  useEffect(() => {
    fetchProjectDetails();
    fetchBoards();
  }, [id]);

  const handleAddMember = (email) => {
    const newMember = {
      _id: Date.now().toString(),
      name: email.split('@')[0],
      email: email
    };  
    setProject({
      ...project,
      members: [...(project.members || []), newMember]
    });
  };

  const handleRemoveMember = (memberId) => {
    setProject({
      ...project,
      members: (project.members || []).filter(member => member._id !== memberId)
    });
  };

  const handleDeleteProject = async () => {
    if (window.confirm('Are you sure you want to delete this project?')) {
      try {
        const response = await api.delete(`/api/projects/${id}`);
        alert(response.data.message);
        navigate('/');
      } catch (error) {
        console.error('Error deleting project:', error.response.data.message);
      }
    }
  };

  const handleSaveProject = async () => {
    try {
      const response = await api.put(`/api/projects/${id}`, {
        name: projectName,
        description: projectDescription
      });
      console.log(response.data);
    } catch (error) {
      console.error('Error updating project:', error);
    }
    setProject({
      ...project,
      name: projectName,
      description: projectDescription
    });
    setEditingProject(false);
  };

  const handleCreateBoard = (boardData) => {
    const newBoard = {
      _id: Date.now().toString(),
      ...boardData
    };
    setProject({
      ...project,
      boards: [...(project.boards || []), newBoard]
    });
  };

  if (!project) {
    return (
      <div className="min-h-screen bg-gray-50 p-6 flex items-center justify-center">
        <div className="text-gray-600">Loading...</div>
      </div>
    );
  }

  const owner = project.owner || {};
  const members = project.members || [];
  const totalMembers = members.length;
  const ownerInitial = owner.name ? owner.name.charAt(0) : 'U';

  return (
    <div className="min-h-screen bg-linear-to-br from-blue-50 to-indigo-50 p-6">
      <div className="max-w-7xl mx-auto">
        <div className="mb-8">
          <button 
            onClick={() => navigate('/')}
            className="flex items-center gap-2 text-gray-600 hover:text-indigo-600 transition"
          >
            <ArrowLeft className="h-5 w-5" />
            <span>Back to Projects</span>
          </button>
        </div>

        <div className="bg-white rounded-2xl shadow-lg p-8 mb-8">
          <div className="flex justify-between items-start mb-6">
            <div className="flex-1">
              {editingProject ? (
                <div className="space-y-4">
                  <input
                    type="text"
                    value={projectName}
                    onChange={(e) => setProjectName(e.target.value)}
                    className="w-full text-3xl font-bold text-gray-800 border-b pb-2 focus:outline-none focus:border-indigo-500"
                  />
                  <textarea
                    value={projectDescription}
                    onChange={(e) => setProjectDescription(e.target.value)}
                    className="w-full text-gray-600 border rounded-lg p-3 focus:outline-none focus:ring-2 focus:ring-indigo-500"
                    rows="3"
                  />
                  <div className="flex gap-2">
                    <button
                      onClick={handleSaveProject}
                      className="px-4 py-2 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700"
                    >
                      Save
                    </button>
                    <button
                      onClick={() => setEditingProject(false)}
                      className="px-4 py-2 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50"
                    >
                      Cancel
                    </button>
                  </div>
                </div>
              ) : (
                <div>
                  <h1 className="text-3xl font-bold text-gray-800 mb-3">{project.name}</h1>
                  <p className="text-gray-600">{project.description}</p>
                </div>
              )}
            </div>
            
            <div className="flex gap-2">
              <button
                onClick={() => setEditingProject(true)}
                className="p-2 rounded-lg hover:bg-gray-100 transition"
              >
                <Edit className="h-5 w-5 text-gray-600" />
              </button>
              <button
                onClick={handleDeleteProject}
                className="p-2 rounded-lg hover:bg-red-50 transition"
              >
                <Trash2 className="h-5 w-5 text-red-600" />
              </button>
            </div>
          </div>

          <div className="flex gap-4 mb-8">
            <button
              onClick={() => setShowAddMember(true)}
              className="flex items-center gap-2 px-4 py-2 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700"
            >
              <Users className="h-4 w-4" />
              Add Members
            </button>
            <div className="flex items-center gap-2 px-4 py-2 bg-gray-100 rounded-lg">
              <Users className="h-4 w-4 text-gray-600" />
              <span className="text-gray-700">{totalMembers} members</span>
            </div>
          </div>

          <div>
            <h3 className="text-lg font-semibold text-gray-800 mb-4">Project Members</h3>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              <div className="bg-gray-50 rounded-lg p-4 border border-gray-200">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <div className="h-10 w-10 bg-indigo-100 rounded-full flex items-center justify-center">
                      <span className="text-indigo-600 font-semibold">
                        {ownerInitial}
                      </span>
                    </div>
                    <div>
                      <h4 className="font-medium text-gray-800">{owner.name || 'Unknown'}</h4>
                      <p className="text-sm text-gray-600">{owner.email || 'No email'}</p>
                    </div>
                  </div>
                  <span className="text-xs font-medium text-indigo-600 bg-indigo-50 px-2 py-1 rounded">
                    Owner
                  </span>
                </div>
              </div>

              {members.map((member) => (
                <div key={member._id} className="bg-white rounded-lg p-4 border border-gray-200">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-3">
                      <div className="h-10 w-10 bg-gray-100 rounded-full flex items-center justify-center">
                        <span className="text-gray-600 font-semibold">
                          {member.name ? member.name.charAt(0) : 'U'}
                        </span>
                      </div>
                      <div>
                        <h4 className="font-medium text-gray-800">{member.name || 'Unknown'}</h4>
                        <p className="text-sm text-gray-600">{member.email || 'No email'}</p>
                      </div>
                    </div>
                    <button
                      onClick={() => handleRemoveMember(member._id)}
                      className="p-1 hover:bg-gray-100 rounded"
                    >
                      <X className="h-4 w-4 text-gray-400" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

        <div className="bg-white rounded-2xl shadow-lg p-8">
          <div className="flex justify-between items-center mb-8">
            <h2 className="text-2xl font-bold text-gray-800">Boards</h2>
            <button
              onClick={() => setShowCreateBoard(true)}
              className="flex items-center gap-2 px-6 py-3 bg-indigo-600 text-white font-semibold rounded-lg hover:bg-indigo-700"
            >
              <Plus className="h-5 w-5" />
              Create Board
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
            {boards.length > 0 ? (
              boards.map((board) => (
                <div key={board._id} className="bg-gray-50 rounded-xl p-6 border border-gray-200 hover:border-indigo-300 transition" onClick={() => navigate(`/boards/${id}/${board._id}`)} >
                  <h3 className="text-lg font-semibold text-gray-800 mb-2">{board.title || 'Unnamed Board'}</h3>
                  <p className="text-gray-600 text-sm mb-4">{board.description || 'No description'}</p>
                  <div className="flex justify-between items-center">
                    <span className="text-xs text-gray-500">0 tasks</span>
                    <button className="p-1 hover:bg-gray-200 rounded">
                      <MoreVertical className="h-4 w-4 text-gray-500" />
                    </button>
                  </div>
                </div>
              ))
            ) : (
              <div className="col-span-full text-center py-12">
                <p className="text-gray-500">No boards created yet</p>
              </div>
            )}
          </div>
        </div>

        {showAddMember && (
          <AddMember
            onClose={() => setShowAddMember(false)}
            onSubmit={handleAddMember}
          />
        )}

        {showCreateBoard && (
          <CreateBoard
            onClose={() => setShowCreateBoard(false)}
            onSubmit={handleCreateBoard}
          />
        )}
      </div>
    </div>
  );
};

export default ProjectDetails;