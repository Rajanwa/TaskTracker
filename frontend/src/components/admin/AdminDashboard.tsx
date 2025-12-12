// components/admin/AdminDashboard.tsx - FIXED VERSION
import React, { useState, useEffect } from 'react';
import { 
  Users, 
  CheckSquare, 
  FileText, 
  TrendingUp, 
  AlertCircle, 
  LogOut, 
  RefreshCw, 
  ShieldAlert, 
  Clock, 
  Building2, 
  Target, 
  Award,
  Calendar,
  User,
  Mail
} from 'lucide-react';
import { getAllUsers, getAllTasks, getAllMISEntries } from '../../utils/api';
import { getCurrentUser, logout } from '../../utils/auth';

export const AdminDashboard: React.FC = () => {
  const [users, setUsers] = useState<any[]>([]);
  const [tasks, setTasks] = useState<any[]>([]);
  const [misEntries, setMisEntries] = useState<any[]>([]);
  const [currentUser, setCurrentUser] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string>('');
  const [refreshing, setRefreshing] = useState(false);
  const [misError, setMisError] = useState<string>('');

  // Function to get user name by ID
  const getUserNameById = (userId: string) => {
    if (!userId || !Array.isArray(users)) return 'Unknown User';
    
    const user = users.find(u => u.id === userId || u._id === userId);
    return user ? user.name : 'Unknown User';
  };

  // Function to get user email by ID
  const getUserEmailById = (userId: string) => {
    if (!userId || !Array.isArray(users)) return '';
    
    const user = users.find(u => u.id === userId || u._id === userId);
    return user ? user.email : '';
  };

  // FIXED: Safe function to parse hours worked
  const parseHoursWorked = (hours: any): number => {
    if (hours === null || hours === undefined) return 0;
    if (typeof hours === 'number') return hours;
    if (typeof hours === 'string') {
      const parsed = parseFloat(hours);
      return isNaN(parsed) ? 0 : parsed;
    }
    return 0;
  };

  // FIXED: Safe function to format hours for display
  const formatHoursForDisplay = (hours: any): string => {
    const parsedHours = parseHoursWorked(hours);
    return parsedHours.toFixed(1);
  };

  const fetchData = async (isRefresh = false) => { 
    try {
      if (isRefresh) {
        setRefreshing(true);
      } else {
        setLoading(true);
      }
      setError('');
      setMisError('');
      console.log('Starting data fetch...');
      
      const user = getCurrentUser();
      console.log('Current user:', user);
      setCurrentUser(user);
      
      if (!user) {
        throw new Error('No user found. Please login again.');
      }

      // Fetch users and tasks first
      console.log('Fetching users...');
      const usersData = await getAllUsers();
      console.log('Users data:', usersData);

      console.log('Fetching tasks...');
      const tasksData = await getAllTasks();
      console.log('Tasks data:', tasksData);

      // Then try to fetch MIS entries
      console.log('Fetching MIS entries...');
      let misData: any[] = [];
      try {
        misData = await getAllMISEntries();
        console.log('MIS data received:', misData);
        
        // FIXED: Check for mock data without using .includes on numbers
        const hasMockData = misData.length > 0 && misData.some(entry => 
          (entry.id && typeof entry.id === 'string' && entry.id.includes('mock-')) || 
          (entry.id && typeof entry.id === 'string' && entry.id.includes('1bb1c7a9'))
        );
        
        if (hasMockData) {
          setMisError('Using demo data - MIS system is temporarily unavailable');
        }
      } catch (misError: any) {
        console.warn('MIS entries fetch failed:', misError);
        misData = [];
      }
      
      // Filter users to only include those with role 'user'
      const filteredUsers = Array.isArray(usersData) 
        ? usersData.filter((user: any) => user.role === 'user')
        : [];

      setUsers(filteredUsers);
      setTasks(Array.isArray(tasksData) ? tasksData : []);
      setMisEntries(Array.isArray(misData) ? misData : []);
      
      console.log('Final filtered data:', {
        users: filteredUsers.length,
        tasks: tasksData.length,
        misEntries: misData.length
      });
      
    } catch (error: any) {
      console.error('Error fetching data:', error);
      setError(`Failed to load dashboard data: ${error.message || 'Unknown error'}`);
      
      // Set empty arrays on error to prevent undefined issues
      setUsers([]);
      setTasks([]);
      setMisEntries([]);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  const handleRefresh = () => {
    fetchData(true);
  };

  const handleLogout = () => {
    logout();
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 flex justify-center items-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-500 mx-auto"></div>
          <span className="ml-3 text-lg text-gray-600">Loading dashboard data...</span>
        </div>
      </div>
    );
  }

  // Calculate enhanced MIS statistics with safe parsing
  const totalHoursWorked = misEntries.reduce((total, entry) => total + parseHoursWorked(entry.hoursWorked), 0);
  const uniqueClients = [...new Set(misEntries.flatMap(entry => entry.uniqueClients || []))].length;
  const uniqueServices = [...new Set(misEntries.flatMap(entry => entry.serviceTypes || []))].length;
  const totalServices = misEntries.reduce((total, entry) => total + (entry.totalServices || 1), 0);
  const averageServicesPerEntry = misEntries.length > 0 ? (totalServices / misEntries.length).toFixed(1) : '0';

  // Safe calculations with array checks
  const completedTasks = Array.isArray(tasks) ? tasks.filter((task: any) => task.status === 'completed' || task.completed).length : 0;
  const pendingTasks = Array.isArray(tasks) ? tasks.filter((task: any) => task.status === 'pending' || (!task.completed && !task.status)).length : 0;
  const inProgressTasks = Array.isArray(tasks) ? tasks.filter((task: any) => task.status === 'in-progress' || task.status === 'in_progress').length : 0;

  // Calculate real MIS count
  const realMisCount = misEntries.length;

  const stats = [
    {
      name: 'Total Users',
      value: users.length,
      icon: Users,
      color: 'bg-blue-500',
      bgColor: 'bg-blue-50',
      textColor: 'text-blue-900'
    },
    {
      name: 'Total Tasks',
      value: tasks.length,
      icon: CheckSquare,
      color: 'bg-green-500',
      bgColor: 'bg-green-50',
      textColor: 'text-green-900'
    },
    {
      name: 'MIS Entries',
      value: realMisCount,
      icon: FileText,
      color: misError ? 'bg-yellow-500' : 'bg-purple-500',
      bgColor: misError ? 'bg-yellow-50' : 'bg-purple-50',
      textColor: misError ? 'text-yellow-900' : 'text-purple-900'
    },
    {
      name: 'Completed Tasks',
      value: completedTasks,
      icon: TrendingUp,
      color: 'bg-orange-500',
      bgColor: 'bg-orange-50',
      textColor: 'text-orange-900'
    },
  ];

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Main Content */}
      <div className="max-w-7xl mx-auto py-6 sm:px-6 lg:px-8">
        <div className="px-4 py-6 sm:px-0">
          {error && (
            <div className="mb-6 bg-red-50 border border-red-200 rounded-lg p-4">
              <div className="flex items-center justify-between">
                <div className="flex items-center">
                  <AlertCircle className="h-5 w-5 text-red-400 mr-2" />
                  <span className="text-red-700">{error}</span>
                </div>
                <button
                  onClick={() => setError('')}
                  className="text-red-400 hover:text-red-600"
                >
                  ×
                </button>
              </div>
            </div>
          )}

          {/* MIS Error Warning */}
          {misError && (
            <div className="mb-6 bg-yellow-50 border border-yellow-200 rounded-lg p-4">
              <div className="flex items-center justify-between">
                <div className="flex items-center">
                  <ShieldAlert className="h-5 w-5 text-yellow-400 mr-2" />
                  <span className="text-yellow-700">{misError}</span>
                </div>
                <button
                  onClick={() => setMisError('')}
                  className="text-yellow-400 hover:text-yellow-600"
                >
                  ×
                </button>
              </div>
            </div>
          )}

          {/* Main Stats */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
            {stats.map((stat) => (
              <div key={stat.name} className={`${stat.bgColor} overflow-hidden shadow rounded-lg`}>
                <div className="p-5">
                  <div className="flex items-center">
                    <div className="flex-shrink-0">
                      <stat.icon className={`h-6 w-6 text-white p-1 rounded ${stat.color}`} />
                    </div>
                    <div className="ml-5 w-0 flex-1">
                      <dl>
                        <dt className="text-sm font-medium text-gray-500 truncate">{stat.name}</dt>
                        <dd className={`text-lg font-medium ${stat.textColor}`}>
                          {stat.value}
                          {stat.name === 'MIS Entries' && misError && (
                            <span className="text-xs ml-1">(demo)</span>
                          )}
                        </dd>
                      </dl>
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>

          {/* Task Status Overview & MIS Entries */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {/* Task Status Overview */}
            <div className="bg-white overflow-hidden shadow rounded-lg">
              <div className="px-4 py-5 sm:p-6">
                <h3 className="text-lg leading-6 font-medium text-gray-900">Task Status Overview</h3>
                <div className="mt-5 grid grid-cols-1 md:grid-cols-3 gap-5">
                  <div className="bg-yellow-50 p-4 rounded-lg border border-yellow-200">
                    <div className="text-yellow-800">
                      <div className="text-2xl font-bold">{pendingTasks}</div>
                      <div className="text-sm">Pending Tasks</div>
                    </div>
                  </div>
                  <div className="bg-blue-50 p-4 rounded-lg border border-blue-200">
                    <div className="text-blue-800">
                      <div className="text-2xl font-bold">{inProgressTasks}</div>
                      <div className="text-sm">In Progress</div>
                    </div>
                  </div>
                  <div className="bg-green-50 p-4 rounded-lg border border-green-200">
                    <div className="text-green-800">
                      <div className="text-2xl font-bold">{completedTasks}</div>
                      <div className="text-sm">Completed</div>
                    </div>
                  </div>
                </div>
              </div>
            </div>

            {/* Recent MIS Entries */}
            <div className="bg-white overflow-hidden shadow rounded-lg">
              <div className="px-4 py-5 sm:p-6">
                <div className="flex items-center justify-between mb-4">
                  <h3 className="text-lg leading-6 font-medium text-gray-900">Recent MIS Entries</h3>
                  {misError && (
                    <span className="text-xs bg-yellow-100 text-yellow-800 px-2 py-1 rounded-full">
                      Demo Data
                    </span>
                  )}
                </div>
                <div className="space-y-4 max-h-96 overflow-y-auto">
                  {misEntries.slice(0, 5).map((entry: any) => {
                    // Get user information from the entry
                    const userName = entry.userName || 
                                   entry.user?.name || 
                                   (entry.userId ? getUserNameById(entry.userId) : 'Unknown User');
                    
                    const userEmail = entry.user?.email || 
                                    (entry.userId ? getUserEmailById(entry.userId) : '');

                    // FIXED: Safe hours calculation
                    const hoursWorked = parseHoursWorked(entry.hoursWorked);
                    const formattedHours = formatHoursForDisplay(hoursWorked);

                    return (
                      <div key={entry.id} className="p-4 rounded-lg border bg-gray-50 border-gray-200">
                        {/* Entry Header */}
                        <div className="flex items-center justify-between mb-3">
                          <div className="flex items-center space-x-3">
                            <div className="flex-1 min-w-0">
                              <div className="font-medium text-gray-900 truncate flex items-center">
                                <User className="h-4 w-4 mr-2 text-gray-400" />
                                {userName}
                              </div>
                              <div className="text-sm text-gray-500 flex items-center mt-1">
                                <Calendar className="h-3 w-3 mr-1" />
                                {entry.date ? new Date(entry.date).toLocaleDateString('en-US', {
                                  year: 'numeric',
                                  month: 'short',
                                  day: 'numeric'
                                }) : 'No date'}
                              </div>
                              {userEmail && (
                                <div className="text-xs text-gray-400 mt-1 flex items-center">
                                  <Mail className="h-3 w-3 mr-1" />
                                  {userEmail}
                                </div>
                              )}
                            </div>
                          </div>
                          <div className="flex items-center space-x-4 text-sm text-gray-500">
                            <div className="flex items-center">
                              <FileText className="h-4 w-4 mr-1" />
                              {entry.totalServices || 1} service{entry.totalServices !== 1 ? 's' : ''}
                            </div>
                            <div className="flex items-center">
                              <Clock className="h-4 w-4 mr-1" />
                              {/* FIXED: Use safe formatted hours */}
                              {formattedHours}h
                            </div>
                          </div>
                        </div>

                        {/* Services Summary */}
                        {(entry.services || entry.serviceDescription) && (
                          <div className="mb-3">
                            <div className="text-sm font-medium text-gray-700 mb-2">Services Provided:</div>
                            <div className="text-sm text-gray-600 line-clamp-2">
                              {entry.services || entry.serviceDescription}
                            </div>
                          </div>
                        )}

                        {/* Detailed Service Items */}
                        {entry.serviceItems && entry.serviceItems.length > 0 && (
                          <div className="mb-3">
                            <div className="text-sm font-medium text-gray-700 mb-2">Details:</div>
                            <div className="space-y-2">
                              {entry.serviceItems.slice(0, 2).map((service: any, index: number) => (
                                <div key={index} className="text-sm bg-white p-2 rounded border">
                                  <div className="font-medium text-gray-800">{service.client}</div>
                                  <div className="text-gray-600">{service.service} - {service.work}</div>
                                  <div className="text-xs text-gray-500">Duration: {service.duration}</div>
                                </div>
                              ))}
                              {entry.serviceItems.length > 2 && (
                                <div className="text-xs text-gray-500 text-center">
                                  +{entry.serviceItems.length - 2} more service{entry.serviceItems.length - 2 !== 1 ? 's' : ''}
                                </div>
                              )}
                            </div>
                          </div>
                        )}

                        {/* Achievements & Challenges */}
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-3 text-sm">
                          {entry.achievements && (
                            <div>
                              <div className="font-medium text-green-700 flex items-center">
                                <Award className="h-3 w-3 mr-1" />
                                Achievements:
                              </div>
                              <div className="text-green-600 mt-1 line-clamp-2">{entry.achievements}</div>
                            </div>
                          )}
                          {entry.challenges && (
                            <div>
                              <div className="font-medium text-orange-700 flex items-center">
                                <Target className="h-3 w-3 mr-1" />
                                Challenges:
                              </div>
                              <div className="text-orange-600 mt-1 line-clamp-2">{entry.challenges}</div>
                            </div>
                          )}
                        </div>

                        {/* Clients List */}
                        {entry.uniqueClients && entry.uniqueClients.length > 0 && (
                          <div className="mt-3">
                            <div className="text-xs font-medium text-gray-500 mb-1">Clients:</div>
                            <div className="flex flex-wrap gap-1">
                              {entry.uniqueClients.slice(0, 3).map((client: string, index: number) => (
                                <span key={index} className="inline-flex items-center px-2 py-1 rounded-full text-xs font-medium bg-blue-100 text-blue-800">
                                  <Building2 className="h-3 w-3 mr-1" />
                                  {client}
                                </span>
                              ))}
                              {entry.uniqueClients.length > 3 && (
                                <span className="inline-flex items-center px-2 py-1 rounded-full text-xs font-medium bg-gray-100 text-gray-800">
                                  +{entry.uniqueClients.length - 3} more
                                </span>
                              )}
                            </div>
                          </div>
                        )}
                      </div>
                    );
                  })}
                  {misEntries.length === 0 && !misError && (
                    <div className="text-center py-8 text-gray-500">
                      <FileText className="h-12 w-12 mx-auto text-gray-400 mb-3" />
                      <p className="text-lg font-medium">No MIS entries available</p>
                      <p className="text-sm mt-1">MIS entries will appear here when users submit their reports</p>
                    </div>
                  )}
                  {misEntries.length === 0 && misError && (
                    <div className="text-center py-8 text-gray-500">
                      <FileText className="h-12 w-12 mx-auto text-gray-400 mb-3" />
                      <p className="text-lg font-medium">No MIS data available</p>
                      <p className="text-sm mt-1">MIS system is currently unavailable</p>
                    </div>
                  )}
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};