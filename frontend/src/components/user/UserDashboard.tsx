import React, { useState, useEffect } from 'react';
import { CheckSquare, FileText, Clock, Target, Calendar, User, ArrowRight, Ban, Wifi, WifiOff, RefreshCw } from 'lucide-react';
import { getCurrentUser, hasPermission, refreshUserData } from '../../utils/auth';
import { getTasksByUser, getMISEntriesByUser, getLeaveEntriesByUser } from '../../utils/api';
import { useNavigate } from 'react-router-dom';
import { realTimeSync } from '../../utils/realtimeSync';
import ReassignmentHistory from './ReassignmentHistory'; // Add this import

interface Task {
  id: string;
  title: string;
  description: string;
  status: 'pending' | 'in-progress' | 'completed';
  priority: 'low' | 'medium' | 'high';
  dueDate: string;
  assignedByName: string;
}

interface MISEntry {
  id: string;
  date: string;
  services: string;
  description: string;
  hoursWorked: number | string | null;
  clientNames: string[];
}

interface LeaveEntry {
  id: string;
  leaveType: string;
  startDate: string;
  endDate: string;
  leaveDays: number;
  status: 'pending' | 'approved' | 'rejected';
  createdAt: string;
  approvedBy?: string;
}

// Update UserType to be compatible with the User type from auth.ts
interface UserType {
  id: string;
  userId: string;
  name: string;
  email: string;
  mobile?: string;
  role: 'admin' | 'user';
  status: 'active' | 'inactive';
  permissions: {
    canAccessTasks: boolean;
    canAccessMIS: boolean;
    canAccessLeave: boolean;
    canSubmitReports: boolean;
    canViewDashboard: boolean;
  };
  createdAt?: string;
  updatedAt?: string;
}

interface StatItem {
  name: string;
  value: string | number;
  icon: React.ComponentType<any>;
  color: string;
  description: string;
  enabled: boolean;
}

