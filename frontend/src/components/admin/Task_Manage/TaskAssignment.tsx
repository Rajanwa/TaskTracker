import React, { useState, useEffect } from 'react';
import { User, Calendar, Plus, Search, Clock, Building } from 'lucide-react';
import { getAllUsers, saveTask, getAllParties } from '../../../utils/api';
import { getCurrentUser } from '../../../utils/auth';

interface TaskAssignmentProps {
  onTaskCreated?: () => void;
}

interface UserType {
  id: string;
  user_id: string;
  name: string;
  email: string;
  mobile: string;
  role: string;
  status: string;
}

const frequencyOptions = [
  { value: 'one_time', label: 'One Time' },
  { value: 'minutely', label: 'Every Minute' },
  { value: 'hourly', label: 'Every Hour' },
  { value: 'daily', label: 'Daily' },
  { value: 'weekly', label: 'Weekly' },
  { value: 'monthly', label: 'Monthly' },
  { value: 'half_year', label: 'Half Yearly' },
  { value: 'yearly', label: 'Yearly' }
];

const TaskAssignment: React.FC<TaskAssignmentProps> = ({ onTaskCreated }) => {
  const [users, setUsers] = useState<UserType[]>([]);
  const [parties, setParties] = useState<string[]>([]);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [successMessage, setSuccessMessage] = useState('');
  const [errorMessage, setErrorMessage] = useState('');
  
  const [formData, setFormData] = useState({
    title: '',
    description: '',
    party_name: '',  // NEW FIELD
    assignedTo: '',
    priority: 'medium' as 'low' | 'medium' | 'high',
    dueDate: '',
    frequency: 'one_time' as 'one_time' | 'minutely' | 'hourly' | 'daily' | 'weekly' | 'monthly' | 'half_year' | 'yearly'
  });

  const [showCustomParty, setShowCustomParty] = useState(false);
  const [customParty, setCustomParty] = useState('');

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    try {
      setLoading(true);
      
      // Fetch users
      const usersData = await getAllUsers();
      const transformedUsers = Array.isArray(usersData) 
        ? usersData.map(user => ({
            id: user.id.toString(),
            user_id: user.user_id || '',
            name: user.name || 'Unknown User',
            email: user.email || '',
            mobile: user.mobile || '',
            role: user.role || 'user',
            status: user.status || 'active'
          }))
        : [];
      
      setUsers(transformedUsers.filter(user => user.status === 'active'));

      // Fetch parties
      const partiesData = await getAllParties();
      setParties(partiesData);

    } catch (error) {
      console.error('Error fetching data:', error);
      setUsers([]);
      setParties([]);
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    setErrorMessage('');
    setSuccessMessage('');

    // Validate required fields
    if (!formData.title || !formData.description || !formData.assignedTo || !formData.dueDate) {
      setErrorMessage('Please fill in all required fields');
      setSubmitting(false);
      return;
    }

    // Get final party name
    let finalPartyName = formData.party_name;
    if (showCustomParty && customParty.trim()) {
      finalPartyName = customParty.trim();
    }

    const currentUser = getCurrentUser();
    
    try {
      const taskData = {
        title: formData.title,
        description: formData.description,
        party_name: finalPartyName || null,  // Include party name
        assignedTo: formData.assignedTo,
        assignedBy: currentUser?.id || '',
        assignedByName: currentUser?.name || 'Admin',
        priority: formData.priority,
        dueDate: formData.dueDate,
        frequency: formData.frequency,
        status: 'pending'
      };

      console.log('📤 Submitting task:', taskData);

      await saveTask(taskData);
      
      setSuccessMessage('Task assigned successfully!');
      
      // Reset form
      setFormData({
        title: '',
        description: '',
        party_name: '',
        assignedTo: '',
        priority: 'medium',
        dueDate: '',
        frequency: 'one_time'
      });
      setCustomParty('');
      setShowCustomParty(false);

      // Notify parent component
      if (onTaskCreated) {
        onTaskCreated();
      }

      // Refresh data
      setTimeout(() => {
        fetchData();
      }, 1000);

    } catch (error: any) {
      console.error('Error creating task:', error);
      setErrorMessage(error.message || 'Failed to assign task');
    } finally {
      setSubmitting(false);
    }
  };

  const handlePartyChange = (value: string) => {
    if (value === 'custom') {
      setShowCustomParty(true);
      setFormData({ ...formData, party_name: '' });
    } else {
      setShowCustomParty(false);
      setFormData({ ...formData, party_name: value });
    }
  };

  const getFrequencyText = (frequency: string) => {
    const option = frequencyOptions.find(f => f.value === frequency);
    return option ? option.label : frequency;
  };

  const getSelectedUserName = () => {
    const user = users.find(u => u.id === formData.assignedTo);
    return user ? `${user.name} (${user.user_id})` : 'Select a user';
  };

  const getSelectedPartyName = () => {
    if (showCustomParty && customParty) {
      return `Custom: ${customParty}`;
    }
    if (formData.party_name && formData.party_name !== 'custom') {
      return formData.party_name;
    }
    return 'Select a party';
  };

  if (loading) {
    return (
      <div className="flex justify-center items-center h-64">
        <div className="text-center">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-500 mx-auto mb-2"></div>
          <div>Loading users and parties...</div>
        </div>
      </div>
    );
  }

  return (
    <div className="bg-white rounded-lg shadow-lg p-6">
      <div className="mb-6">
        <h2 className="text-2xl font-bold text-gray-900 flex items-center">
          <Plus className="h-6 w-6 mr-2 text-blue-500" />
          Assign New Task
        </h2>
        <p className="text-gray-600 mt-1">Create and assign tasks to team members</p>
      </div>

      {successMessage && (
        <div className="mb-6 p-4 bg-green-50 border border-green-200 rounded-lg">
          <div className="flex items-center">
            <div className="flex-shrink-0">
              <div className="h-5 w-5 text-green-400">✓</div>
            </div>
            <div className="ml-3">
              <p className="text-sm font-medium text-green-800">{successMessage}</p>
            </div>
          </div>
        </div>
      )}

      {errorMessage && (
        <div className="mb-6 p-4 bg-red-50 border border-red-200 rounded-lg">
          <div className="flex items-center">
            <div className="flex-shrink-0">
              <div className="h-5 w-5 text-red-400">✕</div>
            </div>
            <div className="ml-3">
              <p className="text-sm font-medium text-red-800">{errorMessage}</p>
            </div>
          </div>
        </div>
      )}

      <form onSubmit={handleSubmit} className="space-y-6">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {/* Task Title */}
          <div className="md:col-span-2">
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Task Title *
            </label>
            <input
              type="text"
              required
              value={formData.title}
              onChange={(e) => setFormData({ ...formData, title: e.target.value })}
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
              placeholder="Enter task title"
            />
          </div>

          {/* Description */}
          <div className="md:col-span-2">
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Description *
            </label>
            <textarea
              required
              value={formData.description}
              onChange={(e) => setFormData({ ...formData, description: e.target.value })}
              rows={4}
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
              placeholder="Describe the task details..."
            />
          </div>

          {/* Party Name */}
          <div className="md:col-span-2">
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Party Name (Optional)
            </label>
            <div className="space-y-2">
              <div className="relative">
                <Building className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 h-5 w-5" />
                <select
                  value={formData.party_name}
                  onChange={(e) => handlePartyChange(e.target.value)}
                  className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 appearance-none"
                >
                  <option value="">Select a party (optional)</option>
                  <option value="custom">➕ Add New Party</option>
                  {parties.length > 0 && <option disabled>──────────</option>}
                  {parties.map((party, index) => (
                    <option key={index} value={party}>
                      {party}
                    </option>
                  ))}
                </select>
              </div>

              {showCustomParty && (
                <div className="relative">
                  <Building className="absolute left-3 top-1/2 transform -translate-y-1/2 text-blue-500 h-5 w-5" />
                  <input
                    type="text"
                    value={customParty}
                    onChange={(e) => setCustomParty(e.target.value)}
                    placeholder="Enter new party name"
                    className="w-full pl-10 pr-4 py-2 border border-blue-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 bg-blue-50"
                  />
                </div>
              )}
            </div>
            <p className="text-xs text-gray-500 mt-1">
              Associate this task with a specific party/client
            </p>
          </div>

          {/* Assigned To */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Assign To *
            </label>
            <div className="relative">
              <User className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 h-5 w-5" />
              {users.length > 0 ? (
                <select
                  required
                  value={formData.assignedTo}
                  onChange={(e) => setFormData({ ...formData, assignedTo: e.target.value })}
                  className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 appearance-none"
                >
                  <option value="">Select a user</option>
                  {users.map(user => (
                    <option key={user.id} value={user.id}>
                      {user.name} ({user.user_id}) - {user.email}
                    </option>
                  ))}
                </select>
              ) : (
                <div className="p-3 bg-yellow-50 border border-yellow-200 rounded-lg">
                  <p className="text-sm text-yellow-700">
                    No active users found. Please add users first.
                  </p>
                </div>
              )}
            </div>
            {formData.assignedTo && (
              <p className="text-sm text-green-600 mt-1">
                Selected: {getSelectedUserName()}
              </p>
            )}
          </div>

          {/* Due Date */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Due Date *
            </label>
            <div className="relative">
              <Calendar className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 h-5 w-5" />
              <input
                type="date"
                required
                value={formData.dueDate}
                onChange={(e) => setFormData({ ...formData, dueDate: e.target.value })}
                min={new Date().toISOString().split('T')[0]}
                className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
              />
            </div>
          </div>

          {/* Priority */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Priority
            </label>
            <select
              value={formData.priority}
              onChange={(e) => setFormData({ ...formData, priority: e.target.value as any })}
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
            >
              <option value="low">Low Priority</option>
              <option value="medium">Medium Priority</option>
              <option value="high">High Priority</option>
            </select>
          </div>

          {/* Frequency */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Frequency
            </label>
            <div className="relative">
              <Clock className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 h-5 w-5" />
              <select
                value={formData.frequency}
                onChange={(e) => setFormData({ ...formData, frequency: e.target.value as any })}
                className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 appearance-none"
              >
                {frequencyOptions.map(option => (
                  <option key={option.value} value={option.value}>
                    {option.label}
                  </option>
                ))}
              </select>
            </div>
            {formData.frequency !== 'one_time' && (
              <p className="text-xs text-blue-600 mt-1">
                This will create a recurring task pattern
              </p>
            )}
          </div>
        </div>



        {/* Submit Button */}
        <div className="flex justify-end space-x-3 pt-4 border-t">
          <button
            type="button"
            onClick={() => {
              setFormData({
                title: '',
                description: '',
                party_name: '',
                assignedTo: '',
                priority: 'medium',
                dueDate: '',
                frequency: 'one_time'
              });
              setCustomParty('');
              setShowCustomParty(false);
              setErrorMessage('');
              setSuccessMessage('');
            }}
            className="px-6 py-2 border border-gray-300 rounded-lg text-sm font-medium text-gray-700 hover:bg-gray-50 transition-colors"
            disabled={submitting}
          >
            Reset Form
          </button>
          <button
            type="submit"
            disabled={submitting || users.length === 0}
            className="px-6 py-2 border border-transparent rounded-lg shadow-sm text-sm font-medium text-white bg-blue-600 hover:bg-blue-700 disabled:bg-gray-400 disabled:cursor-not-allowed transition-colors flex items-center"
          >
            {submitting ? (
              <>
                <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white mr-2"></div>
                Creating...
              </>
            ) : (
              <>
                <Plus className="h-4 w-4 mr-2" />
                Assign Task
              </>
            )}
          </button>
        </div>
      </form>

    </div>
  );
};

export default TaskAssignment;