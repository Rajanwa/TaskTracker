// components/tasks/TaskProgress.tsx
import React, { useState, useEffect } from 'react';
import { CheckCircle, Clock, AlertCircle, TrendingUp, Calendar, Target } from 'lucide-react';
import { getCurrentUser } from '../../../utils/auth';
import { getTasksByUser } from '../../../utils/api';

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

export const TaskProgress: React.FC = () => {
  const [currentUser, setCurrentUser] = useState<any>(null);
  const [tasks, setTasks] = useState<Task[]>([]);
  const [loading, setLoading] = useState(true);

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

  // Calculate progress statistics
  const totalTasks = tasks.length;
  const completedTasks = tasks.filter(task => task.status === 'completed').length;
  const inProgressTasks = tasks.filter(task => task.status === 'in-progress').length;
  const pendingTasks = tasks.filter(task => task.status === 'pending').length;
  
  const completionRate = totalTasks > 0 ? Math.round((completedTasks / totalTasks) * 100) : 0;
  
  // Overdue tasks (due date passed and not completed)
  const overdueTasks = tasks.filter(task => 
    new Date(task.dueDate) < new Date() && task.status !== 'completed'
  ).length;

  // Tasks due today
  const today = new Date().toDateString();
  const dueTodayTasks = tasks.filter(task => 
    new Date(task.dueDate).toDateString() === today && task.status !== 'completed'
  ).length;

  const getPriorityStats = (priority: Task['priority']) => {
    const priorityTasks = tasks.filter(task => task.priority === priority);
    const completed = priorityTasks.filter(task => task.status === 'completed').length;
    return {
      total: priorityTasks.length,
      completed,
      percentage: priorityTasks.length > 0 ? Math.round((completed / priorityTasks.length) * 100) : 0
    };
  };

  const highPriorityStats = getPriorityStats('high');
  const mediumPriorityStats = getPriorityStats('medium');
  const lowPriorityStats = getPriorityStats('low');

  if (loading) {
    return (
      <div className="flex justify-center items-center h-64">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
        <span className="ml-3 text-lg">Loading progress data...</span>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="bg-white rounded-lg shadow p-6">
        <div className="flex justify-between items-center">
          <div>
            <h1 className="text-2xl font-bold text-gray-900">Task Progress</h1>
            <p className="text-gray-600 mt-1">Track your task completion and performance</p>
          </div>
          <div className="text-right">
            <div className="text-2xl font-bold text-blue-600">{completionRate}%</div>
            <div className="text-sm text-gray-500">Overall Completion</div>
          </div>
        </div>
      </div>

      {/* Progress Overview */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {/* Completion Rate */}
        <div className="bg-white rounded-lg shadow p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-600">Completion Rate</p>
              <p className="text-2xl font-bold text-gray-900 mt-1">{completionRate}%</p>
            </div>
            <TrendingUp className="h-8 w-8 text-green-500" />
          </div>
          <div className="mt-4">
            <div className="w-full bg-gray-200 rounded-full h-2">
              <div 
                className="bg-green-500 h-2 rounded-full transition-all duration-300"
                style={{ width: `${completionRate}%` }}
              ></div>
            </div>
          </div>
        </div>

        {/* Total Tasks */}
        <div className="bg-white rounded-lg shadow p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-600">Total Tasks</p>
              <p className="text-2xl font-bold text-gray-900 mt-1">{totalTasks}</p>
            </div>
            <Target className="h-8 w-8 text-blue-500" />
          </div>
          <div className="mt-2 text-sm text-gray-500">
            {completedTasks} completed • {inProgressTasks} in progress
          </div>
        </div>

        {/* Due Today */}
        <div className="bg-white rounded-lg shadow p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-600">Due Today</p>
              <p className="text-2xl font-bold text-gray-900 mt-1">{dueTodayTasks}</p>
            </div>
            <Calendar className="h-8 w-8 text-orange-500" />
          </div>
          <div className="mt-2 text-sm text-gray-500">
            Tasks due today
          </div>
        </div>

        {/* Overdue */}
        <div className="bg-white rounded-lg shadow p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-600">Overdue</p>
              <p className="text-2xl font-bold text-gray-900 mt-1">{overdueTasks}</p>
            </div>
            <AlertCircle className="h-8 w-8 text-red-500" />
          </div>
          <div className="mt-2 text-sm text-gray-500">
            Past due date
          </div>
        </div>
      </div>

      {/* Status Breakdown */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Status Distribution */}
        <div className="bg-white rounded-lg shadow p-6 lg:col-span-2">
          <h3 className="text-lg font-semibold text-gray-900 mb-4">Task Status Distribution</h3>
          <div className="space-y-4">
            {[
              { status: 'Completed', count: completedTasks, color: 'bg-green-500', icon: CheckCircle },
              { status: 'In Progress', count: inProgressTasks, color: 'bg-blue-500', icon: Clock },
              { status: 'Pending', count: pendingTasks, color: 'bg-gray-500', icon: AlertCircle },
            ].map((item) => (
              <div key={item.status} className="flex items-center justify-between">
                <div className="flex items-center">
                  <item.icon className={`h-5 w-5 ${item.color.replace('bg-', 'text-')} mr-3`} />
                  <span className="text-sm font-medium text-gray-700">{item.status}</span>
                </div>
                <div className="flex items-center space-x-3">
                  <span className="text-sm font-bold text-gray-900">{item.count}</span>
                  <div className="w-32 bg-gray-200 rounded-full h-2">
                    <div 
                      className={`${item.color} h-2 rounded-full transition-all duration-300`}
                      style={{ width: totalTasks > 0 ? `${(item.count / totalTasks) * 100}%` : '0%' }}
                    ></div>
                  </div>
                  <span className="text-sm text-gray-500 w-10 text-right">
                    {totalTasks > 0 ? Math.round((item.count / totalTasks) * 100) : 0}%
                  </span>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Priority Progress */}
        <div className="bg-white rounded-lg shadow p-6">
          <h3 className="text-lg font-semibold text-gray-900 mb-4">Priority Progress</h3>
          <div className="space-y-6">
            {[
              { priority: 'High', stats: highPriorityStats, color: 'bg-red-500' },
              { priority: 'Medium', stats: mediumPriorityStats, color: 'bg-yellow-500' },
              { priority: 'Low', stats: lowPriorityStats, color: 'bg-green-500' },
            ].map((item) => (
              <div key={item.priority}>
                <div className="flex justify-between items-center mb-2">
                  <span className="text-sm font-medium text-gray-700">{item.priority}</span>
                  <span className="text-sm text-gray-500">
                    {item.stats.completed}/{item.stats.total}
                  </span>
                </div>
                <div className="w-full bg-gray-200 rounded-full h-2">
                  <div 
                    className={`${item.color} h-2 rounded-full transition-all duration-300`}
                    style={{ width: `${item.stats.percentage}%` }}
                  ></div>
                </div>
                <div className="text-right text-xs text-gray-500 mt-1">
                  {item.stats.percentage}% complete
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Recent Activity */}
      <div className="bg-white rounded-lg shadow p-6">
        <h3 className="text-lg font-semibold text-gray-900 mb-4">Recent Completions</h3>
        <div className="space-y-3">
          {tasks
            .filter(task => task.status === 'completed' && task.completedAt)
            .sort((a, b) => new Date(b.completedAt!).getTime() - new Date(a.completedAt!).getTime())
            .slice(0, 5)
            .map((task) => (
              <div key={task.id} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                <div className="flex items-center">
                  <CheckCircle className="h-5 w-5 text-green-500 mr-3" />
                  <div>
                    <p className="font-medium text-gray-900">{task.title}</p>
                    <p className="text-sm text-gray-500">
                      Completed on {new Date(task.completedAt!).toLocaleDateString()}
                    </p>
                  </div>
                </div>
                <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${
                  task.priority === 'high' ? 'text-red-800 bg-red-100' :
                  task.priority === 'medium' ? 'text-yellow-800 bg-yellow-100' :
                  'text-green-800 bg-green-100'
                }`}>
                  {task.priority}
                </span>
              </div>
            ))}
          {tasks.filter(task => task.status === 'completed').length === 0 && (
            <div className="text-center py-4 text-gray-500">
              No completed tasks yet
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default TaskProgress;