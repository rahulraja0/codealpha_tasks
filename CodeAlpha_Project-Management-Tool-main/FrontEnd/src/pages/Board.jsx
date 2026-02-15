import React, { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { ArrowLeft, Edit, Trash2, Plus, Check, X, User, Calendar, Clock, MessageSquare } from 'lucide-react';
import api from '../api';

const Board = () => {
  const { proid, id } = useParams();
  const navigate = useNavigate();
  const [board, setBoard] = useState({});
  const [editingBoard, setEditingBoard] = useState(false);
  const [boardTitle, setBoardTitle] = useState('');
  const [boardDescription, setBoardDescription] = useState('');
  const [lists, setLists] = useState([]);
  const [members, setMembers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [teamMembers, setTeamMembers] = useState([]);
  
  // Add new list state
  const [newListTitle, setNewListTitle] = useState('');
  const [newListDescription, setNewListDescription] = useState('');
  const [newListType, setNewListType] = useState('custom');
  
  // Edit list state
  const [editingListId, setEditingListId] = useState(null);
  const [editingListTitle, setEditingListTitle] = useState('');
  const [editingListDescription, setEditingListDescription] = useState('');
  const [editingListType, setEditingListType] = useState('custom');

  // Task states - ADDED
  const [showTaskForm, setShowTaskForm] = useState(false);
  const [selectedListId, setSelectedListId] = useState(null);
  const [newTaskTitle, setNewTaskTitle] = useState('');
  const [newTaskDescription, setNewTaskDescription] = useState('');
  const [newTaskDueDate, setNewTaskDueDate] = useState('');
  const [selectedAssignee, setSelectedAssignee] = useState('');
  
  // Task detail popup - ADDED
  const [showTaskDetail, setShowTaskDetail] = useState(false);
  const [selectedTask, setSelectedTask] = useState(null);
  const [editingTask, setEditingTask] = useState(false);
  const [editTaskTitle, setEditTaskTitle] = useState('');
  const [editTaskDescription, setEditTaskDescription] = useState('');
  const [editTaskDueDate, setEditTaskDueDate] = useState('');
  const [editTaskAssignee, setEditTaskAssignee] = useState('');
  const [newComment, setNewComment] = useState('');

  const listTypeOptions = [
    { value: 'todo', label: 'To Do', color: 'bg-blue-100 text-blue-800' },
    { value: 'in-progress', label: 'In Progress', color: 'bg-yellow-100 text-yellow-800' },
    { value: 'review', label: 'Review', color: 'bg-purple-100 text-purple-800' },
    { value: 'completed', label: 'Completed', color: 'bg-green-100 text-green-800' },
    { value: 'custom', label: 'Custom', color: 'bg-gray-100 text-gray-800' }
  ];

  // Fetch board data - UPDATED to get team members
  const fetchBoard = async () => {
    try {
      setLoading(true);
      
      const boardRes = await api.get(`api/projects/${proid}/boards/${id}`);
      console.log("Board API Response:", boardRes);
      
      let boardData;
      if (boardRes.data) {
        boardData = boardRes.data.board || boardRes.data;
      } else {
        boardData = boardRes;
      }
      
      setBoard(boardData);
      setBoardTitle(boardData.title || '');
      setBoardDescription(boardData.description || '');
      
      // Extract members for display
      if (boardData.project) {
        const projectData = boardData.project;
        const memberNames = projectData.members?.map(member => member.name) || [];
        const ownerName = projectData.owner?.name || '';
        setMembers([...memberNames, ownerName].filter(name => name));
        
        // Extract team members for task assignment
        const memberList = projectData.members?.map(member => ({
          id: member._id,
          name: member.name
        })) || [];
        const owner = projectData.owner ? {
          id: projectData.owner._id,
          name: projectData.owner.name
        } : null;
        
        const allTeamMembers = owner ? [...memberList, owner] : memberList;
        setTeamMembers(allTeamMembers.filter(member => member.id));
      }
      
    } catch (error) {
      console.error("Error fetching board:", error);
    }
  };

  // Fetch lists for the board - UPDATED to fetch tasks
  const fetchLists = async () => {
    try {
      let listsData = [];
      
      // Fetch task lists
      const listsResponse = await api.get(`api/projects/boards/${id}/tasklist`);
      console.log("Lists API Response:", listsResponse);
      
      // Extract lists data from response
      if (listsResponse.data) {
        if (listsResponse.data.taskLists && Array.isArray(listsResponse.data.taskLists)) {
          listsData = listsResponse.data.taskLists;
        } else if (Array.isArray(listsResponse.data)) {
          listsData = listsResponse.data;
        } else if (listsResponse.data.lists && Array.isArray(listsResponse.data.lists)) {
          listsData = listsResponse.data.lists;
        } else if (typeof listsResponse.data === 'object') {
          listsData = [listsResponse.data];
        }
      } else if (Array.isArray(listsResponse)) {
        listsData = listsResponse;
      }
      
      // If no lists found, show empty array
      if (!listsData || !Array.isArray(listsData)) {
        listsData = [];
      }
      
      // Fetch tasks for each list
      const listsWithTasks = await Promise.all(
        listsData.map(async (list) => {
          try {
            if (!list._id) return { ...list, tasks: [] };
            
            const tasksRes = await api.get(`/api/task/list/${list._id}/tasks`);
            console.log(`Tasks for list ${list._id}:`, tasksRes);
            
            let tasks = [];
            if (tasksRes.data && tasksRes.data.success) {
              tasks = tasksRes.data.tasks || [];
            } else if (Array.isArray(tasksRes.data)) {
              tasks = tasksRes.data;
            }
            
            return {
              ...list,
              tasks: tasks
            };
          } catch (error) {
            console.error(`Error fetching tasks for list ${list._id}:`, error);
            return { ...list, tasks: [] };
          }
        })
      );
      
      // Sort lists by position
      const sortedLists = listsWithTasks.sort((a, b) => 
        (a.position || 0) - (b.position || 0)
      );
      
      setLists(sortedLists);
      console.log("Final lists data:", sortedLists);
      
    } catch (error) {
      console.error("Error fetching lists:", error);
      setLists([]);
    }
  };

  useEffect(() => {
    const fetchData = async () => {
      await fetchBoard();
      await fetchLists();
      setLoading(false);
    };
    
    fetchData();
  }, [proid, id]);

  // Your existing functions remain the same
  const handleUpdateBoard = async () => {
    try {
      const response = await api.put(`/projects/${proid}/boards/${id}`, {
        title: boardTitle,
        description: boardDescription
      });
      
      console.log("Update board response:", response);
      
      setBoard({
        ...board,
        title: boardTitle,
        description: boardDescription
      });
      
      setEditingBoard(false);
    } catch (error) {
      console.error("Error updating board:", error);
      alert('Failed to update board. Please try again.');
    }
  };

  const handleDeleteBoard = async () => {
    if (window.confirm('Are you sure you want to delete this board? All lists and tasks will be lost.')) {
      try {
        await api.delete(`/projects/${proid}/boards/${id}`);
        navigate(`/projects/${proid}`);
      } catch (error) {
        console.error("Error deleting board:", error);
        alert('Failed to delete board. Please try again.');
      }
    }
  };

  const handleAddList = async () => {
    if (!newListTitle.trim()) {
      alert('Please enter a list title');
      return;
    }
    
    try {
      console.log("Creating list for board:", id);
      
      const response = await api.post(`api/projects/boards/${id}/tasklist`, {
        title: newListTitle.trim(),
        description: newListDescription.trim(),
        listType: newListType,
        board: id,
        position: lists.length
      });
      
      console.log("Add list response:", response);
      
      let newList;
      if (response.data && response.data.taskList) {
        newList = response.data.taskList;
      } else if (response.data) {
        newList = response.data;
      } else if (response && response.taskList) {
        newList = response.taskList;
      } else {
        newList = response;
      }
      
      setLists([...lists, newList]);
      
      // Reset form
      setNewListTitle('');
      setNewListDescription('');
      setNewListType('custom');
      
      // Refresh lists to get updated order
      await fetchLists();
      
    } catch (error) {
      console.error("Error creating list:", error);
      alert('Failed to create list. Please try again.');
    }
  };

  const handleDeleteList = async (listId) => {
    if (!window.confirm('Are you sure you want to delete this list and all its tasks?')) return;
    
    try {
      const response = await api.delete(`api/projects/boards/${id}/tasklist/${listId}`);
      console.log("Delete list response:", response.data);
      
      if (response.data && response.data.success === false) {
        alert(response.data.message || 'Failed to delete list');
        return;
      }
      
      // Remove list from state
      setLists(lists.filter(list => list._id !== listId));
      
    } catch (error) {
      console.error("Error deleting list:", error);
      console.log("Error response:", listId, error.response);
      console.log(id)
      if (error.response && error.response.data) {
        alert(error.response.data.message || 'Failed to delete list');
      } else {
        alert('Failed to delete list. Please try again.');
      }
    }
  };

  const handleStartEditList = (list) => {
    setEditingListId(list._id);
    setEditingListTitle(list.title || '');
    setEditingListDescription(list.description || '');
    setEditingListType(list.listType || 'custom');
  };

  const handleCancelEditList = () => {
    setEditingListId(null);
    setEditingListTitle('');
    setEditingListDescription('');
    setEditingListType('custom');
  };

  const handleUpdateList = async (listId) => {
    if (!editingListTitle.trim()) {
      alert('List title cannot be empty');
      return;
    }
    
    try {
      const response = await api.put(`api/projects/boards/${id}/tasklist/${listId}`, {
        title: editingListTitle.trim(),
        description: editingListDescription.trim(),
        listType: editingListType
      });
      
      console.log("Update list response:", response);
      
      // Update the list in state
      setLists(lists.map(list => 
        list._id === listId 
          ? { 
              ...list, 
              title: editingListTitle.trim(),
              description: editingListDescription.trim(),
              listType: editingListType
            }
          : list
      ));
      
      handleCancelEditList();
      
    } catch (error) {
      console.error("Error updating list:", error);
      alert('Failed to update list. Please try again.');
    }
  };

  const handleUpdateListPosition = async (listId, newPosition) => {
    try {
      await api.put(`api/projects/${proid}/boards/${id}/tasklist/${listId}`, {
        position: newPosition
      });
      
      // Update position in state
      const updatedLists = [...lists];
      const listIndex = updatedLists.findIndex(list => list._id === listId);
      
      if (listIndex > -1) {
        const [movedList] = updatedLists.splice(listIndex, 1);
        updatedLists.splice(newPosition, 0, movedList);
        
        // Update positions for all lists
        updatedLists.forEach((list, index) => {
          list.position = index;
        });
        
        setLists(updatedLists);
      }
      
    } catch (error) {
      console.error("Error updating list position:", error);
      // Revert the change if API fails
      fetchLists();
    }
  };

  // NEW TASK FUNCTIONS START HERE

  // Open task creation form
  const openTaskForm = (listId) => {
    setSelectedListId(listId);
    setShowTaskForm(true);
    setNewTaskTitle('');
    setNewTaskDescription('');
    setNewTaskDueDate('');
    setSelectedAssignee('');
  };

  // Create new task
  const handleCreateTask = async () => {
    if (!newTaskTitle.trim()) {
      alert('Please enter task title');
      return;
    }

    if (!selectedListId) {
      alert('No list selected');
      return;
    }

    try {
      const taskData = {
        title: newTaskTitle.trim(),
        description: newTaskDescription.trim(),
        dueDate: newTaskDueDate || null,
        assignedTo: selectedAssignee ? [selectedAssignee] : []
      };

      console.log("Creating task with data:", taskData);

      const response = await api.post(`/api/task/list/${selectedListId}/tasks`, taskData);
      console.log("Create task response:", response);

      if (response.data && response.data.success) {
        const newTask = response.data.task;
        
        // Add task to the list in state
        setLists(lists.map(list => {
          if (list._id === selectedListId) {
            return {
              ...list,
              tasks: [...(list.tasks || []), newTask]
            };
          }
          return list;
        }));

        // Reset form and close
        setShowTaskForm(false);
        setSelectedListId(null);
        setNewTaskTitle('');
        setNewTaskDescription('');
        setNewTaskDueDate('');
        setSelectedAssignee('');
        
        // Show success message
        alert('Task created successfully!');
      } else {
        throw new Error(response.data?.message || 'Failed to create task');
      }
      
    } catch (error) {
      console.error("Error creating task:", error);
      alert(error.response?.data?.message || 'Failed to create task. Please try again.');
    }
  };

  // Open task detail popup
  const openTaskDetail = async (task) => {
    try {
      // Fetch full task details with comments
      const response = await api.get(`/api/task/list/${task._id}`);
      if (response.data && response.data.success) {
        setSelectedTask(response.data.task);
        setEditTaskTitle(response.data.task.title);
        setEditTaskDescription(response.data.task.description);
        setEditTaskDueDate(response.data.task.dueDate ? response.data.task.dueDate.split('T')[0] : '');
        setEditTaskAssignee(response.data.task.assignedTo?.[0]?._id || '');
        setShowTaskDetail(true);
        setEditingTask(false);
      }
    } catch (error) {
      console.error("Error fetching task details:", error);
      // Fallback to basic task data
      setSelectedTask(task);
      setEditTaskTitle(task.title);
      setEditTaskDescription(task.description);
      setEditTaskDueDate(task.dueDate ? task.dueDate.split('T')[0] : '');
      setEditTaskAssignee(task.assignedTo?.[0]?._id || '');
      setShowTaskDetail(true);
      setEditingTask(false);
    }
  };

  // Update task
  const handleUpdateTask = async () => {
    if (!editTaskTitle.trim()) {
      alert('Task title is required');
      return;
    }

    try {
      const updateData = {
        title: editTaskTitle.trim(),
        description: editTaskDescription.trim(),
        dueDate: editTaskDueDate || null,
        assignedTo: editTaskAssignee ? [editTaskAssignee] : []
      };

      const response = await api.put(`/api/task/list/${selectedTask._id}`, updateData);
      
      if (response.data && response.data.success) {
        const updatedTask = response.data.task;
        
        // Update task in all lists
        setLists(lists.map(list => ({
          ...list,
          tasks: list.tasks.map(task => 
            task._id === updatedTask._id ? updatedTask : task
          )
        })));
        
        // Update selected task
        setSelectedTask(updatedTask);
        setEditingTask(false);
        alert('Task updated successfully!');
      }
      
    } catch (error) {
      console.error("Error updating task:", error);
      alert('Failed to update task. Please try again.');
    }
  };

  // Delete task
  const handleDeleteTask = async () => {
    if (!window.confirm('Are you sure you want to delete this task?')) return;

    try {
      const response = await api.delete(`/api/task/list/${selectedTask._id}`);
      
      if (response.data && response.data.success) {
        // Remove task from all lists
        setLists(lists.map(list => ({
          ...list,
          tasks: list.tasks.filter(task => task._id !== selectedTask._id)
        })));
        
        // Close popup
        setShowTaskDetail(false);
        setSelectedTask(null);
        alert('Task deleted successfully!');
      }
      
    } catch (error) {
      console.error("Error deleting task:", error);
      alert('Failed to delete task. Please try again.');
    }
  };

  // Add comment
  const handleAddComment = async () => {
    if (!newComment.trim()) {
      alert('Please enter a comment');
      return;
    }

    try {
      const response = await api.post(`/api/task/list/${selectedTask._id}/comments`, {
        text: newComment.trim()
      });

      if (response.data && response.data.success) {
        const updatedTask = response.data.task;
        setSelectedTask(updatedTask);
        setNewComment('');
        alert('Comment added successfully!');
      }
      
    } catch (error) {
      console.error("Error adding comment:", error);
      alert('Failed to add comment. Please try again.');
    }
  };

  // Format date
  const formatDate = (dateString) => {
    if (!dateString) return 'No due date';
    const date = new Date(dateString);
    return date.toLocaleDateString('en-US', {
      weekday: 'short',
      month: 'short',
      day: 'numeric'
    });
  };

  const getListTypeColor = (listType) => {
    const option = listTypeOptions.find(opt => opt.value === listType);
    return option ? option.color : 'bg-gray-100 text-gray-800';
  };

  const getListTypeLabel = (listType) => {
    const option = listTypeOptions.find(opt => opt.value === listType);
    return option ? option.label : 'Custom';
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-50 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-indigo-600 mx-auto"></div>
          <p className="mt-4 text-gray-600">Loading board...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-50 p-4 md:p-6">
      <div className="max-w-7xl mx-auto">
        {/* Back Button */}
        <div className="mb-6">
          <button 
            onClick={() => navigate(`/project/${proid}`)}
            className="flex items-center gap-2 text-gray-600 hover:text-indigo-600 transition px-3 py-2 rounded-lg hover:bg-white"
          >
            <ArrowLeft className="h-5 w-5" />
            <span className="font-medium">Back to Project</span>
          </button>
        </div>

        {/* Board Header */}
        <div className="bg-white rounded-2xl shadow-lg p-6 md:p-8 mb-8">
          <div className="flex flex-col md:flex-row justify-between items-start gap-6 mb-6">
            <div className="flex-1">
              {editingBoard ? (
                <div className="space-y-4">
                  <input
                    type="text"
                    value={boardTitle}
                    onChange={(e) => setBoardTitle(e.target.value)}
                    className="w-full text-2xl md:text-3xl font-bold text-gray-800 border-b pb-2 focus:outline-none focus:border-indigo-500"
                    placeholder="Board Title"
                  />
                  <textarea
                    value={boardDescription}
                    onChange={(e) => setBoardDescription(e.target.value)}
                    className="w-full text-gray-600 border rounded-lg p-3 focus:outline-none focus:ring-2 focus:ring-indigo-500"
                    rows="2"
                    placeholder="Board Description"
                  />
                  <div className="flex gap-2">
                    <button
                      onClick={handleUpdateBoard}
                      className="px-4 py-2 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 transition flex items-center gap-2"
                    >
                      <Check className="h-4 w-4" />
                      Save
                    </button>
                    <button
                      onClick={() => {
                        setEditingBoard(false);
                        setBoardTitle(board.title);
                        setBoardDescription(board.description);
                      }}
                      className="px-4 py-2 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition flex items-center gap-2"
                    >
                      <X className="h-4 w-4" />
                      Cancel
                    </button>
                  </div>
                </div>
              ) : (
                <div>
                  <div className="flex items-center gap-3 mb-3">
                    <h1 className="text-2xl md:text-3xl font-bold text-gray-800">{board.title}</h1>
                    <button
                      onClick={() => setEditingBoard(true)}
                      className="p-1 rounded-lg hover:bg-gray-100 transition"
                      title="Edit Board"
                    >
                      <Edit className="h-5 w-5 text-gray-600" />
                    </button>
                  </div>
                  <p className="text-gray-600">{board.description || 'No description'}</p>
                </div>
              )}
            </div>
            
            <div className="flex flex-col sm:flex-row gap-2">
              <button
                onClick={() => setEditingBoard(true)}
                className="px-4 py-2 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition hidden sm:flex items-center gap-2"
              >
                <Edit className="h-4 w-4" />
                Edit Board
              </button>
              <button
                onClick={handleDeleteBoard}
                className="px-4 py-2 bg-red-50 text-red-600 border border-red-200 rounded-lg hover:bg-red-100 transition flex items-center gap-2"
              >
                <Trash2 className="h-4 w-4" />
                Delete Board
              </button>
            </div>
          </div>
          
          {/* Members Section */}
          <div className="mt-6">
            <h3 className="text-lg font-semibold text-gray-700 mb-3">Team Members</h3>
            <div className="flex flex-wrap gap-2">
              {members.length > 0 ? (
                members.map((member, index) => (
                  <div key={`member-${index}`} className="flex items-center gap-2 bg-gray-100 px-3 py-2 rounded-lg">
                    <div className="h-8 w-8 bg-indigo-100 rounded-full flex items-center justify-center">
                      <span className="text-indigo-600 font-medium">{member.charAt(0)}</span>
                    </div>
                    <span className="text-gray-700">{member}</span>
                  </div>
                ))
              ) : (
                <p className="text-gray-500">No team members found</p>
              )}
            </div>
          </div>
        </div>
                                                                                 
        {/* Lists Section - UPDATED with task functionality */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4 md:gap-6">
          {/* Existing Lists */}
          {lists.map((list) => (
            <div 
              key={`list-${list._id}`} 
              className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden flex flex-col min-h-[250px]"
              draggable
              onDragStart={(e) => {
                e.dataTransfer.setData('listId', list._id);
              }}
              onDragOver={(e) => e.preventDefault()}
              onDrop={(e) => {
                e.preventDefault();
                const draggedListId = e.dataTransfer.getData('listId');
                if (draggedListId !== list._id) {
                  const newPosition = lists.findIndex(l => l._id === list._id);
                  handleUpdateListPosition(draggedListId, newPosition);
                }
              }}
            >
              {/* List Header */}
              <div className="p-4 border-b border-gray-200 bg-gray-50">
                {editingListId === list._id ? (
                  <div className="space-y-3">
                    <div>
                      <input
                        type="text"
                        value={editingListTitle}
                        onChange={(e) => setEditingListTitle(e.target.value)}
                        className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-1 focus:ring-indigo-500 text-sm"
                        placeholder="List Title"
                        autoFocus
                      />
                    </div>
                    <div>
                      <textarea
                        value={editingListDescription}
                        onChange={(e) => setEditingListDescription(e.target.value)}
                        className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-1 focus:ring-indigo-500 text-sm"
                        placeholder="List Description"
                        rows="2"
                      />
                    </div>
                    <div>
                      <select
                        value={editingListType}
                        onChange={(e) => setEditingListType(e.target.value)}
                        className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-1 focus:ring-indigo-500 text-sm"
                      >
                        {listTypeOptions.map(option => (
                          <option key={option.value} value={option.value}>
                            {option.label}
                          </option>
                        ))}
                      </select>
                    </div>
                    <div className="flex gap-2 pt-2">
                      <button
                        onClick={() => handleUpdateList(list._id)}
                        className="flex-1 px-3 py-2 bg-indigo-600 text-white text-sm rounded-lg hover:bg-indigo-700 transition flex items-center justify-center gap-1"
                      >
                        <Check className="h-4 w-4" />
                        Save
                      </button>
                      <button
                        onClick={handleCancelEditList}
                        className="flex-1 px-3 py-2 border border-gray-300 text-gray-700 text-sm rounded-lg hover:bg-gray-50 transition flex items-center justify-center gap-1"
                      >
                        <X className="h-4 w-4" />
                        Cancel
                      </button>
                    </div>
                  </div>
                ) : (
                  <>
                    <div className="flex justify-between items-start mb-2">
                      <div className="flex-1">
                        <h3 
                          className="font-semibold text-gray-800 cursor-pointer hover:text-indigo-600 transition line-clamp-1"
                          onClick={() => handleStartEditList(list)}
                          title="Click to edit"
                        >
                          {list.title}
                        </h3>
                      </div>
                      <div className="flex gap-1">
                        <button
                          onClick={() => handleStartEditList(list)}
                          className="p-1 hover:bg-gray-100 rounded text-gray-500"
                          title="Edit list"
                        >
                          <Edit className="h-4 w-4" />
                        </button>
                        <button
                          onClick={() => handleDeleteList(list._id)}
                          className="p-1 hover:bg-red-50 rounded text-red-500"
                          title="Delete list"
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      </div>
                    </div>
                    
                    {/* List Type Badge */}
                    <div className="mb-2">
                      <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${getListTypeColor(list.listType)}`}>
                        {getListTypeLabel(list.listType)}
                      </span>
                    </div>
                    
                    {/* List Description */}
                    {list.description && (
                      <p className="text-sm text-gray-600 line-clamp-2 mb-2">{list.description}</p>
                    )}
                    
                    {/* Task Count with Add Task Button */}
                    <div className="flex items-center justify-between mt-2">
                      <span className="text-sm text-gray-500">
                        {list.tasks?.length || 0} task{list.tasks?.length !== 1 ? 's' : ''}
                      </span>
                      <button
                        onClick={() => openTaskForm(list._id)}
                        className="text-xs text-indigo-600 hover:text-indigo-700 flex items-center gap-1"
                      >
                        <Plus className="h-3 w-3" />
                        Add Task
                      </button>
                    </div>
                  </>
                )}
              </div>
              
              {/* List Content - UPDATED with task click functionality */}
              <div className="flex-1 p-4">
                {list.tasks && list.tasks.length > 0 ? (
                  <div className="space-y-2">
                    {list.tasks.slice(0, 5).map(task => (
                      <div 
                        key={task._id} 
                        className="p-3 bg-gray-50 rounded-lg border border-gray-200 hover:bg-gray-100 transition cursor-pointer"
                        onClick={() => openTaskDetail(task)}
                      >
                        <div className="font-medium text-gray-800 text-sm mb-1">{task.title}</div>
                        {task.description && (
                          <p className="text-xs text-gray-600 line-clamp-1 mb-2">{task.description}</p>
                        )}
                        <div className="flex items-center justify-between text-xs text-gray-500">
                          <div className="flex items-center gap-1">
                            {task.assignedTo && task.assignedTo.length > 0 && (
                              <>
                                <User className="h-3 w-3" />
                                <span>{task.assignedTo[0]?.name || 'Assigned'}</span>
                              </>
                            )}
                          </div>
                          {task.dueDate && (
                            <div className="flex items-center gap-1">
                              <Calendar className="h-3 w-3" />
                              <span>{formatDate(task.dueDate)}</span>
                            </div>
                          )}
                        </div>
                      </div>
                    ))}
                    {list.tasks.length > 5 && (
                      <div className="text-center text-sm text-gray-500">
                        +{list.tasks.length - 5} more tasks
                      </div>
                    )}
                  </div>
                ) : (
                  <div className="h-full flex items-center justify-center">
                    <div className="text-center">
                      <div className="h-12 w-12 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-3">
                        <Plus className="h-6 w-6 text-gray-400" />
                      </div>
                      <p className="text-gray-500 text-sm">No tasks yet</p>
                      <button
                        onClick={() => openTaskForm(list._id)}
                        className="mt-2 text-sm text-indigo-600 hover:text-indigo-700"
                      >
                        Add your first task
                      </button>
                    </div>
                  </div>
                )}
              </div>
            </div>
          ))}
          
          {/* Add New List Card */}
          <div className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden flex flex-col min-h-[250px]">
            <div className="p-4 border-b border-gray-200">
              <h3 className="font-semibold text-gray-800">Create New List</h3>
            </div>
            
            <div className="flex-1 p-4">
              <div className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Title *
                  </label>
                  <input
                    type="text"
                    value={newListTitle}
                    onChange={(e) => setNewListTitle(e.target.value)}
                    placeholder="Enter list title"
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-1 focus:ring-indigo-500 text-sm"
                  />
                </div>
                
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Description
                  </label>
                  <textarea
                    value={newListDescription}
                    onChange={(e) => setNewListDescription(e.target.value)}
                    placeholder="Enter list description"
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-1 focus:ring-indigo-500 text-sm"
                    rows="2"
                  />
                </div>
                
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    List Type
                  </label>
                  <select
                    value={newListType}
                    onChange={(e) => setNewListType(e.target.value)}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-1 focus:ring-indigo-500 text-sm"
                  >
                    {listTypeOptions.map(option => (
                      <option key={option.value} value={option.value}>
                        {option.label}
                      </option>
                    ))}
                  </select>
                  <p className="text-xs text-gray-500 mt-1">
                    Choose a list type to apply default styling
                  </p>
                </div>
                
                <button
                  onClick={handleAddList}
                  disabled={!newListTitle.trim()}
                  className={`w-full px-4 py-2 rounded-lg text-sm font-medium transition flex items-center justify-center gap-2 ${
                    newListTitle.trim()
                      ? 'bg-indigo-600 text-white hover:bg-indigo-700'
                      : 'bg-gray-100 text-gray-400 cursor-not-allowed'
                  }`}
                >
                  <Plus className="h-4 w-4" />
                  Create List
                </button>
              </div>
            </div>
          </div>
        </div>

        {/* Task Creation Popup - ADDED */}
        {showTaskForm && (
          <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
            <div className="bg-white rounded-xl shadow-2xl max-w-md w-full">
              <div className="p-6">
                <div className="flex justify-between items-center mb-6">
                  <h2 className="text-xl font-bold text-gray-800">Create New Task</h2>
                  <button
                    onClick={() => setShowTaskForm(false)}
                    className="p-2 hover:bg-gray-100 rounded-full"
                  >
                    <X className="h-5 w-5 text-gray-600" />
                  </button>
                </div>

                <div className="space-y-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Title *
                    </label>
                    <input
                      type="text"
                      value={newTaskTitle}
                      onChange={(e) => setNewTaskTitle(e.target.value)}
                      placeholder="Enter task title"
                      className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500"
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Description
                    </label>
                    <textarea
                      value={newTaskDescription}
                      onChange={(e) => setNewTaskDescription(e.target.value)}
                      placeholder="Enter task description"
                      className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500"
                      rows="3"
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Assign To
                    </label>
                    <select
                      value={selectedAssignee}
                      onChange={(e) => setSelectedAssignee(e.target.value)}
                      className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500"
                    >
                      <option value="">Select a team member</option>
                      {teamMembers.map(member => (
                        <option key={member.id} value={member.id}>
                          {member.name}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Due Date
                    </label>
                    <input
                      type="date"
                      value={newTaskDueDate}
                      onChange={(e) => setNewTaskDueDate(e.target.value)}
                      className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500"
                    />
                  </div>

                  <div className="flex gap-3 pt-4">
                    <button
                      onClick={handleCreateTask}
                      disabled={!newTaskTitle.trim()}
                      className={`flex-1 px-4 py-2 rounded-lg font-medium ${
                        newTaskTitle.trim()
                          ? 'bg-indigo-600 text-white hover:bg-indigo-700'
                          : 'bg-gray-100 text-gray-400 cursor-not-allowed'
                      }`}
                    >
                      Create Task
                    </button>
                    <button
                      onClick={() => setShowTaskForm(false)}
                      className="px-4 py-2 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50"
                    >
                      Cancel
                    </button>
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Task Detail Popup - ADDED */}
        {showTaskDetail && selectedTask && (
          <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
            <div className="bg-white rounded-xl shadow-2xl max-w-2xl w-full max-h-[90vh] overflow-y-auto">
              <div className="p-6">
                <div className="flex justify-between items-start mb-6">
                  {editingTask ? (
                    <div className="flex-1">
                      <input
                        type="text"
                        value={editTaskTitle}
                        onChange={(e) => setEditTaskTitle(e.target.value)}
                        className="w-full text-xl font-bold text-gray-800 border-b pb-2 focus:outline-none focus:border-indigo-500"
                      />
                    </div>
                  ) : (
                    <div className="flex-1">
                      <h2 className="text-xl font-bold text-gray-800 mb-2">{selectedTask.title}</h2>
                    </div>
                  )}
                  
                  <div className="flex gap-2">
                    <button
                      onClick={() => {
                        if (editingTask) {
                          handleUpdateTask();
                        } else {
                          setEditingTask(true);
                        }
                      }}
                      className="p-2 hover:bg-gray-100 rounded-full"
                    >
                      {editingTask ? (
                        <Check className="h-5 w-5 text-green-600" />
                      ) : (
                        <Edit className="h-5 w-5 text-gray-600" />
                      )}
                    </button>
                    <button
                      onClick={handleDeleteTask}
                      className="p-2 hover:bg-red-50 rounded-full"
                    >
                      <Trash2 className="h-5 w-5 text-red-600" />
                    </button>
                    <button
                      onClick={() => setShowTaskDetail(false)}
                      className="p-2 hover:bg-gray-100 rounded-full"
                    >
                      <X className="h-5 w-5 text-gray-600" />
                    </button>
                  </div>
                </div>

                <div className="space-y-6">
                  <div>
                    <h3 className="text-sm font-medium text-gray-700 mb-2">Description</h3>
                    {editingTask ? (
                      <textarea
                        value={editTaskDescription}
                        onChange={(e) => setEditTaskDescription(e.target.value)}
                        className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500"
                        rows="3"
                      />
                    ) : (
                      <p className="text-gray-600">{selectedTask.description || 'No description'}</p>
                    )}
                  </div>

                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <h3 className="text-sm font-medium text-gray-700 mb-2">Assigned To</h3>
                      {editingTask ? (
                        <select
                          value={editTaskAssignee}
                          onChange={(e) => setEditTaskAssignee(e.target.value)}
                          className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500"
                        >
                          <option value="">Unassigned</option>
                          {teamMembers.map(member => (
                            <option key={member.id} value={member.id}>
                              {member.name}
                            </option>
                          ))}
                        </select>
                      ) : (
                        <div className="flex items-center gap-2">
                          {selectedTask.assignedTo && selectedTask.assignedTo.length > 0 ? (
                            <>
                              <User className="h-4 w-4 text-gray-500" />
                              <span className="text-gray-700">
                                {selectedTask.assignedTo[0]?.name || 'Assigned'}
                              </span>
                            </>
                          ) : (
                            <span className="text-gray-500">Unassigned</span>
                          )}
                        </div>
                      )}
                    </div>

                    <div>
                      <h3 className="text-sm font-medium text-gray-700 mb-2">Due Date</h3>
                      {editingTask ? (
                        <input
                          type="date"
                          value={editTaskDueDate}
                          onChange={(e) => setEditTaskDueDate(e.target.value)}
                          className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500"
                        />
                      ) : (
                        <div className="flex items-center gap-2">
                          <Calendar className="h-4 w-4 text-gray-500" />
                          <span className="text-gray-700">
                            {selectedTask.dueDate ? formatDate(selectedTask.dueDate) : 'No due date'}
                          </span>
                        </div>
                      )}
                    </div>
                  </div>

                  <div className="pt-4 border-t border-gray-200">
                    <p className="text-sm text-gray-500">
                      Created by {selectedTask.createdBy?.name || 'Unknown'} on{' '}
                      {new Date(selectedTask.createdAt).toLocaleDateString()}
                    </p>
                  </div>

                  <div className="pt-4 border-t border-gray-200">
                    <h3 className="text-lg font-semibold text-gray-800 mb-4 flex items-center gap-2">
                      <MessageSquare className="h-5 w-5" />
                      Comments ({selectedTask.comments?.length || 0})
                    </h3>
                    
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
                          onClick={handleAddComment}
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
        )}
        
        {/* Board Summary */}
        <div className="mt-8 p-6 bg-white rounded-lg shadow">
          <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
            <div>
              <h3 className="text-lg font-semibold text-gray-800 mb-1">Board Summary</h3>
              <div className="flex flex-wrap gap-4">
                <div>
                  <p className="text-sm text-gray-600">Total Lists</p>
                  <p className="text-2xl font-bold text-indigo-600">{lists.length}</p>
                </div>
                <div>
                  <p className="text-sm text-gray-600">Total Tasks</p>
                  <p className="text-2xl font-bold text-green-600">
                    {lists.reduce((total, list) => total + (list.tasks?.length || 0), 0)}
                  </p>
                </div>
                <div>
                  <p className="text-sm text-gray-600">List Types</p>
                  <div className="flex gap-1 mt-1">
                    {listTypeOptions.map(type => {
                      const count = lists.filter(list => list.listType === type.value).length;
                      if (count > 0) {
                        return (
                          <span 
                            key={type.value}
                            className={`inline-flex items-center px-2 py-1 rounded-full text-xs font-medium ${type.color}`}
                            title={`${type.label}: ${count}`}
                          >
                            {type.label.charAt(0)}
                          </span>
                        );
                      }
                      return null;
                    })}
                  </div>
                </div>
              </div>
            </div>
            <div className="flex gap-2">
              <button
                onClick={fetchLists}
                className="px-4 py-2 bg-gray-100 text-gray-700 rounded-lg hover:bg-gray-200 transition flex items-center gap-2"
              >
                <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
                </svg>
                Refresh
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Board;