import React, { useState } from 'react';
import { Plus  } from 'lucide-react';
import ProjectCard from '../Components/ProjectCard.jsx';
import NewProject from '../Components/NewProject.jsx';
import api from "../api.js"
import { useEffect } from 'react';

const Home = () => {
  const [showNewProjectModal, setShowNewProjectModal] = useState(false);
  const [projects, setProjects] = useState([])

  const fetchProjects = async () => {
    try {
      const response = await api.get('/api/projects/');
      console.log("Fetched projects:", response.data.projects);
      setProjects(response.data.projects);
    }
    catch (error) {
      console.error("Error fetching projects:", error);
    }
  }

  useEffect(()=>{
    fetchProjects();
  },[])

  const handleCreateProject = async (projectData) => {
    const newProject = {
      _id: Date.now().toString(),
      ...projectData,
      owner: { _id: 'currentUser', name: 'John Doe' },
      members: [],
      boards: [],
      createdAt: new Date().toISOString().split('T')[0]
    };
    
    setProjects([...projects, newProject]);
    console.log('Creating project:', projectData);
  };

  return (
    <div className="min-h-screen bg-linear-to-br from-blue-50 to-indigo-50 p-6">
      <div className="max-w-7xl mx-auto">
        <div className="flex justify-between items-center mb-8">
          <div>
            <h1 className="text-3xl font-bold text-gray-800">Projects</h1>
            <p className="text-gray-600 mt-2">Manage and track all your projects</p>
          </div>
          <button 
            onClick={() => setShowNewProjectModal(true)}
            className="flex items-center gap-2 px-6 py-3 bg-indigo-600 text-white font-semibold rounded-lg hover:bg-indigo-700 transition duration-200"
          >
            <Plus className="h-5 w-5" />
            New Project
          </button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {projects.map((project) => (
            <ProjectCard key={project._id} project={project} />
          ))}
        </div>
        
        {showNewProjectModal && (
          <NewProject
            onClose={() => setShowNewProjectModal(false)}
            onSubmit={handleCreateProject}
          />
        )}
      </div>
    </div>
  );
};

export default Home;