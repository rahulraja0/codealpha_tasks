import React from 'react'
import { Users, Calendar} from 'lucide-react';
import {Link} from 'react-router-dom';
import { date } from '../utilitis/date.js';
const ProjectCard = ({ project }) => {
  return (
    <div className="bg-white rounded-xl shadow-md hover:shadow-lg transition-shadow duration-200 border border-gray-200 overflow-hidden">
      <div className="p-6">
        <div className="flex justify-between items-start mb-4">
          <div>
            <h3 className="text-xl font-semibold text-gray-800 mb-1">{project.name}</h3>
            <p className="text-gray-600 text-sm line-clamp-2">{project.description}</p>
          </div>
        </div>

        <div className="flex items-center justify-between mt-6">
          <div className="flex items-center space-x-4">
            {/* Members */}
            <div className="flex items-center space-x-2">
              <Users className="h-4 w-4 text-gray-400" />
              <span className="text-sm text-gray-600">
                {project.members.length} members
              </span>
            </div>

            {/* Boards */}
            <div className="flex items-center space-x-2">
              <div className="h-2 w-2 rounded-full bg-indigo-500"></div>
              <span className="text-sm text-gray-600">
                {project.boards.length} boards
              </span>
            </div>
          </div>

          {/* Owner */}
          <div className="flex items-center space-x-2">
            <div className="h-8 w-8 bg-indigo-100 rounded-full flex items-center justify-center">
              <span className="text-indigo-600 text-xs font-semibold">
                {project.owner.name?.charAt(0) || 'U'}
              </span>
            </div>
            <span className="text-sm text-gray-600">Owner</span>
          </div>
        </div>
      </div>

      <div className="px-6 py-4 bg-gray-50 border-t border-gray-100 flex justify-between items-center">
        <div className="flex items-center space-x-2 text-gray-500 text-sm">
          <Calendar className="h-4 w-4" />
          <span>Created {date(project.createdAt)}</span>
        </div>
        <Link to={`/projects/${project._id}`} className="px-4 py-2 bg-indigo-600 text-white text-sm font-medium rounded-lg hover:bg-indigo-700 transition">
          Open Project
        </Link>
      </div>
    </div>
  );
};

export default ProjectCard;