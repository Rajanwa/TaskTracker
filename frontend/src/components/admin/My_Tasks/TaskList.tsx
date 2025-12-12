// components/tasks/TaskList.tsx
import React, { useState, useEffect } from 'react';
import { Calendar, User, CheckCircle, Clock, AlertCircle, Search, Filter, Edit2, Save, X, Trash2 } from 'lucide-react';
import { getCurrentUser } from '../../../utils/auth';
import { getTasksByUser, saveTask, deleteTask } from '../../../utils/api';

interface Task {
  id: string;
  title: string;
  description: string;
  assignedTo: string;
  assignedBy: string;
  assignedByName: string;
  priority: 'high' | 'medium' | 'low';
  status: 'pending' | 'in-progress' | 'completed';
  dueDate: string;
  createdAt: string;
  completedAt?: string;
}

interface EditableTask extends Task {
  isEditing?: boolean;
  originalData?: Task;
}

export const TaskList: React.FC = () => {
  const [currentUser, setCurrentUser] = useState<any>(null);
  const [tasks, setTasks] = useState<EditableTask[]>([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState<'all' | 'pending' | 'in-progress' | 'completed'>('all');
  const [searchTerm, setSearchTerm] = useState('');
  const [deleteConfirm, setDeleteConfirm] = useState<string | null>(null);

  useEffect(() => {
    const loadData = async () => {
      try {
        const user = getCurrentUser();
        setCurrentUser(user);
        
        if (user) {
          const userTasks = await getTasksByUser(user.id);
          const tasksWithEditing = (userTasks || []).map(task => ({
            ...task,
            isEditing: false,
            originalData: { ...task }
          }));
          setTasks(tasksWithEditing);
        }
      } catch (error) {
        console.error('Error loading tasks:', error);
        setTasks([]);
      } finally {
        setLoading(false);
      }
    };

    loadData();
  }, []);

  const handleEdit = (taskId: string) => {
    setTasks(prev => prev.map(task => 
      task.id === taskId 
        ? { ...task, isEditing: true, originalData: { ...task } }
        : task
    ));
    // Reset delete confirmation if any
    setDeleteConfirm(null);
  };

  const handleSave = async (taskId: string) => {
    const taskToSave = tasks.find(task => task.id === taskId);
    if (!taskToSave) return;

    try {
      await saveTask(taskToSave);
      
      setTasks(prev => prev.map(task => 
        task.id === taskId 
          ? { ...task, isEditing: false, originalData: undefined }
          : task
      ));
      
      // Reload tasks to get updated data
      const userTasks = await getTasksByUser(currentUser.id);
      const updatedTasks = (userTasks || []).map(task => ({
        ...task,
        isEditing: false,
        originalData: undefined
      }));
      setTasks(updatedTasks);
      
    } catch (error) {
      console.error('Error saving task:', error);
      alert('Failed to save task. Please try again.');
    }
  };

  const handleCancel = (taskId: string) => {
    setTasks(prev => prev.map(task => 
      task.id === taskId && task.originalData
        ? { ...task.originalData, isEditing: false, originalData: undefined }
        : task
    ));
  };

  const handleChange = (taskId: string, field: keyof Task, value: any) => {
    setTasks(prev => prev.map(task => 
      task.id === taskId 
        ? { ...task, [field]: value }
        : task
    ));
  };

  const handleStatusChange = async (taskId: string, status: Task['status']) => {
    try {
      const taskToUpdate = tasks.find(task => task.id === taskId);
      if (taskToUpdate) {
        const updatedTask = {
          ...taskToUpdate,
          status,
          completedAt: status === 'completed' ? new Date().toISOString() : undefined,
        };
        
        await saveTask(updatedTask);
        
        // Reload tasks
        const userTasks = await getTasksByUser(currentUser.id);
        const updatedTasks = (userTasks || []).map(task => ({
          ...task,
          isEditing: false,
          originalData: undefined
        }));
        setTasks(updatedTasks);
      }
    } catch (error) {
      console.error('Error updating task status:', error);
      alert('Failed to update task status.');
    }
  };

  const handleDeleteClick = (taskId: string) => {
    setDeleteConfirm(taskId);
  };

  const handleDeleteConfirm = async (taskId: string) => {
    try {
      await deleteTask(taskId);
      setTasks(prev => prev.filter(task => task.id !== taskId));
      setDeleteConfirm(null);
    } catch (error) {
      console.error('Error deleting task:', error);
      alert('Failed to delete task. Please try again.');
    }
  };

  const handleDeleteCancel = () => {
    setDeleteConfirm(null);
  };

  const bulkDeleteCompleted = async () => {
    const completedTasks = tasks.filter(task => task.status === 'completed');
    if (completedTasks.length === 0) {
      alert('No completed tasks to delete.');
      return;
    }

    if (window.confirm(`Are you sure you want to delete all ${completedTasks.length} completed tasks? This action cannot be undone.`)) {
      try {
        // Delete all completed tasks
        const deletePromises = completedTasks.map(task => deleteTask(task.id));
        await Promise.all(deletePromises);
        
        // Remove completed tasks from state
        setTasks(prev => prev.filter(task => task.status !== 'completed'));
        alert(`Successfully deleted ${completedTasks.length} completed tasks.`);
      } catch (error) {
        console.error('Error bulk deleting tasks:', error);
        alert('Failed to delete some tasks. Please try again.');
      }
    }
  };

  const getPriorityColor = (priority: Task['priority']) => {
    switch (priority) {
      case 'high': return 'text-red-800 bg-red-100';
      case 'medium': return 'text-yellow-800 bg-yellow-100';
      case 'low': return 'text-green-800 bg-green-100';
      default: return 'text-gray-800 bg-gray-100';
    }
  };

  const getStatusColor = (status: Task['status']) => {
    switch (status) {
      case 'completed': return 'text-green-800 bg-green-100';
      case 'in-progress': return 'text-blue-800 bg-blue-100';
      case 'pending': return 'text-gray-800 bg-gray-100';
      default: return 'text-gray-800 bg-gray-100';
    }
  };

  const getStatusIcon = (status: Task['status']) => {
    switch (status) {
      case 'completed': return <CheckCircle className="h-4 w-4 text-green-500" />;
      case 'in-progress': return <Clock className="h-4 w-4 text-blue-500" />;
      case 'pending': return <AlertCircle className="h-4 w-4 text-gray-500" />;
      default: return <AlertCircle className="h-4 w-4 text-gray-500" />;
    }
  };

  const filteredTasks = tasks.filter(task => {
    const matchesFilter = filter === 'all' || task.status === filter;
    const matchesSearch = task.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         task.description.toLowerCase().includes(searchTerm.toLowerCase());
    return matchesFilter && matchesSearch;
  });

  const completedTasksCount = tasks.filter(t => t.status === 'completed').length;

  if (loading) {
    return (
      <div className="flex justify-center items-center h-64">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
        <span className="ml-3 text-lg">Loading your tasks...</span>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="bg-white rounded-lg shadow p-6">
        <div className="flex justify-between items-center">
          <div>
            <h1 className="text-2xl font-bold text-gray-900">Task List</h1>
            <p className="text-gray-600 mt-1">View and manage all your assigned tasks</p>
          </div>
          <div className="text-sm text-gray-500">
            Total: {tasks.length} | Filtered: {filteredTasks.length} | Editing: {tasks.filter(t => t.isEditing).length}
          </div>
        </div>
      </div>

      {/* Filters and Bulk Actions */}
      <div className="bg-white rounded-lg shadow p-4">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 h-4 w-4" />
            <input
              type="text"
              placeholder="Search tasks..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full pl-10 pr-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
          </div>
          <div className="relative">
            <Filter className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 h-4 w-4" />
            <select
              value={filter}
              onChange={(e) => setFilter(e.target.value as any)}
              className="w-full pl-10 pr-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
            >
              <option value="all">All Status</option>
              <option value="pending">Pending</option>
              <option value="in-progress">In Progress</option>
              <option value="completed">Completed</option>
            </select>
          </div>
          <div className="flex items-center justify-end space-x-4 text-sm text-gray-500">
            <div className="flex items-center">
              <div className="w-3 h-3 bg-green-500 rounded-full mr-1"></div>
              <span>Completed: {completedTasksCount}</span>
            </div>
            <div className="flex items-center">
              <div className="w-3 h-3 bg-blue-500 rounded-full mr-1"></div>
              <span>In Progress: {tasks.filter(t => t.status === 'in-progress').length}</span>
            </div>
          </div>

        </div>
      </div>

      {/* Tasks Grid */}
      <div className="grid gap-4">
        {filteredTasks.length === 0 ? (
          <div className="bg-white rounded-lg shadow p-8 text-center">
            <AlertCircle className="h-12 w-12 text-gray-400 mx-auto mb-4" />
            <h3 className="text-lg font-medium text-gray-900 mb-2">No tasks found</h3>
            <p className="text-gray-500">
              {searchTerm || filter !== 'all' 
                ? 'Try adjusting your search or filters'
                : 'No tasks are currently assigned to you'
              }
            </p>
          </div>
        ) : (
          filteredTasks.map((task) => (
            <div key={task.id} className="bg-white rounded-lg shadow border border-gray-200 hover:shadow-md transition-shadow">
              <div className="p-6">
                {/* Task Header */}
                <div className="flex items-start justify-between mb-4">
                  <div className="flex-1">
                    {task.isEditing ? (
                      <input
                        type="text"
                        value={task.title}
                        onChange={(e) => handleChange(task.id, 'title', e.target.value)}
                        className="w-full text-lg font-bold text-gray-900 border border-gray-300 rounded px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500 mb-2"
                      />
                    ) : (
                      <h3 className="text-lg font-bold text-gray-900 mb-2">{task.title}</h3>
                    )}
                    
                    {task.isEditing ? (
                      <textarea
                        value={task.description}
                        onChange={(e) => handleChange(task.id, 'description', e.target.value)}
                        rows={3}
                        className="w-full border border-gray-300 rounded px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
                      />
                    ) : (
                      <p className="text-gray-600">{task.description}</p>
                    )}
                  </div>
                  <div className="flex flex-col items-end space-y-2 ml-4">
                    {task.isEditing ? (
                      <select
                        value={task.priority}
                        onChange={(e) => handleChange(task.id, 'priority', e.target.value)}
                        className="border border-gray-300 rounded px-2 py-1 focus:outline-none focus:ring-1 focus:ring-blue-500"
                      >
                        <option value="low">Low</option>
                        <option value="medium">Medium</option>
                        <option value="high">High</option>
                      </select>
                    ) : (
                      <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${getPriorityColor(task.priority)}`}>
                        {task.priority}
                      </span>
                    )}
                    <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${getStatusColor(task.status)}`}>
                      {getStatusIcon(task.status)}
                      <span className="ml-1">{task.status}</span>
                    </span>
                  </div>
                </div>

                {/* Task Details */}
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-sm text-gray-500 mb-4">
                  <div className="flex items-center">
                    <User className="h-4 w-4 mr-2" />
                    <span>Assigned by: {task.assignedByName}</span>
                  </div>
                  <div className="flex items-center">
                    <Calendar className="h-4 w-4 mr-2" />
                    <span>
                      Due: {task.isEditing ? (
                        <input
                          type="date"
                          value={task.dueDate.split('T')[0]}
                          onChange={(e) => handleChange(task.id, 'dueDate', e.target.value)}
                          className="border border-gray-300 rounded px-2 py-1 focus:outline-none focus:ring-1 focus:ring-blue-500"
                        />
                      ) : (
                        new Date(task.dueDate).toLocaleDateString()
                      )}
                    </span>
                  </div>
                  <div className="flex items-center">
                    <Calendar className="h-4 w-4 mr-2" />
                    <span>Created: {new Date(task.createdAt).toLocaleDateString()}</span>
                  </div>
                </div>

                {/* Delete Confirmation */}
                {deleteConfirm === task.id && (
                  <div className="bg-red-50 border border-red-200 rounded-lg p-4 mb-4">
                    <div className="flex items-center justify-between">
                      <div>
                        <p className="text-red-800 font-medium">Confirm Deletion</p>
                        <p className="text-red-600 text-sm">Are you sure you want to delete this task? This action cannot be undone.</p>
                      </div>
                      <div className="flex space-x-2">
                        <button
                          onClick={() => handleDeleteConfirm(task.id)}
                          className="px-3 py-1 bg-red-600 text-white rounded hover:bg-red-700 transition-colors text-sm"
                        >
                          Yes, Delete
                        </button>
                        <button
                          onClick={handleDeleteCancel}
                          className="px-3 py-1 bg-gray-500 text-white rounded hover:bg-gray-600 transition-colors text-sm"
                        >
                          Cancel
                        </button>
                      </div>
                    </div>
                  </div>
                )}

                {/* Action Buttons */}
                <div className="flex justify-between items-center pt-4 border-t">
                  <div className="flex items-center space-x-4">
                    <span className="text-sm text-gray-500">Status:</span>
                    <select
                      value={task.status}
                      onChange={(e) => handleStatusChange(task.id, e.target.value as Task['status'])}
                      className="text-sm border border-gray-300 rounded px-2 py-1 focus:outline-none focus:ring-1 focus:ring-blue-500"
                      disabled={task.isEditing}
                    >
                      <option value="pending">Pending</option>
                      <option value="in-progress">In Progress</option>
                      <option value="completed">Completed</option>
                    </select>
                  </div>

                  <div className="flex items-center space-x-2">
                    {task.isEditing ? (
                      <>
                        <button
                          onClick={() => handleSave(task.id)}
                          className="flex items-center px-3 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 transition-colors"
                        >
                          <Save className="h-4 w-4 mr-1" />
                          Save
                        </button>
                        <button
                          onClick={() => handleCancel(task.id)}
                          className="flex items-center px-3 py-2 bg-gray-500 text-white rounded-lg hover:bg-gray-600 transition-colors"
                        >
                          <X className="h-4 w-4 mr-1" />
                          Cancel
                        </button>
                      </>
                    ) : (
                      <>
                        <button
                          onClick={() => handleEdit(task.id)}
                          className="flex items-center px-3 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
                        >
                          <Edit2 className="h-4 w-4 mr-1" />
                          Edit
                        </button>
                        <button
                          onClick={() => handleDeleteClick(task.id)}
                          className="flex items-center px-3 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700 transition-colors"
                          disabled={deleteConfirm === task.id}
                        >
                          <Trash2 className="h-4 w-4 mr-1" />
                          Delete
                        </button>
                      </>
                    )}
                  </div>
                </div>
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
};

export default TaskList;