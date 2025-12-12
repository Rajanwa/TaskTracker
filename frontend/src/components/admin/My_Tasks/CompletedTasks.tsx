// components/tasks/CompletedTasks.tsx
import React, { useState, useEffect } from 'react';
import { CheckCircle, Calendar, User, Search, Download, Archive, Trash2 } from 'lucide-react';
import { getCurrentUser } from '../../../utils/auth';
import { getTasksByUser, deleteTask } from '../../../utils/api';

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

export const CompletedTasks: React.FC = () => {
  const [currentUser, setCurrentUser] = useState<any>(null);
  const [tasks, setTasks] = useState<Task[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [dateFilter, setDateFilter] = useState<'all' | 'week' | 'month' | 'quarter'>('all');

  useEffect(() => {
    const loadData = async () => {
      try {
        const user = getCurrentUser();
        setCurrentUser(user);
        
        if (user) {
          const userTasks = await getTasksByUser(user.id);
          setTasks(userTasks || []);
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

  const getCompletedTasks = () => {
    return tasks.filter(task => task.status === 'completed');
  };

  const getFilteredTasks = () => {
    let completedTasks = getCompletedTasks();

    // Apply date filter
    const now = new Date();
    if (dateFilter !== 'all') {
      const timeAgo = new Date();
      switch (dateFilter) {
        case 'week':
          timeAgo.setDate(now.getDate() - 7);
          break;
        case 'month':
          timeAgo.setMonth(now.getMonth() - 1);
          break;
        case 'quarter':
          timeAgo.setMonth(now.getMonth() - 3);
          break;
      }
      completedTasks = completedTasks.filter(task => 
        task.completedAt && new Date(task.completedAt) >= timeAgo
      );
    }

    // Apply search filter
    if (searchTerm) {
      completedTasks = completedTasks.filter(task =>
        task.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
        task.description.toLowerCase().includes(searchTerm.toLowerCase())
      );
    }

    return completedTasks.sort((a, b) => 
      new Date(b.completedAt!).getTime() - new Date(a.completedAt!).getTime()
    );
  };

  const handleDelete = async (taskId: string) => {
    if (window.confirm('Are you sure you want to delete this completed task?')) {
      try {
        await deleteTask(taskId);
        setTasks(prev => prev.filter(task => task.id !== taskId));
      } catch (error) {
        console.error('Error deleting task:', error);
        alert('Failed to delete task.');
      }
    }
  };

  const handleExport = () => {
    const completedTasks = getCompletedTasks();
    const csvContent = [
      ['Title', 'Description', 'Priority', 'Assigned By', 'Due Date', 'Completed Date'],
      ...completedTasks.map(task => [
        task.title,
        task.description,
        task.priority,
        task.assignedByName,
        new Date(task.dueDate).toLocaleDateString(),
        task.completedAt ? new Date(task.completedAt).toLocaleDateString() : ''
      ])
    ].map(row => row.join(',')).join('\n');

    const blob = new Blob([csvContent], { type: 'text/csv' });
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `completed-tasks-${new Date().toISOString().split('T')[0]}.csv`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    window.URL.revokeObjectURL(url);
  };

  const getCompletionStats = () => {
    const completedTasks = getCompletedTasks();
    const totalTasks = tasks.length;
    const completionRate = totalTasks > 0 ? Math.round((completedTasks.length / totalTasks) * 100) : 0;
    
    const averageCompletionTime = completedTasks.length > 0 
      ? completedTasks.reduce((acc, task) => {
          const assignedDate = new Date(task.createdAt);
          const completedDate = new Date(task.completedAt!);
          const days = (completedDate.getTime() - assignedDate.getTime()) / (1000 * 60 * 60 * 24);
          return acc + days;
        }, 0) / completedTasks.length
      : 0;

    return {
      totalCompleted: completedTasks.length,
      completionRate,
      averageCompletionTime: Math.round(averageCompletionTime)
    };
  };

  const stats = getCompletionStats();
  const filteredTasks = getFilteredTasks();

  if (loading) {
    return (
      <div className="flex justify-center items-center h-64">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
        <span className="ml-3 text-lg">Loading completed tasks...</span>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="bg-white rounded-lg shadow p-6">
        <div className="flex justify-between items-center">
          <div>
            <h1 className="text-2xl font-bold text-gray-900">Completed Tasks</h1>
            <p className="text-gray-600 mt-1">Archive of all your completed work</p>
          </div>
          <div className="flex items-center space-x-4">
            <button
              onClick={handleExport}
              className="flex items-center px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 transition-colors"
            >
              <Download className="h-4 w-4 mr-2" />
              Export CSV
            </button>
          </div>
        </div>
      </div>



      {/* Filters */}
      <div className="bg-white rounded-lg shadow p-4">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 h-4 w-4" />
            <input
              type="text"
              placeholder="Search completed tasks..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full pl-10 pr-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
          </div>
          <select
            value={dateFilter}
            onChange={(e) => setDateFilter(e.target.value as any)}
            className="px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
          >
            <option value="all">All Time</option>
            <option value="week">Last 7 Days</option>
            <option value="month">Last 30 Days</option>
            <option value="quarter">Last 3 Months</option>
          </select>
          <div className="text-sm text-gray-500 flex items-center justify-end">
            Showing: {filteredTasks.length} of {getCompletedTasks().length} tasks
          </div>
        </div>
      </div>

      {/* Completed Tasks List */}
      <div className="space-y-4">
        {filteredTasks.length === 0 ? (
          <div className="bg-white rounded-lg shadow p-8 text-center">
            <Archive className="h-12 w-12 text-gray-400 mx-auto mb-4" />
            <h3 className="text-lg font-medium text-gray-900 mb-2">No completed tasks found</h3>
            <p className="text-gray-500">
              {searchTerm || dateFilter !== 'all' 
                ? 'Try adjusting your search or date filters'
                : 'You haven\'t completed any tasks yet'
              }
            </p>
          </div>
        ) : (
          filteredTasks.map((task) => (
            <div key={task.id} className="bg-white rounded-lg shadow border border-gray-200">
              <div className="p-6">
                <div className="flex items-start justify-between mb-4">
                  <div className="flex-1">
                    <div className="flex items-center mb-2">
                      <CheckCircle className="h-5 w-5 text-green-500 mr-2" />
                      <h3 className="text-lg font-bold text-gray-900">{task.title}</h3>
                    </div>
                    <p className="text-gray-600">{task.description}</p>
                  </div>
                  <div className="flex flex-col items-end space-y-2 ml-4">
                    <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${
                      task.priority === 'high' ? 'text-red-800 bg-red-100' :
                      task.priority === 'medium' ? 'text-yellow-800 bg-yellow-100' :
                      'text-green-800 bg-green-100'
                    }`}>
                      {task.priority}
                    </span>
                    <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium text-green-800 bg-green-100">
                      <CheckCircle className="h-3 w-3 mr-1" />
                      Completed
                    </span>
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-sm text-gray-500 mb-4">
                  <div className="flex items-center">
                    <User className="h-4 w-4 mr-2" />
                    <span>Assigned by: {task.assignedByName}</span>
                  </div>
                  <div className="flex items-center">
                    <Calendar className="h-4 w-4 mr-2" />
                    <span>Due: {new Date(task.dueDate).toLocaleDateString()}</span>
                  </div>
                  <div className="flex items-center">
                    <Calendar className="h-4 w-4 mr-2" />
                    <span>Completed: {task.completedAt ? new Date(task.completedAt).toLocaleDateString() : 'N/A'}</span>
                  </div>
                </div>

                {/* Completion Timeline */}
                {task.completedAt && (
                  <div className="bg-gray-50 rounded-lg p-4 mb-4">
                    <div className="flex justify-between items-center text-sm">
                      <div className="text-center">
                        <div className="font-medium text-gray-900">Assigned</div>
                        <div className="text-gray-500">{new Date(task.createdAt).toLocaleDateString()}</div>
                      </div>
                      <div className="flex-1 mx-4">
                        <div className="relative">
                          <div className="w-full bg-gray-200 rounded-full h-2">
                            <div className="bg-green-500 h-2 rounded-full"></div>
                          </div>
                        </div>
                      </div>
                      <div className="text-center">
                        <div className="font-medium text-gray-900">Completed</div>
                        <div className="text-gray-500">{new Date(task.completedAt).toLocaleDateString()}</div>
                      </div>
                    </div>
                    <div className="text-center text-sm text-gray-500 mt-2">
                      Completed in {Math.round((new Date(task.completedAt).getTime() - new Date(task.createdAt).getTime()) / (1000 * 60 * 60 * 24))} days
                    </div>
                  </div>
                )}

                {/* Action Buttons */}
                <div className="flex justify-end pt-4 border-t">
                  <button
                    onClick={() => handleDelete(task.id)}
                    className="flex items-center px-3 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700 transition-colors"
                  >
                    <Trash2 className="h-4 w-4 mr-1" />
                    Delete
                  </button>
                </div>
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
};

export default CompletedTasks;