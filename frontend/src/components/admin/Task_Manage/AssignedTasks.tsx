import React, { useState, useEffect } from 'react';
import { Edit2, Trash2, User, Calendar, Search, RefreshCw, Clock, Repeat, Building, ChevronDown } from 'lucide-react';
import { getAllUsers, getAllTasks, saveTask, deleteTask, generateRecurringTasks, getAllParties } from '../../../utils/api';
import { getCurrentUser } from '../../../utils/auth';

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

interface UserType {
  id: string;
  user_id: string;
  name: string;
  email: string;
  mobile: string;
  role: string;
}

interface FrequencyOption {
  value: Task['frequency'];
  label: string;
}

interface ClientEntity {
  id: number;
  name: string;
}

const frequencyOptions: FrequencyOption[] = [
  { value: 'one_time', label: 'One Time' },
  { value: 'minutely', label: 'Every Minute' },
  { value: 'hourly', label: 'Every Hour' },
  { value: 'daily', label: 'Daily' },
  { value: 'weekly', label: 'Weekly' },
  { value: 'monthly', label: 'Monthly' },
  { value: 'half_year', label: 'Half Yearly' },
  { value: 'yearly', label: 'Yearly' }
];

interface FrequencyStats {
  minutely: number;
  hourly: number;
  daily: number;
  weekly: number;
  monthly: number;
  half_year: number;
  yearly: number;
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

// Helper function to convert dd/mm/yyyy to ISO string for form submission
const formatDateToISO = (dateString: string): string => {
  if (!dateString) return '';
  
  try {
    const [day, month, year] = dateString.split('/');
    const date = new Date(parseInt(year), parseInt(month) - 1, parseInt(day));
    return date.toISOString().split('T')[0];
  } catch (error) {
    console.error('Error parsing date:', error);
    return dateString;
  }
};

// Helper function to format for input type="date" (yyyy-mm-dd)
const formatDateForInput = (dateString: string): string => {
  if (!dateString) return '';
  
  try {
    const date = new Date(dateString);
    if (isNaN(date.getTime())) return '';
    
    const year = date.getFullYear();
    const month = (date.getMonth() + 1).toString().padStart(2, '0');
    const day = date.getDate().toString().padStart(2, '0');
    
    return `${year}-${month}-${day}`;
  } catch (error) {
    console.error('Error formatting date for input:', error);
    return '';
  }
};

// Helper function to format date with time if needed
const formatDateTime = (dateString: string): string => {
  if (!dateString) return '';
  
  try {
    const date = new Date(dateString);
    if (isNaN(date.getTime())) return '';
    
    const day = date.getDate().toString().padStart(2, '0');
    const month = (date.getMonth() + 1).toString().padStart(2, '0');
    const year = date.getFullYear();
    const hours = date.getHours().toString().padStart(2, '0');
    const minutes = date.getMinutes().toString().padStart(2, '0');
    
    return `${day}/${month}/${year} ${hours}:${minutes}`;
  } catch (error) {
    console.error('Error formatting date time:', error);
    return '';
  }
};

const AssignedTasks: React.FC = () => {
  const [tasks, setTasks] = useState<Task[]>([]);
  const [users, setUsers] = useState<UserType[]>([]);
  const [parties, setParties] = useState<string[]>([]);
  const [showModal, setShowModal] = useState(false);
  const [editingTask, setEditingTask] = useState<Task | null>(null);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState<string>('all');
  const [priorityFilter, setPriorityFilter] = useState<string>('all');
  const [frequencyFilter, setFrequencyFilter] = useState<string>('all');
  const [currentUser, setCurrentUser] = useState<any>(null);
  const [generatingTasks, setGeneratingTasks] = useState(false);
  const [recurringTasks, setRecurringTasks] = useState<Task[]>([]);
  const [saveError, setSaveError] = useState<string | null>(null);
  const [showCustomParty, setShowCustomParty] = useState(false);
  const [customParty, setCustomParty] = useState('');

  // Client entities state
  const [clientEntities, setClientEntities] = useState<ClientEntity[]>([]);
  const [filteredClientEntities, setFilteredClientEntities] = useState<ClientEntity[]>([]);
  const [clientSearchTerm, setClientSearchTerm] = useState('');
  const [showClientDropdown, setShowClientDropdown] = useState(false);
  const [loadingClientEntities, setLoadingClientEntities] = useState(false);

  const [formData, setFormData] = useState({
    title: '',
    description: '',
    party_name: '',
    assignedTo: '',
    priority: 'medium' as Task['priority'],
    dueDate: '',
    frequency: 'one_time' as Task['frequency']
  });

  useEffect(() => {
    const user = getCurrentUser();
    setCurrentUser(user);
  }, []);

  useEffect(() => {
    fetchParties();
  }, []);

  const fetchParties = async () => {
    try {
      const allParties = await getAllParties();
      setParties(allParties);
    } catch (error) {
      console.error('Error fetching parties:', error);
    }
  };

  // Fetch all names from work panel databases
  const fetchClientEntities = async () => {
    try {
      setLoadingClientEntities(true);
      console.log('🔄 Fetching names from work panel databases...');

      // Get current user and company
      const user = getCurrentUser();
      const company = getCurrentCompany();
      const token = localStorage.getItem('token');

      if (!company || !token) {
        console.error('❌ Missing company or token');
        setClientEntities([]);
        setFilteredClientEntities([]);
        return;
      }

      console.log('📋 Company info:', {
        companyName: company.name,
        databaseName: company.databaseName
      });

      // Use the existing apiCall function instead of fetch directly
      const result = await fetch('http://tasktracker.claud/api/work-panel/clients/all', {
        method: 'GET',
        headers: {
          'Authorization': `Bearer ${token}`,
          'X-Company-Database': company.databaseName,
          'Content-Type': 'application/json'
        }
      });

      if (!result.ok) {
        throw new Error(`Failed to fetch names: ${result.status} ${result.statusText}`);
      }

      const response = await result.json();

      console.log('📊 API Response:', response);

      if (response.success && response.data) {
        // Transform the data to match ClientEntity interface
        const entities = response.data.map((item: any) => ({
          id: item.id || 0,
          name: item.name || ''
        }));

        console.log(`✅ Loaded ${entities.length} unique names from work panel`);
        setClientEntities(entities);
        setFilteredClientEntities(entities);

        // Also add these to parties array for the dropdown
        const partyNames = entities.map((e: { name: any; }) => e.name);
        const uniqueParties = [...new Set([...parties, ...partyNames])];
        setParties(uniqueParties);
      } else {
        console.error('❌ API error:', response.error);
        setClientEntities([]);
        setFilteredClientEntities([]);
      }
    } catch (error) {
      console.error('❌ Error fetching names:', error);
      setClientEntities([]);
      setFilteredClientEntities([]);

      // Fallback to existing parties for demo
      console.log('⚠️ Using fallback parties data');
      const fallbackParties = [
        'ABC Corporation',
        'XYZ Ltd.',
        'Global Tech Solutions',
        'Innovate Enterprises',
        'Prime Services'
      ];

      const entities = fallbackParties.map((name, index) => ({
        id: index + 1,
        name: name
      }));

      setClientEntities(entities);
      setFilteredClientEntities(entities);
    } finally {
      setLoadingClientEntities(false);
    }
  };

  // Helper function to get current company
  const getCurrentCompany = () => {
    try {
      const company = localStorage.getItem('selectedCompany');
      if (company) {
        return JSON.parse(company);
      }

      // Fallback for development
      console.warn('⚠️ No company selected, using fallback');
      return {
        name: 'Demo Company',
        databaseName: 'demo_company_db',
        id: 1
      };
    } catch (error) {
      console.error('Error parsing company data:', error);
      return null;
    }
  };

  const fetchData = async () => {
    try {
      setLoading(true);
      console.log('=== STARTING DATA FETCH ===');

      // Fetch users
      const usersData = await getAllUsers();
      const transformedUsers = Array.isArray(usersData)
        ? usersData.map(user => ({
          id: user.id.toString(),
          user_id: user.user_id || '',
          name: user.name || 'Unknown User',
          email: user.email || '',
          mobile: user.mobile || '',
          role: user.role || 'user'
        }))
        : [];

      setUsers(transformedUsers);

      // Fetch parties
      const partiesData = await getAllParties();
      setParties(partiesData);

      // Fetch client entities from work panel
      await fetchClientEntities();

      // Fetch tasks
      const tasksData = await getAllTasks();
      const transformedTasks = Array.isArray(tasksData)
        ? tasksData.map(task => ({
          id: task.id.toString(),
          title: task.title || 'Untitled Task',
          description: task.description || 'No description',
          party_name: task.party_name || '',
          assignedTo: task.assignedTo?.toString() || '',
          assignedBy: task.assignedBy?.toString() || '',
          assignedByName: task.assignedByName || 'Unknown',
          priority: task.priority || 'medium',
          status: task.status || 'pending',
          dueDate: task.dueDate || new Date().toISOString(),
          frequency: task.frequency || 'one_time',
          next_occurrence: task.next_occurrence || '',
          is_recurring: task.is_recurring || false,
          parent_task_id: task.parent_task_id || '',
          createdAt: task.createdAt || new Date().toISOString(),
          completedAt: task.completedAt || '',
          assignedUserName: task.assignedUserName || 'Unknown User'
        }))
        : [];

      setTasks(transformedTasks);

      // Load recurring tasks
      const recurring = transformedTasks.filter(task => task.is_recurring && task.parent_task_id === task.id);
      setRecurringTasks(recurring);

    } catch (error) {
      console.error('Error fetching data:', error);
      setUsers([]);
      setParties([]);
      setTasks([]);
      setRecurringTasks([]);
      setClientEntities([]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  const resetForm = () => {
    setFormData({
      title: '',
      description: '',
      party_name: '',
      assignedTo: '',
      priority: 'medium',
      dueDate: '',
      frequency: 'one_time'
    });
    setEditingTask(null);
    setSaveError(null);
    setShowCustomParty(false);
    setCustomParty('');
    setShowClientDropdown(false);
    setClientSearchTerm('');
  };

  const handleEdit = (task: Task) => {
    setEditingTask(task);

    // Format due date for input field
    const dueDateValue = task.dueDate ? formatDateForInput(task.dueDate) : '';

    setFormData({
      title: task.title || '',
      description: task.description || '',
      party_name: task.party_name || '',
      assignedTo: task.assignedTo || '',
      priority: task.priority || 'medium',
      dueDate: dueDateValue,
      frequency: task.frequency || 'one_time'
    });
    setShowModal(true);
    setSaveError(null);
    setShowCustomParty(false);
    setCustomParty('');
    setShowClientDropdown(false);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaveError(null);

    if (!formData.title || !formData.description || !formData.assignedTo || !formData.dueDate) {
      setSaveError('Please fill in all required fields');
      return;
    }

    // Convert dueDate to ISO string for database storage
    const formattedDueDate = formData.dueDate ? formatDateToISO(formData.dueDate) : '';

    // Get final party name
    let finalPartyName = formData.party_name;
    if (showCustomParty && customParty.trim()) {
      finalPartyName = customParty.trim();
    }

    const taskData: any = {
      id: editingTask?.id || '',
      title: formData.title,
      description: formData.description,
      party_name: finalPartyName || null,
      assignedTo: formData.assignedTo,
      priority: formData.priority,
      frequency: formData.frequency,
      status: editingTask?.status || 'pending',
      dueDate: formattedDueDate,
      is_recurring: formData.frequency !== 'one_time',
      parent_task_id: editingTask?.parent_task_id || null
    };

    if (!editingTask) {
      taskData.assignedBy = currentUser?.id || '';
      taskData.assignedByName = currentUser?.name || 'Admin';
    }

    try {
      const taskId = await saveTask(taskData);
      await fetchData();
      setShowModal(false);
      resetForm();

      if (formData.frequency !== 'one_time' && !editingTask) {
        alert('✅ Recurring task pattern created successfully!');
      } else {
        alert(editingTask ? 'Task updated successfully!' : 'Task created successfully!');
      }
    } catch (error: any) {
      console.error('Error saving task:', error);
      setSaveError(`Error saving task: ${error.message}`);
    }
  };

  const handleDelete = async (taskId: string) => {
    if (window.confirm('Are you sure you want to delete this task?')) {
      try {
        await deleteTask(taskId);
        await fetchData();
        alert('Task deleted successfully!');
      } catch (error: any) {
        console.error('Error deleting task:', error);
        alert(`Error deleting task: ${error.message}`);
      }
    }
  };

  const updateTaskStatus = async (taskId: string, status: Task['status']) => {
    const taskToUpdate = tasks.find(task => task.id === taskId);
    if (taskToUpdate) {
      // Keep dueDate as is, just update status
      const updatedTask: any = {
        ...taskToUpdate,
        status: status || 'pending',
        completedAt: status === 'completed' ? new Date().toISOString().split('T')[0] : '',
      };

      try {
        await saveTask(updatedTask);
        await fetchData();
      } catch (error: any) {
        console.error('Error updating task status:', error);
        alert(`Error updating task status: ${error.message}`);
      }
    }
  };

  const handleManualGenerate = async () => {
    try {
      setGeneratingTasks(true);
      const result = await generateRecurringTasks();
      alert(result.message);
      await fetchData();
    } catch (error: any) {
      alert(`Error generating tasks: ${error.message}`);
    } finally {
      setGeneratingTasks(false);
    }
  };

  const getPriorityColor = (priority: Task['priority'] = 'medium') => {
    switch (priority) {
      case 'high': return 'text-red-800 bg-red-100';
      case 'medium': return 'text-yellow-800 bg-yellow-100';
      case 'low': return 'text-green-800 bg-green-100';
      default: return 'text-gray-800 bg-gray-100';
    }
  };

  const getStatusColor = (status: Task['status'] = 'pending') => {
    switch (status) {
      case 'completed': return 'text-green-800 bg-green-100';
      case 'in-progress': return 'text-blue-800 bg-blue-100';
      case 'pending': return 'text-gray-800 bg-gray-100';
      default: return 'text-gray-800 bg-gray-100';
    }
  };

  const getFrequencyColor = (frequency: Task['frequency'] = 'one_time') => {
    switch (frequency) {
      case 'minutely': return 'text-indigo-800 bg-indigo-100';
      case 'hourly': return 'text-cyan-800 bg-cyan-100';
      case 'daily': return 'text-blue-800 bg-blue-100';
      case 'weekly': return 'text-green-800 bg-green-100';
      case 'monthly': return 'text-purple-800 bg-purple-100';
      case 'half_year': return 'text-orange-800 bg-orange-100';
      case 'yearly': return 'text-red-800 bg-red-100';
      default: return 'text-gray-800 bg-gray-100';
    }
  };

  const getStatusText = (status: Task['status'] = 'pending') => {
    switch (status) {
      case 'completed': return 'Completed';
      case 'in-progress': return 'In Progress';
      case 'pending': return 'Pending';
      default: return status;
    }
  };

  const getFrequencyText = (frequency: Task['frequency'] = 'one_time') => {
    switch (frequency) {
      case 'one_time': return 'One Time';
      case 'minutely': return 'Every Minute';
      case 'hourly': return 'Every Hour';
      case 'daily': return 'Daily';
      case 'weekly': return 'Weekly';
      case 'monthly': return 'Monthly';
      case 'half_year': return 'Half Yearly';
      case 'yearly': return 'Yearly';
      default: return frequency;
    }
  };

  const getAssignedUserName = (userId: string) => {
    const user = users.find(u => u.id === userId);
    return user ? user.name : 'Unknown User';
  };

  const getAssignedByUserName = (userId: string) => {
    if (userId === currentUser?.id) return 'You';
    const user = users.find(u => u.id === userId);
    return user ? user.name : 'Unknown';
  };

  const filteredTasks = tasks.filter(task => {
    const taskTitle = task.title || '';
    const taskDescription = task.description || '';
    const taskPartyName = task.party_name || '';
    const assignedUserName = getAssignedUserName(task.assignedTo);

    const matchesSearch = taskTitle.toLowerCase().includes(searchTerm.toLowerCase()) ||
      taskDescription.toLowerCase().includes(searchTerm.toLowerCase()) ||
      taskPartyName.toLowerCase().includes(searchTerm.toLowerCase()) ||
      assignedUserName.toLowerCase().includes(searchTerm.toLowerCase());

    const matchesStatus = statusFilter === 'all' || task.status === statusFilter;
    const matchesPriority = priorityFilter === 'all' || task.priority === priorityFilter;
    const matchesFrequency = frequencyFilter === 'all' || task.frequency === frequencyFilter;

    return matchesSearch && matchesStatus && matchesPriority && matchesFrequency;
  });

  const pendingTasks = tasks.filter(task => task.status === 'pending').length;
  const inProgressTasks = tasks.filter(task => task.status === 'in-progress').length;
  const completedTasks = tasks.filter(task => task.status === 'completed').length;
  const recurringTasksCount = recurringTasks.length;

  const frequencyStats: FrequencyStats = {
    minutely: tasks.filter(task => task.frequency === 'minutely' && task.is_recurring).length,
    hourly: tasks.filter(task => task.frequency === 'hourly' && task.is_recurring).length,
    daily: tasks.filter(task => task.frequency === 'daily' && task.is_recurring).length,
    weekly: tasks.filter(task => task.frequency === 'weekly' && task.is_recurring).length,
    monthly: tasks.filter(task => task.frequency === 'monthly' && task.is_recurring).length,
    half_year: tasks.filter(task => task.frequency === 'half_year' && task.is_recurring).length,
    yearly: tasks.filter(task => task.frequency === 'yearly' && task.is_recurring).length,
  };

  if (loading) {
    return (
      <div className="flex justify-center items-center h-64 flex-col">
        <RefreshCw className="h-8 w-8 animate-spin text-blue-500 mb-2" />
        <div>Loading tasks and users...</div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex justify-between items-center">
        <div>
          <h2 className="text-xl font-bold text-gray-900">All Assigned Tasks</h2>
          <div className="text-sm text-gray-500 mt-1">
            Total tasks: {tasks.length} | Recurring patterns: {recurringTasksCount}
          </div>
        </div>
        <div className="flex space-x-2">
          {recurringTasksCount > 0 && (
            <button
              onClick={handleManualGenerate}
              disabled={generatingTasks}
              className="flex items-center px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 disabled:bg-green-400 transition-colors"
            >
              <Repeat className="h-4 w-4 mr-2" />
              {generatingTasks ? 'Generating...' : 'Generate Tasks'}
            </button>
          )}
        </div>
      </div>

      {/* Stats Overview */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <div className="bg-white p-4 rounded-lg shadow border">
          <div className="text-2xl font-bold text-gray-700">{pendingTasks}</div>
          <div className="text-sm text-gray-500">Pending Tasks</div>
        </div>
        <div className="bg-white p-4 rounded-lg shadow border">
          <div className="text-2xl font-bold text-blue-600">{inProgressTasks}</div>
          <div className="text-sm text-gray-500">In Progress</div>
        </div>
        <div className="bg-white p-4 rounded-lg shadow border">
          <div className="text-2xl font-bold text-green-600">{completedTasks}</div>
          <div className="text-sm text-gray-500">Completed</div>
        </div>
        <div className="bg-white p-4 rounded-lg shadow border">
          <div className="text-2xl font-bold text-purple-600">{recurringTasksCount}</div>
          <div className="text-sm text-gray-500">Recurring Patterns</div>
        </div>
      </div>

      {/* Frequency Distribution Stats */}
      {recurringTasksCount > 0 && (
        <div className="bg-white p-4 rounded-lg shadow border">
          <h3 className="text-lg font-medium text-gray-900 mb-4">Frequency Distribution</h3>
          <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-7 gap-4">
            {Object.entries(frequencyStats).map(([freq, count]) => (
              count > 0 && (
                <div key={freq} className="text-center">
                  <div className={`text-lg font-bold ${getFrequencyColor(freq as Task['frequency']).split(' ')[0]}`}>
                    {count}
                  </div>
                  <div className="text-xs text-gray-500 capitalize">
                    {freq.replace('_', ' ')}
                  </div>
                </div>
              )
            ))}
          </div>
        </div>
      )}

      {/* Filters */}
      <div className="bg-white p-4 rounded-lg shadow border">
        <div className="grid grid-cols-1 md:grid-cols-5 gap-4">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 h-4 w-4" />
            <input
              type="text"
              placeholder="Search tasks..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
          </div>

          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
          >
            <option value="all">All Status</option>
            <option value="pending">Pending</option>
            <option value="in-progress">In Progress</option>
            <option value="completed">Completed</option>
          </select>

          <select
            value={priorityFilter}
            onChange={(e) => setPriorityFilter(e.target.value)}
            className="px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
          >
            <option value="all">All Priority</option>
            <option value="high">High</option>
            <option value="medium">Medium</option>
            <option value="low">Low</option>
          </select>

          <select
            value={frequencyFilter}
            onChange={(e) => setFrequencyFilter(e.target.value)}
            className="px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
          >
            <option value="all">All Frequency</option>
            {frequencyOptions.map((option: FrequencyOption) => (
              <option key={option.value} value={option.value}>
                {option.label}
              </option>
            ))}
          </select>

          <div className="text-sm text-gray-500 flex items-center">
            Showing: {filteredTasks.length} of {tasks.length} tasks
          </div>
        </div>
      </div>

      {/* Recurring Tasks Section */}
      {recurringTasks.length > 0 && (
        <div className="bg-white rounded-lg shadow border">
          <div className="px-4 py-5 sm:p-6">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-lg font-medium text-gray-900 flex items-center">
                <Repeat className="h-5 w-5 mr-2 text-purple-500" />
                Recurring Task Patterns
              </h3>
              <span className="text-sm text-gray-500">
                {recurringTasks.length} patterns
              </span>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {recurringTasks.map((task) => (
                <div key={task.id} className="border border-purple-200 rounded-lg p-4 bg-purple-50">
                  <div className="flex items-start justify-between">
                    <div className="flex-1">
                      <h4 className="text-sm font-medium text-gray-900 mb-1">
                        {task.title}
                      </h4>
                      <div className="flex items-center space-x-2 mb-2">
                        <span className={`inline-flex items-center px-2 py-1 rounded-full text-xs font-medium ${getFrequencyColor(task.frequency)}`}>
                          {getFrequencyText(task.frequency)}
                        </span>
                        {task.next_occurrence && (
                          <span className="text-xs text-gray-500">
                            Next: {formatDateToDDMMYYYY(task.next_occurrence)}
                          </span>
                        )}
                      </div>
                      <p className="text-xs text-gray-600 mb-2 line-clamp-2">{task.description}</p>
                      {task.party_name && (
                        <div className="text-xs text-purple-600 mb-1">
                          <Building className="h-3 w-3 inline mr-1" />
                          Party: {task.party_name}
                        </div>
                      )}
                      <div className="text-xs text-gray-500">
                        Assigned to: {getAssignedUserName(task.assignedTo)}
                      </div>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* Tasks List */}
      <div className="bg-white shadow overflow-hidden sm:rounded-md">
        {filteredTasks.length > 0 ? (
          <ul className="divide-y divide-gray-200">
            {filteredTasks.map((task) => (
              <li key={task.id} className="px-4 py-4 sm:px-6 hover:bg-gray-50">
                <div className="flex items-center justify-between">
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center justify-between mb-2">
                      <div className="text-lg font-medium text-gray-900 truncate flex items-center">
                        {task.title}
                        {task.is_recurring && task.parent_task_id !== task.id && (
                          <Clock className="h-4 w-4 text-purple-500 ml-2 inline" />
                        )}
                      </div>
                      <div className="flex items-center space-x-2 ml-4">
                        <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${getPriorityColor(task.priority)}`}>
                          {task.priority.toUpperCase()}
                        </span>
                        <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${getStatusColor(task.status)}`}>
                          {getStatusText(task.status)}
                        </span>
                        <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${getFrequencyColor(task.frequency)}`}>
                          {getFrequencyText(task.frequency)}
                        </span>
                      </div>
                    </div>

                    <p className="text-sm text-gray-600 mb-3">{task.description}</p>

                    <div className="flex flex-wrap items-center gap-4 text-sm text-gray-500 mb-2">
                      {task.party_name && (
                        <div className="flex items-center">
                          <Building className="h-4 w-4 mr-1 text-purple-500" />
                          <span className="text-purple-600 font-medium">Party: {task.party_name}</span>
                        </div>
                      )}
                      <div className="flex items-center">
                        <User className="h-4 w-4 mr-1" />
                        <span>Assigned to: {getAssignedUserName(task.assignedTo)}</span>
                      </div>
                      <div className="flex items-center">
                        <User className="h-4 w-4 mr-1" />
                        <span>Assigned by: {getAssignedByUserName(task.assignedBy)}</span>
                      </div>
                    </div>

                    {/* Dates Section */}
                    <div className="flex flex-wrap items-center gap-4 text-sm text-gray-500 mt-2 border-t pt-2">
                      <div className="flex items-center">
                        <Calendar className="h-4 w-4 mr-1 text-blue-500" />
                        <span>Due: {formatDateToDDMMYYYY(task.dueDate)}</span>
                      </div>
                      <div className="flex items-center">
                        <Calendar className="h-4 w-4 mr-1 text-gray-500" />
                        <span>Created: {formatDateToDDMMYYYY(task.createdAt)}</span>
                      </div>
                      {task.next_occurrence && (
                        <div className="flex items-center">
                          <Calendar className="h-4 w-4 mr-1 text-green-500" />
                          <span>Next: {formatDateToDDMMYYYY(task.next_occurrence)}</span>
                        </div>
                      )}
                      {task.completedAt && (
                        <div className="flex items-center">
                          <Calendar className="h-4 w-4 mr-1 text-green-500" />
                          <span>Completed: {formatDateToDDMMYYYY(task.completedAt)}</span>
                        </div>
                      )}
                    </div>
                  </div>

                  <div className="flex items-center space-x-2 ml-4">
                    <select
                      value={task.status}
                      onChange={(e) => updateTaskStatus(task.id, e.target.value as Task['status'])}
                      className="text-sm border border-gray-300 rounded-md px-2 py-1 focus:outline-none focus:ring-1 focus:ring-blue-500"
                    >
                      <option value="pending">Pending</option>
                      <option value="in-progress">In Progress</option>
                      <option value="completed">Completed</option>
                    </select>
                    <button
                      onClick={() => handleEdit(task)}
                      className="p-2 text-gray-400 hover:text-blue-600 hover:bg-blue-50 rounded transition-colors"
                      title="Edit task"
                    >
                      <Edit2 className="h-4 w-4" />
                    </button>
                    <button
                      onClick={() => handleDelete(task.id)}
                      className="p-2 text-gray-400 hover:text-red-600 hover:bg-red-50 rounded transition-colors"
                      title="Delete task"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                </div>
              </li>
            ))}
          </ul>
        ) : (
          <div className="px-4 py-8 text-center text-gray-500">
            <div className="mb-4">
              <Calendar className="h-12 w-12 mx-auto text-gray-300" />
            </div>
            <p className="text-lg font-medium mb-2">No tasks found</p>
            <p className="text-sm mb-4">
              {searchTerm || statusFilter !== 'all' || priorityFilter !== 'all' || frequencyFilter !== 'all'
                ? 'Try adjusting your search or filters'
                : 'No tasks have been assigned yet'
              }
            </p>
          </div>
        )}
      </div>

      {/* Edit Task Modal */}
      {showModal && (
        <div className="fixed inset-0 bg-gray-600 bg-opacity-50 overflow-y-auto h-full w-full z-50">
          <div className="relative top-20 mx-auto p-5 border w-full max-w-md shadow-lg rounded-md bg-white">
            <div className="mt-3">
              <h3 className="text-lg font-medium text-gray-900 mb-4">
                {editingTask ? 'Edit Task' : 'Create New Task'}
              </h3>

              {saveError && (
                <div className="mb-4 p-3 bg-red-50 border border-red-200 rounded-md">
                  <p className="text-sm text-red-700">{saveError}</p>
                </div>
              )}

              <form onSubmit={handleSubmit} className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Title *
                  </label>
                  <input
                    type="text"
                    required
                    value={formData.title}
                    onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                    className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                    placeholder="Enter task title"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Description *
                  </label>
                  <textarea
                    required
                    value={formData.description}
                    onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                    rows={3}
                    className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                    placeholder="Enter task description"
                  />
                </div>

                {/* Party Name Section */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Party Name (Optional)
                  </label>
                  <div className="space-y-2">
                    {/* Work Panel Names Search */}
                    <div className="relative">
                      <div className="flex items-center">
                        <Building className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 h-4 w-4" />
                        <input
                          type="text"
                          value={clientSearchTerm || formData.party_name}
                          onChange={(e) => {
                            const value = e.target.value;
                            setFormData(prev => ({ ...prev, party_name: value }));
                            setClientSearchTerm(value);

                            // Filter client entities based on search
                            if (value.trim()) {
                              const filtered = clientEntities.filter(entity =>
                                entity.name.toLowerCase().includes(value.toLowerCase())
                              );
                              setFilteredClientEntities(filtered);
                            } else {
                              setFilteredClientEntities(clientEntities);
                            }
                            setShowClientDropdown(true);
                          }}
                          onFocus={() => {
                            if (clientEntities.length > 0) {
                              setShowClientDropdown(true);
                            }
                          }}
                          placeholder="Search client/entity name..."
                          className="w-full pl-10 pr-10 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                        />
                        <ChevronDown
                          className="absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-400 h-4 w-4 cursor-pointer"
                          onClick={() => setShowClientDropdown(!showClientDropdown)}
                        />
                      </div>

                      {/* Dropdown with Work Panel Names */}
                      {showClientDropdown && (
                        <div className="absolute z-10 w-full mt-1 bg-white border border-gray-300 rounded-md shadow-lg max-h-60 overflow-y-auto">
                          {loadingClientEntities ? (
                            <div className="p-3 text-center text-gray-500">
                              <RefreshCw className="h-4 w-4 animate-spin mx-auto" />
                              <p className="text-sm mt-1">Loading names...</p>
                            </div>
                          ) : filteredClientEntities.length === 0 ? (
                            <div className="p-3 text-center text-gray-500">
                              <p className="text-sm">No names found</p>
                              <button
                                type="button"
                                onClick={() => {
                                  setShowCustomParty(true);
                                  setShowClientDropdown(false);
                                  setClientSearchTerm('');
                                }}
                                className="mt-2 text-sm text-blue-600 hover:text-blue-800"
                              >
                                Add new party
                              </button>
                            </div>
                          ) : (
                            <>
                              <div className="p-2 border-b bg-gray-50">
                                <p className="text-xs text-gray-600">
                                  Names from Work Panel ({filteredClientEntities.length} found)
                                </p>
                              </div>
                              {filteredClientEntities.map((entity) => (
                                <div
                                  key={`${entity.id}-${entity.name}`}
                                  className="px-3 py-2 hover:bg-blue-50 cursor-pointer border-b last:border-b-0"
                                  onClick={() => {
                                    setFormData(prev => ({
                                      ...prev,
                                      party_name: entity.name
                                    }));
                                    setShowClientDropdown(false);
                                    setClientSearchTerm('');
                                  }}
                                >
                                  <p className="text-gray-900">{entity.name}</p>
                                </div>
                              ))}
                              <div
                                className="p-2 border-t bg-gray-50 hover:bg-gray-100 cursor-pointer text-center"
                                onClick={() => {
                                  setShowCustomParty(true);
                                  setShowClientDropdown(false);
                                  setClientSearchTerm('');
                                }}
                              >
                                <span className="text-sm text-blue-600 font-medium">
                                  ➕ Add New Party
                                </span>
                              </div>
                            </>
                          )}
                        </div>
                      )}
                    </div>

                    {/* Custom Party Input (only show when user wants to add new) */}
                    {showCustomParty && (
                      <div className="relative">
                        <Building className="absolute left-3 top-1/2 transform -translate-y-1/2 text-blue-500 h-4 w-4" />
                        <input
                          type="text"
                          value={customParty}
                          onChange={(e) => setCustomParty(e.target.value)}
                          placeholder="Enter new party name"
                          className="w-full pl-10 pr-4 py-2 border border-blue-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 bg-blue-50"
                        />
                      </div>
                    )}

                    {/* Existing Parties Dropdown */}
                    <div className="relative">
                      <Building className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 h-4 w-4" />
                      <select
                        value={formData.party_name}
                        onChange={(e) => {
                          const value = e.target.value;
                          if (value === 'custom') {
                            setShowCustomParty(true);
                            setFormData(prev => ({ ...prev, party_name: '' }));
                            setShowClientDropdown(false);
                          } else if (value === 'clear') {
                            setFormData(prev => ({ ...prev, party_name: '' }));
                            setShowCustomParty(false);
                            setShowClientDropdown(false);
                            setCustomParty('');
                          } else {
                            setFormData(prev => ({ ...prev, party_name: value }));
                            setShowCustomParty(false);
                            setShowClientDropdown(false);
                          }
                        }}
                        className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 appearance-none"
                      >
                        <option value="">Select existing party</option>
                        <option value="clear">✕ Clear selection</option>
                        {parties.length > 0 && <option disabled>──────────</option>}
                        {parties.map((party: string, index: number) => (
                          <option key={index} value={party}>
                            {party}
                          </option>
                        ))}
                        <option value="custom">➕ Add New Party</option>
                      </select>
                    </div>

                    {/* Clear Selection Button */}
                    {formData.party_name && (
                      <div className="flex justify-end">
                        <button
                          type="button"
                          onClick={() => {
                            setFormData(prev => ({ ...prev, party_name: '' }));
                            setClientSearchTerm('');
                          }}
                          className="text-sm text-red-600 hover:text-red-800"
                        >
                          ✕ Clear selection
                        </button>
                      </div>
                    )}
                  </div>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Assign To *
                  </label>
                  {users.length > 0 ? (
                    <select
                      required
                      value={formData.assignedTo}
                      onChange={(e) => setFormData({ ...formData, assignedTo: e.target.value })}
                      className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                    >
                      <option value="">Select a user</option>
                      {users.map(user => (
                        <option key={user.id} value={user.id}>
                          {user.name} ({user.email})
                        </option>
                      ))}
                    </select>
                  ) : (
                    <div className="p-3 bg-red-50 rounded-md">
                      <p className="text-sm text-red-700">
                        No users available. Please check your database.
                      </p>
                    </div>
                  )}
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Frequency
                  </label>
                  <select
                    value={formData.frequency}
                    onChange={(e) => setFormData({ ...formData, frequency: e.target.value as Task['frequency'] })}
                    className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                  >
                    {frequencyOptions.map((option: FrequencyOption) => (
                      <option key={option.value} value={option.value}>
                        {option.label}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Priority
                    </label>
                    <select
                      value={formData.priority}
                      onChange={(e) => setFormData({ ...formData, priority: e.target.value as Task['priority'] })}
                      className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                    >
                      <option value="low">Low</option>
                      <option value="medium">Medium</option>
                      <option value="high">High</option>
                    </select>
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Due Date *
                    </label>
                    <input
                      type="date"
                      required
                      value={formData.dueDate}
                      onChange={(e) => setFormData({ ...formData, dueDate: e.target.value })}
                      className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                    />
                    {formData.dueDate && (
                      <p className="text-xs text-gray-500 mt-1">
                        Selected date: {formatDateToDDMMYYYY(formData.dueDate)}
                      </p>
                    )}
                  </div>
                </div>

                <div className="flex justify-end space-x-3 pt-4 border-t">
                  <button
                    type="button"
                    onClick={() => {
                      setShowModal(false);
                      resetForm();
                    }}
                    className="px-4 py-2 border border-gray-300 rounded-md text-sm font-medium text-gray-700 hover:bg-gray-50 transition-colors"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    disabled={users.length === 0}
                    className="px-4 py-2 border border-transparent rounded-md shadow-sm text-sm font-medium text-white bg-blue-600 hover:bg-blue-700 disabled:bg-gray-400 disabled:cursor-not-allowed transition-colors"
                  >
                    {editingTask ? 'Update Task' : 'Create Task'}
                  </button>
                </div>
              </form>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default AssignedTasks;