export const UserDashboard: React.FC = () => {
  const [currentUser, setCurrentUser] = useState<UserType | null>(null);
  const [tasks, setTasks] = useState<Task[]>([]);
  const [misEntries, setMisEntries] = useState<MISEntry[]>([]);
  const [leaveEntries, setLeaveEntries] = useState<LeaveEntry[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [isOnline, setIsOnline] = useState<boolean>(false);
  const [refreshing, setRefreshing] = useState<boolean>(false);
  const navigate = useNavigate();

  // Check permissions - these will update in real-time
  const canAccessTasks = hasPermission('canAccessTasks');
  const canAccessMIS = hasPermission('canAccessMIS');
  const canAccessLeave = hasPermission('canAccessLeave');
  const canViewDashboard = hasPermission('canViewDashboard');
  const canSubmitReports = hasPermission('canSubmitReports');

  const parseHoursWorked = (hours: any): number => {
    if (hours === null || hours === undefined) return 0;
    if (typeof hours === 'number') return hours;
    if (typeof hours === 'string') {
      const parsed = parseFloat(hours);
      return isNaN(parsed) ? 0 : parsed;
    }
    return 0;
  };

  const loadDashboardData = async () => {
    try {
      setRefreshing(true);
      const user = getCurrentUser();
      // Convert the User type to UserType by ensuring all required fields exist
      if (user) {
        const userType: UserType = {
          id: user.id,
          userId: user.userId || user.id,
          name: user.name,
          email: user.email,
          mobile: user.mobile || '',
          role: user.role,
          status: user.status,
          permissions: user.permissions,
          createdAt: user.createdAt,
          updatedAt: user.createdAt // Fallback to createdAt if updatedAt doesn't exist
        };
        setCurrentUser(userType);
      }
      
      if (!user) return;

      const [tasksData, misData, leaveData] = await Promise.all([
        getTasksByUser(user.id).catch(() => []),
        getMISEntriesByUser(user.id).catch(() => []),
        getLeaveEntriesByUser(user.id).catch(() => [])
      ]);
      
      setTasks(tasksData || []);
      setMisEntries(misData || []);
      setLeaveEntries(leaveData || []);
      
    } catch (error) {
      console.error('Error loading dashboard:', error);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  useEffect(() => {
    loadDashboardData();

    // Set up real-time listeners
    const handleUserUpdate = (updatedUser: any) => {
      console.log('🔄 UserDashboard: User updated via real-time');
      // Convert to UserType
      const userType: UserType = {
        id: updatedUser.id,
        userId: updatedUser.userId || updatedUser.id,
        name: updatedUser.name,
        email: updatedUser.email,
        mobile: updatedUser.mobile || '',
        role: updatedUser.role,
        status: updatedUser.status,
        permissions: updatedUser.permissions,
        createdAt: updatedUser.createdAt,
        updatedAt: updatedUser.updatedAt || updatedUser.createdAt
      };
      setCurrentUser(userType);
    };

    const handlePermissionsUpdate = (updatedUser: any) => {
      console.log('🔄 UserDashboard: Permissions updated via real-time');
      // Convert to UserType
      const userType: UserType = {
        id: updatedUser.id,
        userId: updatedUser.userId || updatedUser.id,
        name: updatedUser.name,
        email: updatedUser.email,
        mobile: updatedUser.mobile || '',
        role: updatedUser.role,
        status: updatedUser.status,
        permissions: updatedUser.permissions,
        createdAt: updatedUser.createdAt,
        updatedAt: updatedUser.updatedAt || updatedUser.createdAt
      };
      setCurrentUser(userType);
      
      // Use the public showNotification method
      realTimeSync.showNotification('Your permissions have been updated. Page will refresh to apply changes.', 'info');
      
      // Refresh the page after a short delay to apply permission changes
      setTimeout(() => {
        window.location.reload();
      }, 2000);
    };

    realTimeSync.addListener('userUpdate', handleUserUpdate);
    realTimeSync.addListener('permissionsUpdate', handlePermissionsUpdate);

    // Update online status
    setIsOnline(realTimeSync.isConnected);

    // Listen for connection status changes
    const checkConnection = setInterval(() => {
      setIsOnline(realTimeSync.isConnected);
    }, 5000);

    return () => {
      realTimeSync.removeListener('userUpdate', handleUserUpdate);
      realTimeSync.removeListener('permissionsUpdate', handlePermissionsUpdate);
      clearInterval(checkConnection);
    };
  }, []);

  // Statistics
  const completedTasks = tasks.filter(task => task.status === 'completed').length;
  const pendingTasks = tasks.filter(task => task.status === 'pending').length;
  const inProgressTasks = tasks.filter(task => task.status === 'in-progress').length;
  
  const totalHoursWorked = misEntries.reduce((total, entry) => {
    return total + parseHoursWorked(entry.hoursWorked);
  }, 0);
  
  const pendingLeave = leaveEntries.filter(entry => entry.status === 'pending').length;

  // Recent items
  const recentTasks = tasks.slice(0, 3);
  const recentMISEntries = misEntries.slice(-3).reverse();
  const recentLeaveEntries = leaveEntries.slice(-3).reverse();

  // Permission-based statistics
  const stats: StatItem[] = [
    {
      name: 'Total Tasks',
      value: tasks.length,
      icon: CheckSquare,
      color: 'bg-blue-500',
      description: 'Assigned tasks',
      enabled: canAccessTasks
    },
    {
      name: 'In Progress',
      value: inProgressTasks,
      icon: Target,
      color: 'bg-purple-500',
      description: 'Active tasks',
      enabled: canAccessTasks
    },
    {
      name: 'Completed',
      value: completedTasks,
      icon: CheckSquare,
      color: 'bg-green-500',
      description: 'Finished tasks',
      enabled: canAccessTasks
    },
    {
      name: 'Hours Worked',
      value: totalHoursWorked.toFixed(1),
      icon: Clock,
      color: 'bg-orange-500',
      description: 'Total hours',
      enabled: canAccessMIS
    },
    {
      name: 'Pending Leave',
      value: pendingLeave,
      icon: Calendar,
      color: 'bg-yellow-500',
      description: 'Leave requests',
      enabled: canAccessLeave
    }
  ].filter(stat => stat.enabled);

  const getPriorityColor = (priority: Task['priority']): string => {
    switch (priority) {
      case 'high': return 'text-red-600 bg-red-100';
      case 'medium': return 'text-yellow-600 bg-yellow-100';
      case 'low': return 'text-green-600 bg-green-100';
      default: return 'text-gray-600 bg-gray-100';
    }
  };

  const getStatusColor = (status: Task['status']): string => {
    switch (status) {
      case 'completed': return 'text-green-600 bg-green-100';
      case 'in-progress': return 'text-blue-600 bg-blue-100';
      case 'pending': return 'text-gray-600 bg-gray-100';
      default: return 'text-gray-600 bg-gray-100';
    }
  };

  const getLeaveStatusColor = (status: LeaveEntry['status']): string => {
    switch (status) {
      case 'approved': return 'text-green-600 bg-green-100';
      case 'rejected': return 'text-red-600 bg-red-100';
      case 'pending': return 'text-yellow-600 bg-yellow-100';
      default: return 'text-gray-600 bg-gray-100';
    }
  };

  const formatDate = (dateString: string): string => {
    return new Date(dateString).toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric'
    });
  };

  const handleReconnect = (): void => {
    realTimeSync.connect();
    setIsOnline(realTimeSync.isConnected);
  };

  const handleManualRefresh = async (): Promise<void> => {
    await loadDashboardData();
    // Also refresh user data to get latest permissions
    const updatedUser = await refreshUserData();
    if (updatedUser) {
      // Convert to UserType
      const userType: UserType = {
        id: updatedUser.id,
        userId: updatedUser.userId || updatedUser.id,
        name: updatedUser.name,
        email: updatedUser.email,
        mobile: updatedUser.mobile || '',
        role: updatedUser.role,
        status: updatedUser.status,
        permissions: updatedUser.permissions,
        createdAt: updatedUser.createdAt,
        updatedAt: updatedUser.updatedAt || updatedUser.createdAt
      };
      setCurrentUser(userType);
    }
  };

  const handleRefreshPermissions = async (): Promise<void> => {
    setRefreshing(true);
    try {
      const updatedUser = await refreshUserData();
      if (updatedUser) {
        // Convert to UserType
        const userType: UserType = {
          id: updatedUser.id,
          userId: updatedUser.userId || updatedUser.id,
          name: updatedUser.name,
          email: updatedUser.email,
          mobile: updatedUser.mobile || '',
          role: updatedUser.role,
          status: updatedUser.status,
          permissions: updatedUser.permissions,
          createdAt: updatedUser.createdAt,
          updatedAt: updatedUser.updatedAt || updatedUser.createdAt
        };
        setCurrentUser(userType);
        realTimeSync.showNotification('Permissions refreshed successfully', 'info');
      }
    } catch (error) {
      console.error('Error refreshing permissions:', error);
      realTimeSync.showNotification('Failed to refresh permissions', 'error');
    } finally {
      setRefreshing(false);
    }
  };

  if (loading) {
    return (
      <div className="flex justify-center items-center h-64 flex-col">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-500 mb-4"></div>
        <span className="text-lg text-gray-600">Loading dashboard...</span>
        <p className="text-sm text-gray-500 mt-2">Setting up real-time updates</p>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Connection Status & Controls */}
      <div className="">   { /* flex items-center justify-between bg-white p-4 rounded-lg shadow border */ }
        <div className="flex items-center space-x-4">
          {/* <div className={`flex items-center text-sm ${isOnline ? 'text-green-600' : 'text-red-600'}`}>
            {isOnline ? (
              <div className="flex items-center">
                <Wifi className="w-4 h-4 mr-2" />
                <span>Real-time updates active</span>
              </div>
            ) : (
              <button 
                onClick={handleReconnect}
                className="flex items-center hover:underline"
              >
                <WifiOff className="w-4 h-4 mr-2" />
                <span>Updates offline - Click to reconnect</span>
              </button>
            )}
          </div> */}
          
          {/* <button
            onClick={handleRefreshPermissions}
            disabled={refreshing}
            className="flex items-center text-sm text-blue-600 hover:text-blue-800 disabled:opacity-50"
          >
            <RefreshCw className={`w-4 h-4 mr-1 ${refreshing ? 'animate-spin' : ''}`} />
            {refreshing ? 'Refreshing...' : 'Refresh Permissions'}
          </button> */}
        </div>

        {/* <button
          onClick={handleManualRefresh}
          disabled={refreshing}
          className="flex items-center px-3 py-1 bg-blue-100 text-blue-700 rounded-lg hover:bg-blue-200 disabled:opacity-50 text-sm"
        >
          <RefreshCw className={`w-4 h-4 mr-1 ${refreshing ? 'animate-spin' : ''}`} />
          Refresh Data
        </button> */}
      </div>

      {/* Welcome Section with Permission Status */}
      <div className="bg-gradient-to-r from-blue-600 to-blue-800 rounded-lg shadow-lg p-6 text-white">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-bold">Welcome back, {currentUser?.name || 'User'}!</h1>
            <p className="text-blue-100 mt-1">
              {new Date().toLocaleDateString('en-US', { 
                weekday: 'long', 
                year: 'numeric', 
                month: 'long', 
                day: 'numeric' 
              })}
            </p>
            <div className="mt-2 flex items-center space-x-4 text-sm">
              <span className={`inline-flex items-center px-2 py-1 rounded-full text-xs ${currentUser?.status === 'active' ? 'bg-green-500' : 'bg-red-500'}`}>
                {currentUser?.status === 'active' ? 'Active' : 'Inactive'}
              </span>
              <span className="inline-flex items-center px-2 py-1 rounded-full text-xs bg-blue-500">
                {currentUser?.role === 'admin' ? 'Administrator' : 'User'}
              </span>
              {!canViewDashboard && (
                <span className="inline-flex items-center px-2 py-1 rounded-full text-xs bg-red-500">
                  <Ban className="h-3 w-3 mr-1" />
                  Limited Access
                </span>
              )}
            </div>
          </div>
          <div className="w-12 h-12 bg-white bg-opacity-20 rounded-full flex items-center justify-center">
            <User className="h-6 w-6" />
          </div>
        </div>
      </div>

      {/* Permission Alert */}
      {!canViewDashboard && (
        <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-4">
          <div className="flex items-center">
            <Ban className="h-5 w-5 text-yellow-600 mr-2" />
            <div>
              <h3 className="text-sm font-medium text-yellow-800">Limited Access</h3>
              <p className="text-sm text-yellow-700">
                Some features have been disabled by your administrator. Contact admin for full access.
              </p>
            </div>
          </div>
        </div>
      )}

      {/* Statistics Grid - Only show enabled stats */}
      {stats.length > 0 && (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5 gap-4">
          {stats.map((stat, index) => {
            const IconComponent = stat.icon;
            return (
              <div key={stat.name} className="bg-white overflow-hidden shadow rounded-lg border border-gray-200 hover:shadow-md transition-shadow">
                <div className="p-4">
                  <div className="flex items-center">
                    <div className="flex-shrink-0">
                      <IconComponent className={`h-8 w-8 text-white p-2 rounded-lg ${stat.color}`} />
                    </div>
                    <div className="ml-3 flex-1 min-w-0">
                      <dt className="text-sm font-medium text-gray-600 truncate">{stat.name}</dt>
                      <dd className="text-2xl font-bold text-gray-900">{stat.value}</dd>
                      <dd className="text-xs text-gray-500 truncate">{stat.description}</dd>
                    </div>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Main Content Grid with Permission Checks */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Recent Tasks - Only show if user has task access */}
        {canAccessTasks && (
          <div className="bg-white overflow-hidden shadow rounded-lg">
            <div className="p-6">
              <div className="flex items-center justify-between mb-4">
                <h3 className="text-lg font-semibold text-gray-900">Recent Tasks</h3>
                <button 
                  onClick={() => navigate('/user/tasks')}
                  className="text-sm text-blue-600 hover:text-blue-800 flex items-center transition-colors"
                >
                  View All <ArrowRight className="h-4 w-4 ml-1" />
                </button>
              </div>
              <div className="space-y-3">
                {recentTasks.map((task) => (
                  <div key={task.id} className="p-3 bg-gray-50 rounded-lg border border-gray-200 hover:bg-gray-100 transition-colors">
                    <div className="flex justify-between items-start">
                      <div className="flex-1">
                        <h4 className="text-sm font-medium text-gray-900">{task.title}</h4>
                        <p className="text-xs text-gray-500 mt-1 truncate">{task.description}</p>
                      </div>
                      <div className="text-right ml-4">
                        <div className="text-xs text-gray-500">
                          Due: {formatDate(task.dueDate)}
                        </div>
                      </div>
                    </div>
                    <div className="flex items-center space-x-2 mt-2">
                      <span className={`inline-flex items-center px-2 py-1 rounded text-xs font-medium ${getStatusColor(task.status)}`}>
                        {task.status.replace('-', ' ')}
                      </span>
                      <span className={`inline-flex items-center px-2 py-1 rounded text-xs font-medium ${getPriorityColor(task.priority)}`}>
                        {task.priority}
                      </span>
                    </div>
                    {task.assignedByName && (
                      <div className="text-xs text-gray-500 mt-2">
                        Assigned by: {task.assignedByName}
                      </div>
                    )}
                  </div>
                ))}
                {tasks.length === 0 && (
                  <div className="text-center py-6">
                    <CheckSquare className="h-8 w-8 text-gray-300 mx-auto mb-2" />
                    <p className="text-gray-500 text-sm">No tasks assigned</p>
                    <p className="text-xs text-gray-400 mt-1">Tasks from your manager will appear here</p>
                  </div>
                )}
              </div>
            </div>
          </div>
        )}

        {/* Recent MIS Entries - Only show if user has MIS access */}
        {canAccessMIS && (
          <div className="bg-white overflow-hidden shadow rounded-lg">
            <div className="p-6">
              <div className="flex items-center justify-between mb-4">
                <h3 className="text-lg font-semibold text-gray-900">Work Reports</h3>
                <button 
                  onClick={() => navigate('/user/mis-form')}
                  className="text-sm text-blue-600 hover:text-blue-800 flex items-center transition-colors"
                >
                  Submit Report <ArrowRight className="h-4 w-4 ml-1" />
                </button>
              </div>
              <div className="space-y-3">
                {recentMISEntries.map((entry) => (
                  <div key={entry.id} className="p-3 bg-gray-50 rounded-lg border border-gray-200 hover:bg-gray-100 transition-colors">
                    <div className="flex justify-between items-start">
                      <div className="flex-1">
                        <h4 className="text-sm font-medium text-gray-900">
                          {entry.services || 'Daily Report'}
                        </h4>
                        <p className="text-xs text-gray-500 mt-1 line-clamp-2">
                          {entry.description?.substring(0, 80)}...
                        </p>
                      </div>
                      <div className="text-right ml-4">
                        <div className="text-xs text-gray-500">
                          {entry.date ? formatDate(entry.date) : '-'}
                        </div>
                      </div>
                    </div>
                    <div className="flex items-center justify-between mt-2 text-xs text-gray-500">
                      <span>{entry.clientNames?.length || 0} clients</span>
                      <span>{parseHoursWorked(entry.hoursWorked)}h worked</span>
                    </div>
                  </div>
                ))}
                {misEntries.length === 0 && (
                  <div className="text-center py-6">
                    <FileText className="h-8 w-8 text-gray-300 mx-auto mb-2" />
                    <p className="text-gray-500 text-sm">No reports submitted</p>
                    <p className="text-xs text-gray-400 mt-1">Submit your daily work reports</p>
                  </div>
                )}
              </div>
            </div>
          </div>
        )}

        {/* Quick Actions & Leave Status */}
        <div className="space-y-6">
          {/* Quick Actions */}
          <div className="bg-white overflow-hidden shadow rounded-lg">
            <div className="p-6">
              <h3 className="text-lg font-semibold text-gray-900 mb-4">Quick Actions</h3>
              <div className="space-y-3">
                {canAccessTasks && (
                  <button
                    onClick={() => navigate('/user/tasks')}
                    className="w-full flex items-center justify-between p-3 bg-blue-50 text-blue-700 rounded-lg hover:bg-blue-100 transition-colors border border-blue-200"
                  >
                    <span className="font-medium">View My Tasks</span>
                    <CheckSquare className="h-4 w-4" />
                  </button>
                )}
                {canAccessMIS && canSubmitReports && (
                  <button
                    onClick={() => navigate('/user/mis-form')}
                    className="w-full flex items-center justify-between p-3 bg-green-50 text-green-700 rounded-lg hover:bg-green-100 transition-colors border border-green-200"
                  >
                    <span className="font-medium">Submit Daily Report</span>
                    <FileText className="h-4 w-4" />
                  </button>
                )}
                {canAccessLeave && (
                  <button
                    onClick={() => navigate('/user/leave-form')}
                    className="w-full flex items-center justify-between p-3 bg-purple-50 text-purple-700 rounded-lg hover:bg-purple-100 transition-colors border border-purple-200"
                  >
                    <span className="font-medium">Apply for Leave</span>
                    <Calendar className="h-4 w-4" />
                  </button>
                )}
                
                {/* Show disabled actions */}
                {(!canAccessTasks || !canAccessMIS || !canAccessLeave) && (
                  <div className="mt-4 p-3 bg-gray-50 rounded-lg border">
                    <h4 className="text-sm font-medium text-gray-700 mb-2">Disabled Features</h4>
                    <div className="space-y-1 text-xs text-gray-500">
                      {!canAccessTasks && (
                        <div className="flex items-center">
                          <Ban className="h-3 w-3 mr-1 text-red-500" />
                          <span>Task Management</span>
                        </div>
                      )}
                      {!canAccessMIS && (
                        <div className="flex items-center">
                          <Ban className="h-3 w-3 mr-1 text-red-500" />
                          <span>MIS Reports</span>
                        </div>
                      )}
                      {!canAccessLeave && (
                        <div className="flex items-center">
                          <Ban className="h-3 w-3 mr-1 text-red-500" />
                          <span>Leave Management</span>
                        </div>
                      )}
                    </div>
                    <p className="text-xs text-gray-400 mt-2">
                      Contact administrator to enable these features
                    </p>
                  </div>
                )}
              </div>
            </div>
          </div>

          {/* Leave Status - Only show if user has leave access */}
          {canAccessLeave && (
            <div className="bg-white overflow-hidden shadow rounded-lg">
              <div className="p-6">
                <h3 className="text-lg font-semibold text-gray-900 mb-4">Leave Status</h3>
                <div className="space-y-3">
                  {recentLeaveEntries.map((entry) => (
                    <div key={entry.id} className="p-3 bg-gray-50 rounded-lg border border-gray-200 hover:bg-gray-100 transition-colors">
                      <div className="flex justify-between items-start">
                        <div className="flex-1">
                          <h4 className="text-sm font-medium text-gray-900">{entry.leaveType}</h4>
                          <p className="text-xs text-gray-500">
                            {formatDate(entry.startDate)} - {formatDate(entry.endDate)}
                          </p>
                        </div>
                        <span className={`inline-flex items-center px-2 py-1 rounded text-xs font-medium ${getLeaveStatusColor(entry.status)}`}>
                          {entry.status.charAt(0).toUpperCase() + entry.status.slice(1)}
                        </span>
                      </div>
                      <div className="flex items-center justify-between mt-2 text-xs text-gray-500">
                        <span>{entry.leaveDays} day{entry.leaveDays !== 1 ? 's' : ''}</span>
                        <span>Applied: {formatDate(entry.createdAt)}</span>
                      </div>
                      {entry.approvedBy && (
                        <div className="text-xs text-gray-400 mt-1">
                          By: {entry.approvedBy}
                        </div>
                      )}
                    </div>
                  ))}
                  {leaveEntries.length === 0 && (
                    <div className="text-center py-6">
                      <Calendar className="h-8 w-8 text-gray-300 mx-auto mb-2" />
                      <p className="text-gray-500 text-sm">No leave requests</p>
                      <p className="text-xs text-gray-400 mt-1">Apply for leave when needed</p>
                    </div>
                  )}
                </div>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Reassignment History Section */}
      <div className="lg:col-span-2">
        <ReassignmentHistory />
      </div>

      {/* Real-time Updates Info */}
      {/* <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
        <div className="flex items-start">
          <Wifi className="h-5 w-5 text-blue-600 mr-3 mt-0.5" />
          <div>
            <h4 className="text-sm font-medium text-blue-800">Real-time Updates</h4>
            <p className="text-sm text-blue-600 mt-1">
              Your dashboard updates automatically when administrators change your permissions or account status.
              {!isOnline && " Reconnect to enable real-time updates."}
            </p>
          </div>
        </div>
      </div> */}
    </div>
  );
};

export default UserDashboard;