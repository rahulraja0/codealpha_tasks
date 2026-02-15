import React, { useState } from 'react';
import { X, UserPlus } from 'lucide-react';
import api from '../api';
import { useParams } from 'react-router-dom';
const AddMember = ({ onClose, onSubmit }) => {
  const [email, setEmail] = useState('');
  const {id} = useParams();

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (email.trim()) {
      onSubmit(email);
      try {
        const response = await api.post(`/api/projects/${id}/member`, { email });
        console.log('Member invited successfully:', response.data.message);
      } catch (error) {
        console.error('Error inviting member:', error.response ? error.response.data.message : error.message);
      }
      finally{
        setEmail('');
        if (onClose) {
          onClose();
        }
      }
    }
  };

  const handleCancel = () => {
    setEmail('');
    if (onClose) {
      onClose();
    }
  };

  return (
    <div className="fixed inset-0 bg-black bg-opacity-10 flex items-center justify-center p-4 z-50">
      <div className="bg-white rounded-2xl shadow-2xl w-full max-w-md overflow-hidden">
        <div className="flex items-center justify-between p-6 border-b border-gray-200">
          <div className="flex items-center space-x-3">
            <div className="h-10 w-10 bg-indigo-100 rounded-full flex items-center justify-center">
              <UserPlus className="h-5 w-5 text-indigo-600" />
            </div>
            <div>
              <h2 className="text-xl font-bold text-gray-800">Add Team Member</h2>
              <p className="text-gray-600 text-sm">Invite by email address</p>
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
              Email Address
            </label>
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="team.member@example.com"
              className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent transition"
              autoFocus
            />
            <div className="mt-1 text-xs text-gray-500">
              User will receive an invitation to join the project
            </div>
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
              <UserPlus className="h-4 w-4" />
              Send Invitation
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default AddMember;