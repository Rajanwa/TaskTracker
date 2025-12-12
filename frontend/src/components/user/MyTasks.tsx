import React, { useState, useEffect } from 'react';
import { Calendar, AlertCircle, CheckCircle, Clock, Repeat, RefreshCw, User, Users, Building } from 'lucide-react';
import { getCurrentUser } from '../../utils/auth';
import { getTasksByUser, completeTask, saveTask } from '../../utils/api';
import ReassignTaskModal from './ReassignTaskModal';

interface Task {
  id: string;
  title: string;
  description: string;
  party_name?: string;
  assignedTo: string;
  assignedBy: string;
  assignedByName: string;
  priority: 'high' | 'medium' | 'low';
  status: 'pending' | 'in-progress' | 'completed';
  dueDate: string;
  frequency: 'one_time' | 'minutely' | 'hourly' | 'daily' | 'weekly' | 'monthly' | 'half_year' | 'yearly';
  next_occurrence?: string;
  is_recurring: boolean;
  parent_task_id?: string;
  createdAt: string;
  completedAt?: string;
  assignedUserName?: string;
}

// Helper function to format date to dd/mm/yyyy
const formatDateToDDMMYYYY = (dateString: string | Date): string => {
  if (!dateString) return '';
  
  try {
    const date = new Date(dateString);
    if (isNaN(date.getTime())) return '';
    
    const day = date.getDate().toString().padStart(2, '0');
    const month = (date.getMonth() + 1).toString().padStart(2, '0');
    const year = date.getFullYear();
    
    return `${day}/${month}/${year}`;
  } catch (error) {
    console.error('Error formatting date:', error);
    return '';
  }
};

// Helper function to format date for display with time if needed
const formatDateForDisplay = (dateString: string, showTime: boolean = false): string => {
  if (!dateString) return '';
  
  try {
    const date = new Date(dateString);
    if (isNaN(date.getTime())) return '';
    
    const day = date.getDate().toString().padStart(2, '0');
    const month = (date.getMonth() + 1).toString().padStart(2, '0');
    const year = date.getFullYear();
    
    if (showTime) {
      const hours = date.getHours().toString().padStart(2, '0');
      const minutes = date.getMinutes().toString().padStart(2, '0');
      return `${day}/${month}/${year} ${hours}:${minutes}`;
    }
    
    return `${day}/${month}/${year}`;
  } catch (error) {
    console.error('Error formatting date for display:', error);
    return '';
  }
};

