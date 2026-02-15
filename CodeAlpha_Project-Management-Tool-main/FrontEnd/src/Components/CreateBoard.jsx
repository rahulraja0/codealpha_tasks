import React, { useState } from 'react';
import { X, FolderPlus } from 'lucide-react';
import api from '../api';
import { useParams } from 'react-router-dom';

const CreateBoard = ({ onClose, onSubmit }) => {
  const [formData, setFormData] = useState({
    title: '',
    description: ''
  });
  const {id} = useParams();
  
  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData({
      ...formData,
      [name]: value
    });
  };

const handleSubmit = async (e) => {
  e.preventDefault();

  try {
    const response = await api.post(
      `/api/projects/${id}/boards`,
      formData
    );

    alert(response.data.message || 'Board created successfully');

    if (onSubmit) {
      onSubmit(response.data);
    }

    if (onClose) {
      onClose();
    }
  } catch (error) {
    const message =
      error.response?.data?.message ||
      error.response?.data?.error ||
      'Failed to create board';
    alert(message);
    console.error('Error creating board:', error);
  }
};


  const handleCancel = () => {
    setFormData({ name: '', description: '' });
    if (onClose) {
      onClose();
    }
  };

  return (
    <div className="fixed inset-0 bg-black bg-opacity-10 flex items-center justify-center p-4 z-50">
      <div className="bg-white rounded-2xl shadow-2xl w-full max-w-lg overflow-hidden">
        <div className="flex items-center justify-between p-6 border-b border-gray-200">
          <div className="flex items-center space-x-3">
            <div className="h-10 w-10 bg-indigo-100 rounded-full flex items-center justify-center">
              <FolderPlus className="h-5 w-5 text-indigo-600" />
            </div>
            <div>
              <h2 className="text-xl font-bold text-gray-800">Create New Board</h2>
              <p className="text-gray-600 text-sm">Add a board to organize tasks</p>
            </div>
          </div>
          <button
            onClick={handleCancel}
            className="p-2 rounded-lg hover:bg-gray-100 transition"
          >
            <X className="h-5 w-5 text-gray-500" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-6">
          <div className="mb-6">
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Board Name
            </label>
            <input
              type="text"
              name="title"
              value={formData.title}
              onChange={handleChange}
              placeholder="e.g., Backlog, In Progress, Completed"
              className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent transition"
              autoFocus
            />
          </div>

          <div className="mb-6">
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Description
            </label>
            <textarea
              name="description"
              value={formData.description}
              onChange={handleChange}
              placeholder="Describe what this board is for..."
              rows="3"
              className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent transition resize-none"
            />
          </div>

          <div className="flex justify-end space-x-3 pt-4 border-t border-gray-200">
            <button
              type="button"
              onClick={handleCancel}
              className="px-6 py-2.5 border border-gray-300 text-gray-700 font-medium rounded-lg hover:bg-gray-50 transition"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="flex items-center gap-2 px-6 py-2.5 font-medium rounded-lg transition bg-indigo-600 hover:bg-indigo-700 text-white"
            >
              <FolderPlus className="h-4 w-4" />
              Create Board
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default CreateBoard;