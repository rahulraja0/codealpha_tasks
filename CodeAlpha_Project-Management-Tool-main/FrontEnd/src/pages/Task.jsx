import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { 
  Plus, X, Edit, Trash2, MessageSquare, Clock, 
  User, Tag, Paperclip, CheckCircle, Circle, 
  AlertCircle, ArrowUpRight, Calendar,
  MoreVertical, ChevronLeft
} from 'lucide-react';
import api from '../api';

const Task = () => {
  const  listId  = useParams();
  const navigate = useNavigate();
  const [tasks, setTasks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [successMessage, setSuccessMessage  ] = useState(null);
  
  // Task creation state
  const [showTaskForm, setShowTaskForm] = useState(false);
  const [newTaskTitle, setNewTaskTitle] = useState('');
  const [newTaskDescription, setNewTaskDescription] = useState('');
  const [newTaskStatus, setNewTaskStatus] = useState('todo');
  const [newTaskDueDate, setNewTaskDueDate] = useState('');
  const [newTaskLabels, setNewTaskLabels] = useState([]);
  const [newLabelText, setNewLabelText] = useState('');
  const [newLabelColor, setNewLabelColor] = useState('#3B82F6');
  
  const [selectedTask, setSelectedTask] = useState(null);
  const [showTaskDetail, setShowTaskDetail] = useState(false);
  const [editingTask, setEditingTask] = useState(false);
  
  const [newComment, setNewComment] = useState('');
  
  const [teamMembers, setTeamMembers] = useState([]);
  const [selectedAssignees, setSelectedAssignees] = useState([]);

  const statusOptions = [
    { value: 'todo', label: 'To Do', color: 'bg-gray-100 text-gray-800', icon: Circle },
    { value: 'in-progress', label: 'In Progress', color: 'bg-blue-100 text-blue-800', icon: ArrowUpRight },
    { value: 'review', label: 'Review', color: 'bg-purple-100 text-purple-800', icon: AlertCircle },
    { value: 'completed', label: 'Completed', color: 'bg-green-100 text-green-800', icon: CheckCircle },
    { value: 'blocked', label: 'Blocked', color: 'bg-red-100 text-red-800', icon: X }
  ];

  const labelColors = [
    { name: 'Blue', value: '#3B82F6' },
    { name: 'Red', value: '#EF4444' },
    { name: 'Green', value: '#10B981' },
    { name: 'Yellow', value: '#F59E0B' },
    { name: 'Purple', value: '#8B5CF6' },
    { name: 'Pink', value: '#EC4899' },
    { name: 'Indigo', value: '#6366F1' },
    { name: 'Gray', value: '#6B7280' }
  ];

  useEffect(() => {
    fetchTasks();
    fetchTeamMembers();
  }, [listId]);

  const fetchTasks = async () => {
    try {
      setLoading(true);
      setError(null);
      
      const response = await api.get(`/api/task/list/${listId}/tasks`);
      console.log("Tasks response:", response);
      console.log("Tasks data:", listId);
      
      if (response.data && response.data.success) {
        setTasks(response.data.tasks || []);
      } else {
        setTasks([]);
      }
      
    } catch (error) {
      console.error("Error fetching tasks:", error);
      setError('Failed to load tasks');
      setTasks([]);
    } finally {
      setLoading(false);
    }
  };

  const fetchTeamMembers = async () => {
    try {
      // Fetch team members from the project
      const response = await api.get('/api/users/team');
      if (response.data) {
        setTeamMembers(response.data);
      }
    } catch (error) {
      console.error("Error fetching team members:", error);
    }
  };

  const handleCreateTask = async () => {
    if (!newTaskTitle.trim()) {
      setError('Task title is required');
      setTimeout(() => setError(null), 3000);
      return;
    }

    try {
      setError(null);
      
      const taskData = {
        title: newTaskTitle.trim(),
        description: newTaskDescription.trim(),
        status: newTaskStatus,
        dueDate: newTaskDueDate || null,
        assignedTo: selectedAssignees,
        labels: newTaskLabels
      };

      const response = await api.post(`/api/task/list/${listId}/tasks`, taskData);
      console.log("Create task response:", response);

      if (response.data && response.data.success) {
        // Add the new task to the list
        setTasks(prev => [response.data.task, ...prev]);
        
        // Reset form
        setNewTaskTitle('');
        setNewTaskDescription('');
        setNewTaskStatus('todo');
        setNewTaskDueDate('');
        setNewTaskLabels([]);
        setSelectedAssignees([]);
        setShowTaskForm(false);
        
        setSuccessMessage('Task created successfully!');
        setTimeout(() => setSuccessMessage(null), 3000);
      } else {
        throw new Error(response.data?.message || 'Failed to create task');
      }
      
    } catch (error) {
      console.error("Error creating task:", error);
      setError(error.response?.data?.message || 'Failed to create task');
      setTimeout(() => setError(null), 3000);
    }
  };

  const handleDeleteTask = async (taskId) => {
    if (!window.confirm('Are you sure you want to delete this task?')) return;

    try {
      const response = await api.delete(`/api/task/list/${taskId}`);
      
      if (response.data && response.data.success) {
        setTasks(tasks.filter(task => task._id !== taskId));
        
        if (selectedTask && selectedTask._id === taskId) {
          setSelectedTask(null);
          setShowTaskDetail(false);
        }
        
        setSuccessMessage('Task deleted successfully!');
        setTimeout(() => setSuccessMessage(null), 3000);
      }
      
    } catch (error) {
      console.error("Error deleting task:", error);
      setError('Failed to delete task');
      setTimeout(() => setError(null), 3000);
    }
  };

  const handleUpdateTask = async (taskId, updates) => {
    try {
      const response = await api.put(`/api/task/list/${taskId}`, updates);
      
      if (response.data && response.data.success) {
        // Update task in list
        setTasks(tasks.map(task => 
          task._id === taskId ? { ...task, ...updates } : task
        ));
        
        // Update selected task if it's the same one
        if (selectedTask && selectedTask._id === taskId) {
          setSelectedTask({ ...selectedTask, ...updates });
        }
        
        setSuccessMessage('Task updated successfully!');
        setTimeout(() => setSuccessMessage(null), 3000);
        return response.data.task;
      }
      
    } catch (error) {
      console.error("Error updating task:", error);
      setError('Failed to update task');
      setTimeout(() => setError(null), 3000);
      throw error;
    }
  };

  const handleAddComment = async (taskId) => {
    if (!newComment.trim()) return;

    try {
      const response = await api.post(`/api/task/list/${taskId}/comments`, {
        text: newComment.trim()
      });

      if (response.data && response.data.success) {
        const updatedTask = response.data.task;
        
        // Update tasks list
        setTasks(tasks.map(task => 
          task._id === taskId ? updatedTask : task
        ));
        
        // Update selected task
        if (selectedTask && selectedTask._id === taskId) {
          setSelectedTask(updatedTask);
        }
        
        setNewComment('');
        setSuccessMessage('Comment added successfully!');
        setTimeout(() => setSuccessMessage(null), 3000);
      }
      
    } catch (error) {
      console.error("Error adding comment:", error);
      setError('Failed to add comment');
      setTimeout(() => setError(null), 3000);
    }
  };

  const handleAddLabel = () => {
    if (!newLabelText.trim()) return;

    const newLabel = {
      text: newLabelText.trim(),
      color: newLabelColor
    };

    setNewTaskLabels([...newTaskLabels, newLabel]);
    setNewLabelText('');
  };

  const handleRemoveLabel = (index) => {
    setNewTaskLabels(newTaskLabels.filter((_, i) => i !== index));
  };

  const formatDate = (dateString) => {
    if (!dateString) return 'No due date';
    const date = new Date(dateString);
    return date.toLocaleDateString('en-US', {
      weekday: 'short',
      month: 'short',
      day: 'numeric'
    });
  };

  const getStatusIcon = (status) => {
    const option = statusOptions.find(opt => opt.value === status);
    return option ? React.createElement(option.icon, { className: "h-4 w-4" }) : <Circle className="h-4 w-4" />;
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-linear-to-br from-gray-50 to-blue-50 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto"></div>
          <p className="mt-4 text-gray-600">Loading tasks...</p>
        </div>
      </div>
    );
  }

  // Task Detail Modal
  if (showTaskDetail && selectedTask) {
    return (
      <div className="min-h-screen bg-gray-50 p-4 md:p-6">
        <div className="max-w-4xl mx-auto">
          {/* Back Button */}
          <div className="mb-6">
            <button
              onClick={() => {
                setShowTaskDetail(false);
                setSelectedTask(null);
                setEditingTask(false);
              }}
              className="flex items-center gap-2 text-gray-600 hover:text-blue-600 transition px-3 py-2 rounded-lg hover:bg-white"
            >
              <ChevronLeft className="h-5 w-5" />
              <span className="font-medium">Back to Tasks</span>
            </button>
          </div>

          {/* Task Detail Card */}
          <div className="bg-white rounded-xl shadow-lg overflow-hidden">
            {/* Task Header */}
            <div className="p-6 border-b border-gray-200">
              <div className="flex justify-between items-start mb-4">
                {editingTask ? (
                  <div className="flex-1">
                    <input
                      type="text"
                      value={selectedTask.title}
                      onChange={(e) => setSelectedTask({...selectedTask, title: e.target.value})}
                      className="w-full text-2xl font-bold text-gray-800 border-b pb-2 focus:outline-none focus:border-blue-500"
                    />
                    <textarea
                      value={selectedTask.description}
                      onChange={(e) => setSelectedTask({...selectedTask, description: e.target.value})}
                      className="w-full mt-4 text-gray-600 border rounded-lg p-3 focus:outline-none focus:ring-2 focus:ring-blue-500"
                      rows="3"
                      placeholder="Task description"
                    />
                  </div>
                ) : (
                  <div className="flex-1">
                    <h1 className="text-2xl font-bold text-gray-800 mb-2">{selectedTask.title}</h1>
                    <p className="text-gray-600">{selectedTask.description || 'No description'}</p>
                  </div>
                )}
                
                <div className="flex gap-2 ml-4">
                  <button
                    onClick={() => setEditingTask(!editingTask)}
                    className="p-2 rounded-lg hover:bg-gray-100 transition"
                  >
                    <Edit className="h-5 w-5 text-gray-600" />
                  </button>
                  <button
                    onClick={() => handleDeleteTask(selectedTask._id)}
                    className="p-2 rounded-lg hover:bg-red-50 transition"
                  >
                    <Trash2 className="h-5 w-5 text-red-600" />
                  </button>
                </div>
              </div>

              {/* Task Metadata */}
              <div className="flex flex-wrap gap-4">
                <div className="flex items-center gap-2">
                  {getStatusIcon(selectedTask.status)}
                  <span className="text-sm font-medium text-gray-700">
                    {statusOptions.find(s => s.value === selectedTask.status)?.label}
                  </span>
                </div>
                
                {selectedTask.dueDate && (
                  <div className="flex items-center gap-2">
                    <Calendar className="h-4 w-4 text-gray-500" />
                    <span className="text-sm text-gray-600">
                      Due {formatDate(selectedTask.dueDate)}
                    </span>
                  </div>
                )}
                
                <div className="flex items-center gap-2">
                  <User className="h-4 w-4 text-gray-500" />
                  <span className="text-sm text-gray-600">
                    {selectedTask.assignedTo?.length || 0} assigned
                  </span>
                </div>
              </div>
            </div>

            {/* Task Body */}
            <div className="p-6">
              {/* Labels */}
              {selectedTask.labels && selectedTask.labels.length > 0 && (
                <div className="mb-6">
                  <h3 className="text-sm font-medium text-gray-700 mb-2">Labels</h3>
                  <div className="flex flex-wrap gap-2">
                    {selectedTask.labels.map((label, index) => (
                      <span
                        key={index}
                        className="inline-flex items-center px-3 py-1 rounded-full text-xs font-medium"
                        style={{ backgroundColor: `${label.color}20`, color: label.color }}
                      >
                        {label.text}
                      </span>
                    ))}
                  </div>
                </div>
              )}

              {/* Assigned Users */}
              {selectedTask.assignedTo && selectedTask.assignedTo.length > 0 && (
                <div className="mb-6">
                  <h3 className="text-sm font-medium text-gray-700 mb-2">Assigned To</h3>
                  <div className="flex flex-wrap gap-2">
                    {selectedTask.assignedTo.map(user => (
                      <div key={user._id} className="flex items-center gap-2 bg-gray-100 px-3 py-2 rounded-lg">
                        <div className="h-8 w-8 bg-blue-100 rounded-full flex items-center justify-center">
                          <span className="text-blue-600 font-medium">
                            {user.name?.charAt(0) || 'U'}
                          </span>
                        </div>
                        <span className="text-gray-700">{user.name || 'Unknown User'}</span>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* Comments Section */}
              <div>
                <h3 className="text-lg font-semibold text-gray-800 mb-4 flex items-center gap-2">
                  <MessageSquare className="h-5 w-5" />
                  Comments ({selectedTask.comments?.length || 0})
                </h3>
                
                {/* Add Comment */}
                <div className="mb-6">
                  <textarea
                    value={newComment}
                    onChange={(e) => setNewComment(e.target.value)}
                    placeholder="Add a comment..."
                    className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                    rows="3"
                  />
                  <div className="flex justify-end mt-2">
                    <button
                      onClick={() => handleAddComment(selectedTask._id)}
                      disabled={!newComment.trim()}
                      className={`px-4 py-2 rounded-lg font-medium ${
                        newComment.trim()
                          ? 'bg-blue-600 text-white hover:bg-blue-700'
                          : 'bg-gray-100 text-gray-400 cursor-not-allowed'
                      }`}
                    >
                      Add Comment
                    </button>
                  </div>
                </div>

                {/* Comments List */}
                <div className="space-y-4">
                  {selectedTask.comments && selectedTask.comments.length > 0 ? (
                    selectedTask.comments.map((comment, index) => (
                      <div key={index} className="bg-gray-50 rounded-lg p-4">
                        <div className="flex items-start justify-between mb-2">
                          <div className="flex items-center gap-2">
                            <div className="h-8 w-8 bg-blue-100 rounded-full flex items-center justify-center">
                              <span className="text-blue-600 font-medium">
                                {comment.user?.name?.charAt(0) || 'U'}
                              </span>
                            </div>
                            <div>
                              <p className="font-medium text-gray-800">
                                {comment.user?.name || 'Unknown User'}
                              </p>
                              <p className="text-xs text-gray-500">
                                {new Date(comment.createdAt).toLocaleString()}
                              </p>
                            </div>
                          </div>
                        </div>
                        <p className="text-gray-700">{comment.text}</p>
                      </div>
                    ))
                  ) : (
                    <p className="text-gray-500 text-center py-4">No comments yet</p>
                  )}
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-linear-to-br from-gray-50 to-blue-50 p-4 md:p-6">
      <div className="max-w-6xl mx-auto">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-800 mb-2">Tasks</h1>
          <p className="text-gray-600">Manage your tasks in this list</p>
        </div>

        {/* Messages */}
        {error && (
          <div className="mb-6 p-4 bg-red-50 border border-red-200 rounded-lg">
            <div className="flex items-center gap-3">
              <AlertCircle className="h-5 w-5 text-red-600" />
              <p className="text-red-700">{error}</p>
            </div>
          </div>
        )}

        {successMessage && (
          <div className="mb-6 p-4 bg-green-50 border border-green-200 rounded-lg">
            <div className="flex items-center gap-3">
              <CheckCircle className="h-5 w-5 text-green-600" />
              <p className="text-green-700">{successMessage}</p>
            </div>
          </div>
        )}

        {/* Create Task Button */}
        <div className="mb-6">
          <button
            onClick={() => setShowTaskForm(true)}
            className="px-4 py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition flex items-center gap-2"
          >
            <Plus className="h-5 w-5" />
            Create New Task
          </button>
        </div>

        {/* Create Task Form Modal */}
        {showTaskForm && (
          <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
            <div className="bg-white rounded-xl shadow-2xl max-w-2xl w-full max-h-[90vh] overflow-y-auto">
              <div className="p-6">
                {/* Header */}
                <div className="flex justify-between items-center mb-6">
                  <h2 className="text-2xl font-bold text-gray-800">Create New Task</h2>
                  <button
                    onClick={() => setShowTaskForm(false)}
                    className="p-2 hover:bg-gray-100 rounded-full"
                  >
                    <X className="h-5 w-5 text-gray-600" />
                  </button>
                </div>

                {/* Form */}
                <div className="space-y-6">
                  {/* Title */}
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Title *
                    </label>
                    <input
                      type="text"
                      value={newTaskTitle}
                      onChange={(e) => setNewTaskTitle(e.target.value)}
                      placeholder="Enter task title"
                      className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                    />
                  </div>

                  {/* Description */}
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Description
                    </label>
                    <textarea
                      value={newTaskDescription}
                      onChange={(e) => setNewTaskDescription(e.target.value)}
                      placeholder="Enter task description"
                      className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                      rows="4"
                    />
                  </div>

                  {/* Status */}
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Status
                    </label>
                    <select
                      value={newTaskStatus}
                      onChange={(e) => setNewTaskStatus(e.target.value)}
                      className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                    >
                      {statusOptions.map(option => (
                        <option key={option.value} value={option.value}>
                          {option.label}
                        </option>
                      ))}
                    </select>
                  </div>

                  {/* Due Date */}
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Due Date
                    </label>
                    <input
                      type="date"
                      value={newTaskDueDate}
                      onChange={(e) => setNewTaskDueDate(e.target.value)}
                      className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                    />
                  </div>

                  {/* Labels */}
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Labels
                    </label>
                    <div className="space-y-4">
                      <div className="flex gap-2">
                        <input
                          type="text"
                          value={newLabelText}
                          onChange={(e) => setNewLabelText(e.target.value)}
                          placeholder="Label text"
                          className="flex-1 px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                        />
                        <select
                          value={newLabelColor}
                          onChange={(e) => setNewLabelColor(e.target.value)}
                          className="px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                        >
                          {labelColors.map(color => (
                            <option key={color.value} value={color.value}>
                              {color.name}
                            </option>
                          ))}
                        </select>
                        <button
                          onClick={handleAddLabel}
                          className="px-4 py-2 bg-gray-100 text-gray-700 rounded-lg hover:bg-gray-200"
                        >
                          Add
                        </button>
                      </div>
                      
                      {/* Selected Labels */}
                      {newTaskLabels.length > 0 && (
                        <div className="flex flex-wrap gap-2">
                          {newTaskLabels.map((label, index) => (
                            <div
                              key={index}
                              className="inline-flex items-center gap-1 px-3 py-1 rounded-full text-sm"
                              style={{ backgroundColor: `${label.color}20`, color: label.color }}
                            >
                              {label.text}
                              <button
                                onClick={() => handleRemoveLabel(index)}
                                className="ml-1 hover:opacity-75"
                              >
                                <X className="h-3 w-3" />
                              </button>
                            </div>
                          ))}
                        </div>
                      )}
                    </div>
                  </div>

                  {/* Assign To */}
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Assign To
                    </label>
                    <div className="space-y-2">
                      {teamMembers.map(member => (
                        <div key={member._id} className="flex items-center gap-3">
                          <input
                            type="checkbox"
                            id={`member-${member._id}`}
                            checked={selectedAssignees.includes(member._id)}
                            onChange={(e) => {
                              if (e.target.checked) {
                                setSelectedAssignees([...selectedAssignees, member._id]);
                              } else {
                                setSelectedAssignees(selectedAssignees.filter(id => id !== member._id));
                              }
                            }}
                            className="h-4 w-4 text-blue-600 rounded focus:ring-blue-500"
                          />
                          <label htmlFor={`member-${member._id}`} className="flex items-center gap-2 cursor-pointer">
                            <div className="h-8 w-8 bg-blue-100 rounded-full flex items-center justify-center">
                              <span className="text-blue-600 font-medium">
                                {member.name?.charAt(0) || 'U'}
                              </span>
                            </div>
                            <span className="text-gray-700">{member.name || 'Unknown User'}</span>
                          </label>
                        </div>
                      ))}
                    </div>
                  </div>

                  {/* Form Actions */}
                  <div className="flex gap-3 pt-4">
                    <button
                      onClick={handleCreateTask}
                      disabled={!newTaskTitle.trim()}
                      className={`flex-1 px-6 py-3 rounded-lg font-medium ${
                        newTaskTitle.trim()
                          ? 'bg-blue-600 text-white hover:bg-blue-700'
                          : 'bg-gray-100 text-gray-400 cursor-not-allowed'
                      }`}
                    >
                      Create Task
                    </button>
                    <button
                      onClick={() => setShowTaskForm(false)}
                      className="px-6 py-3 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50"
                    >
                      Cancel
                    </button>
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Tasks Grid */}
        {tasks.length > 0 ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {tasks.map(task => (
              <div
                key={task._id}
                className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden hover:shadow-md transition cursor-pointer"
                onClick={() => {
                  setSelectedTask(task);
                  setShowTaskDetail(true);
                }}
              >
                {/* Task Header */}
                <div className="p-4 border-b border-gray-100">
                  <div className="flex justify-between items-start mb-2">
                    <h3 className="font-semibold text-gray-800 line-clamp-2">{task.title}</h3>
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        handleDeleteTask(task._id);
                      }}
                      className="p-1 hover:bg-red-50 rounded text-red-500"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                  
                  {/* Status Badge */}
                  <div className="mb-3">
                    <span className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-medium ${
                      statusOptions.find(s => s.value === task.status)?.color
                    }`}>
                      {getStatusIcon(task.status)}
                      {statusOptions.find(s => s.value === task.status)?.label}
                    </span>
                  </div>
                  
                  {/* Description Preview */}
                  {task.description && (
                    <p className="text-sm text-gray-600 line-clamp-2 mb-3">{task.description}</p>
                  )}
                </div>

                {/* Task Footer */}
                <div className="p-4 bg-gray-50">
                  <div className="flex justify-between items-center">
                    {/* Due Date */}
                    {task.dueDate && (
                      <div className="flex items-center gap-1 text-sm text-gray-600">
                        <Calendar className="h-4 w-4" />
                        <span>{formatDate(task.dueDate)}</span>
                      </div>
                    )}
                    
                    {/* Stats */}
                    <div className="flex items-center gap-4">
                      {/* Comments */}
                      <div className="flex items-center gap-1 text-sm text-gray-600">
                        <MessageSquare className="h-4 w-4" />
                        <span>{task.comments?.length || 0}</span>
                      </div>
                      
                      {/* Assignees */}
                      {task.assignedTo && task.assignedTo.length > 0 && (
                        <div className="flex items-center gap-1 text-sm text-gray-600">
                          <User className="h-4 w-4" />
                          <span>{task.assignedTo.length}</span>
                        </div>
                      )}
                    </div>
                  </div>
                  
                  {/* Labels */}
                  {task.labels && task.labels.length > 0 && (
                    <div className="flex flex-wrap gap-1 mt-2">
                      {task.labels.slice(0, 3).map((label, index) => (
                        <span
                          key={index}
                          className="inline-block px-2 py-1 rounded text-xs"
                          style={{ backgroundColor: `${label.color}20`, color: label.color }}
                        >
                          {label.text}
                        </span>
                      ))}
                      {task.labels.length > 3 && (
                        <span className="text-xs text-gray-500">
                          +{task.labels.length - 3} more
                        </span>
                      )}
                    </div>
                  )}
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className="text-center py-12">
            <div className="h-16 w-16 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-4">
              <Plus className="h-8 w-8 text-gray-400" />
            </div>
            <h3 className="text-lg font-medium text-gray-800 mb-2">No tasks yet</h3>
            <p className="text-gray-600 mb-6">Create your first task to get started</p>
            <button
              onClick={() => setShowTaskForm(true)}
              className="px-6 py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700"
            >
              Create First Task
            </button>
          </div>
        )}

        {/* Tasks Stats */}
        {tasks.length > 0 && (
          <div className="mt-8 p-6 bg-white rounded-xl shadow">
            <h3 className="text-lg font-semibold text-gray-800 mb-4">Task Statistics</h3>
            <div className="grid grid-cols-2 md:grid-cols-5 gap-4">
              {statusOptions.map(status => {
                const count = tasks.filter(task => task.status === status.value).length;
                return (
                  <div key={status.value} className="text-center">
                    <div className={`inline-flex items-center justify-center h-12 w-12 rounded-full mb-2 ${status.color}`}>
                      {React.createElement(status.icon, { className: "h-6 w-6" })}
                    </div>
                    <p className="text-2xl font-bold text-gray-800">{count}</p>
                    <p className="text-sm text-gray-600">{status.label}</p>
                  </div>
                );
              })}
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default Task;