const MyTasks: React.FC = () => {
  const [currentUser, setCurrentUser] = useState<any>(null);
  const [tasks, setTasks] = useState<Task[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [filter, setFilter] = useState<'all' | 'pending' | 'in-progress' | 'completed'>('all');
  const [reassignModalOpen, setReassignModalOpen] = useState(false);
  const [selectedTaskForReassign, setSelectedTaskForReassign] = useState<Task | null>(null);

  const loadTasks = async () => {
    try {
      setRefreshing(true);
      const user = getCurrentUser();
      setCurrentUser(user);
      
      if (user) {
        console.log('📋 Loading tasks for user:', user.id);
        const userTasks = await getTasksByUser(user.id);
        console.log('✅ Tasks loaded:', userTasks);
        setTasks(userTasks || []);
      }
    } catch (error) {
      console.error('Error loading data:', error);
      setTasks([]);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  useEffect(() => {
    loadTasks();
  }, []);

  const updateTaskStatus = async (taskId: string, status: Task['status']) => {
    const updatedTask = tasks.find(task => task.id === taskId);
    if (!updatedTask || !currentUser) return;

    try {
      console.log('🔄 Updating task status:', { taskId, status, isRecurring: updatedTask.is_recurring });
      
      // Use completeTask API for completed status
      if (status === 'completed') {
        const result = await completeTask(taskId, currentUser.name);
        console.log('✅ Task completed:', result);
        
        // Show appropriate message based on recurrence
        if (updatedTask.is_recurring && updatedTask.frequency !== 'one_time') {
          alert(`✅ Task completed! This is a recurring task - next instance will be generated automatically.`);
        } else {
          alert('✅ Task completed successfully!');
        }
      } else {
        // For other status updates (in-progress, pending)
        const taskData = {
          id: taskId,
          status: status,
          title: updatedTask.title,
          description: updatedTask.description,
          party_name: updatedTask.party_name,
          assignedTo: updatedTask.assignedTo,
          priority: updatedTask.priority,
          dueDate: updatedTask.dueDate,
          frequency: updatedTask.frequency
        };
        await saveTask(taskData);
        alert(`🔄 Task status updated to ${status}`);
      }
      
      // Reload tasks to show updated status and new instances
      await loadTasks();
      
    } catch (error: unknown) {
      console.error('Error updating task:', error);
      const errorMessage = error instanceof Error ? error.message : 'Unknown error occurred';
      alert(`❌ Error updating task: ${errorMessage}`);
    }
  };

  const handleReassignClick = (task: Task) => {
    setSelectedTaskForReassign(task);
    setReassignModalOpen(true);
  };

  const handleReassignSuccess = () => {
    loadTasks(); // Reload tasks to reflect changes
    alert('Task reassigned successfully!');
  };

  const getPriorityColor = (priority: Task['priority']) => {
    switch (priority) {
      case 'high': return 'text-red-800 bg-red-100 border border-red-200';
      case 'medium': return 'text-yellow-800 bg-yellow-100 border border-yellow-200';
      case 'low': return 'text-green-800 bg-green-100 border border-green-200';
      default: return 'text-gray-800 bg-gray-100 border border-gray-200';
    }
  };

  const getStatusColor = (status: Task['status']) => {
    switch (status) {
      case 'completed': return 'text-green-800 bg-green-100 border border-green-200';
      case 'in-progress': return 'text-blue-800 bg-blue-100 border border-blue-200';
      case 'pending': return 'text-orange-800 bg-orange-100 border border-orange-200';
      default: return 'text-gray-800 bg-gray-100 border border-gray-200';
    }
  };

  const getStatusIcon = (status: Task['status']) => {
    switch (status) {
      case 'completed': return <CheckCircle className="h-5 w-5 text-green-500" />;
      case 'in-progress': return <Clock className="h-5 w-5 text-blue-500" />;
      case 'pending': return <AlertCircle className="h-5 w-5 text-orange-500" />;
      default: return <AlertCircle className="h-5 w-5 text-gray-500" />;
    }
  };

  const getFrequencyText = (frequency: string) => {
    const map: { [key: string]: string } = {
      'one_time': 'One Time',
      'minutely': 'Every Minute',
      'hourly': 'Every Hour',
      'daily': 'Daily',
      'weekly': 'Weekly',
      'monthly': 'Monthly',
      'half_year': 'Half Yearly',
      'yearly': 'Yearly'
    };
    return map[frequency] || frequency;
  };

  const getFrequencyColor = (frequency: string) => {
    switch (frequency) {
      case 'minutely': return 'text-purple-800 bg-purple-100 border border-purple-200';
      case 'hourly': return 'text-indigo-800 bg-indigo-100 border border-indigo-200';
      case 'daily': return 'text-blue-800 bg-blue-100 border border-blue-200';
      case 'weekly': return 'text-green-800 bg-green-100 border border-green-200';
      case 'monthly': return 'text-yellow-800 bg-yellow-100 border border-yellow-200';
      case 'half_year': return 'text-orange-800 bg-orange-100 border border-orange-200';
      case 'yearly': return 'text-red-800 bg-red-100 border border-red-200';
      default: return 'text-gray-800 bg-gray-100 border border-gray-200';
    }
  };

  // Filter tasks based on selected filter
  const filteredTasks = tasks.filter(task => {
    if (filter === 'all') return true;
    return task.status === filter;
  });

  // Group tasks by status for statistics
  const pendingTasks = tasks.filter(task => task.status === 'pending');
  const inProgressTasks = tasks.filter(task => task.status === 'in-progress');
  const completedTasks = tasks.filter(task => task.status === 'completed');
  const recurringTasks = tasks.filter(task => task.is_recurring && task.frequency !== 'one_time');

  if (loading) {
    return (
      <div className="space-y-6">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">My Tasks</h1>
          <p className="text-gray-600">Loading your tasks...</p>
        </div>
        <div className="flex justify-center py-8">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">My Tasks</h1>
          <p className="text-gray-600">Manage your assigned tasks and track progress</p>
        </div>
        <button
          onClick={loadTasks}
          disabled={refreshing}
          className="flex items-center px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:opacity-50 transition-colors"
        >
          <RefreshCw className={`h-4 w-4 mr-2 ${refreshing ? 'animate-spin' : ''}`} />
          {refreshing ? 'Refreshing...' : 'Refresh'}
        </button>
      </div>

      {/* Statistics Cards */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <div className="bg-white p-4 rounded-lg shadow border">
          <div className="text-2xl font-bold text-gray-700">{tasks.length}</div>
          <div className="text-sm text-gray-500">Total Tasks</div>
        </div>
        <div className="bg-white p-4 rounded-lg shadow border">
          <div className="text-2xl font-bold text-orange-600">{pendingTasks.length}</div>
          <div className="text-sm text-gray-500">Pending</div>
        </div>
        <div className="bg-white p-4 rounded-lg shadow border">
          <div className="text-2xl font-bold text-blue-600">{inProgressTasks.length}</div>
          <div className="text-sm text-gray-500">In Progress</div>
        </div>
        <div className="bg-white p-4 rounded-lg shadow border">
          <div className="text-2xl font-bold text-green-600">{completedTasks.length}</div>
          <div className="text-sm text-gray-500">Completed</div>
        </div>
      </div>

      {/* Filter Buttons */}
      <div className="flex space-x-2">
        {[
          { key: 'all' as const, label: 'All Tasks', count: tasks.length },
          { key: 'pending' as const, label: 'Pending', count: pendingTasks.length },
          { key: 'in-progress' as const, label: 'In Progress', count: inProgressTasks.length },
          { key: 'completed' as const, label: 'Completed', count: completedTasks.length }
        ].map(({ key, label, count }) => (
          <button
            key={key}
            onClick={() => setFilter(key)}
            className={`px-4 py-2 rounded-lg transition-colors ${
              filter === key
                ? 'bg-blue-600 text-white'
                : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
            }`}
          >
            {label} ({count})
          </button>
        ))}
      </div>

      {/* Tasks List */}
      <div className="bg-white shadow overflow-hidden sm:rounded-lg">
        {filteredTasks.length > 0 ? (
          <div className="divide-y divide-gray-200">
            {filteredTasks.map((task) => (
              <div key={task.id} className="p-6 hover:bg-gray-50 transition-colors">
                <div className="flex items-start justify-between">
                  <div className="flex-1">
                    <div className="flex items-center space-x-3 mb-3">
                      {getStatusIcon(task.status)}
                      <h3 className="text-lg font-semibold text-gray-900">
                        {task.title}
                      </h3>
                      {/* Recurring Badge */}
                      {task.is_recurring && task.frequency !== 'one_time' && (
                        <div className="flex items-center">
                          <Repeat className="h-4 w-4 text-purple-500 mr-1" />
                          <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${getFrequencyColor(task.frequency)}`}>
                            {getFrequencyText(task.frequency)}
                          </span>
                        </div>
                      )}
                    </div>
                    
                    <p className="text-gray-600 mb-4">{task.description}</p>
                    
                    {/* Party Name if available */}
                    {task.party_name && (
                      <div className="flex items-center mb-3">
                        <Building className="h-4 w-4 text-purple-500 mr-2" />
                        <span className="text-sm text-purple-600 font-medium">
                          Party: {task.party_name}
                        </span>
                      </div>
                    )}
                    
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-sm">
                      <div className="flex items-center space-x-2">
                        <User className="h-4 w-4 text-gray-400" />
                        <span className="text-gray-700">
                          <strong>Assigned by:</strong> {task.assignedByName}
                        </span>
                      </div>
                      
                      <div className="flex items-center space-x-2">
                        <Calendar className="h-4 w-4 text-gray-400" />
                        <span className="text-gray-700">
                          <strong>Due:</strong> {formatDateToDDMMYYYY(task.dueDate)}
                        </span>
                      </div>
                      
                      <div className="flex items-center space-x-2">
                        <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${getPriorityColor(task.priority)}`}>
                          {task.priority.toUpperCase()}
                        </span>
                        <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${getStatusColor(task.status)}`}>
                          {task.status.replace('-', ' ').toUpperCase()}
                        </span>
                      </div>
                    </div>

                    {/* Additional dates display */}
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-sm mt-3">
                      <div className="text-gray-600">
                        <strong>Created:</strong> {formatDateToDDMMYYYY(task.createdAt)}
                      </div>
                      {task.completedAt && (
                        <div className="text-gray-600">
                          <strong>Completed:</strong> {formatDateToDDMMYYYY(task.completedAt)}
                        </div>
                      )}
                      {task.next_occurrence && (
                        <div className="text-gray-600">
                          <strong>Next Occurrence:</strong> {formatDateToDDMMYYYY(task.next_occurrence)}
                        </div>
                      )}
                    </div>

                    {/* Recurring task info */}
                    {task.is_recurring && task.frequency !== 'one_time' && task.status === 'completed' && (
                      <div className="mt-3 p-3 bg-green-50 border border-green-200 rounded-md">
                        <div className="flex items-center text-sm text-green-700">
                          <Repeat className="h-4 w-4 mr-2" />
                          <span>This is a recurring task. Next instance will be generated automatically.</span>
                        </div>
                      </div>
                    )}
                  </div>
                  
                  {/* Action Buttons */}
                  <div className="ml-4 flex flex-col space-y-2">
                    {task.status === 'pending' && (
                      <button
                        onClick={() => updateTaskStatus(task.id, 'in-progress')}
                        className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors text-sm"
                      >
                        Start Task
                      </button>
                    )}
                    {task.status === 'in-progress' && (
                      <button
                        onClick={() => updateTaskStatus(task.id, 'completed')}
                        className="px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 transition-colors text-sm"
                      >
                        Mark Complete
                      </button>
                    )}
                    {task.status === 'completed' && (
                      <button
                        onClick={() => updateTaskStatus(task.id, 'in-progress')}
                        className="px-4 py-2 bg-gray-600 text-white rounded-lg hover:bg-gray-700 transition-colors text-sm"
                      >
                        Reopen
                      </button>
                    )}
                    
                    {/* Reassign Button - Only show for pending/in-progress tasks */}
                    {(task.status === 'pending' || task.status === 'in-progress') && (
                      <button
                        onClick={() => handleReassignClick(task)}
                        className="px-4 py-2 bg-purple-600 text-white rounded-lg hover:bg-purple-700 transition-colors text-sm"
                        title="Reassign this task to another user"
                      >
                        <Users className="h-4 w-4 inline mr-1" />
                        Reassign
                      </button>
                    )}
                  </div>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className="text-center py-12">
            <div className="mb-4">
              <Calendar className="h-12 w-12 mx-auto text-gray-300" />
            </div>
            <h3 className="text-lg font-medium text-gray-900 mb-2">No tasks found</h3>
            <p className="text-gray-500">
              {filter === 'all' 
                ? "You don't have any tasks assigned yet." 
                : `No ${filter} tasks found.`}
            </p>
          </div>
        )}
      </div>

      {/* Reassign Task Modal */}
      <ReassignTaskModal
        isOpen={reassignModalOpen}
        onClose={() => setReassignModalOpen(false)}
        task={selectedTaskForReassign}
        onReassignSuccess={handleReassignSuccess}
      />
    </div>
  );
};

export default MyTasks;