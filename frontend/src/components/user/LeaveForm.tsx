// user/LeaveForm.tsx
import React, { useState, useEffect } from 'react';
import { Calendar, Clock, FileText, Plus, Trash2 } from 'lucide-react';
import { getCurrentUser } from '../../utils/auth';
import { saveLeaveEntry, getLeaveEntriesByUser } from '../../utils/api';

interface LeaveEntry {
  id: string;
  userId: string;
  userName: string;
  leaveType: string;
  startDate: string;
  endDate: string;
  reason: string;
  status: 'pending' | 'approved' | 'rejected';
  createdAt: string;
  approvedBy?: string;
  approvedAt?: string;
  comments?: string;
}

interface FormData {
  leaveType: string;
  startDate: string;
  endDate: string;
  reason: string;
}

const LeaveForm: React.FC = () => {
  const [currentUser, setCurrentUser] = useState<any>(null);
  const [formData, setFormData] = useState<FormData>({
    leaveType: '',
    startDate: '',
    endDate: '',
    reason: ''
  });
  const [leaveEntries, setLeaveEntries] = useState<LeaveEntry[]>([]);
  const [showHistory, setShowHistory] = useState<boolean>(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string>('');
  const [success, setSuccess] = useState<string>('');

  const leaveTypes = [
    'Sick Leave',
    'Casual Leave',
    'Emergency Leave',
    'Vacation',
    'Personal Leave',
    'Other'
  ];

  useEffect(() => {
    const initializeUser = async () => {
      try {
        const user = getCurrentUser();
        setCurrentUser(user);
        
        if (user) {
          const userEntries = await getLeaveEntriesByUser(user.id);
          console.log('Fetched leave entries:', userEntries);
          setLeaveEntries(userEntries || []);
        }
      } catch (error) {
        console.error('Error initializing user:', error);
        setError('Failed to load user data');
      }
    };

    initializeUser();
  }, []);

  const calculateLeaveDays = (start: string, end: string): number => {
    if (!start || !end) return 0;
    const startDate = new Date(start);
    const endDate = new Date(end);
    const timeDiff = endDate.getTime() - startDate.getTime();
    const daysDiff = Math.ceil(timeDiff / (1000 * 3600 * 24)) + 1;
    return daysDiff > 0 ? daysDiff : 0;
  };

  const handleInputChange = (field: keyof FormData, value: string): void => {
    setFormData(prev => ({
      ...prev,
      [field]: value
    }));
  };

  const validateForm = (): boolean => {
    if (!formData.leaveType) {
      setError('Please select leave type');
      return false;
    }
    if (!formData.startDate) {
      setError('Please select start date');
      return false;
    }
    if (!formData.endDate) {
      setError('Please select end date');
      return false;
    }
    if (!formData.reason.trim()) {
      setError('Please provide a reason for leave');
      return false;
    }

    const startDate = new Date(formData.startDate);
    const endDate = new Date(formData.endDate);
    
    if (endDate < startDate) {
      setError('End date cannot be before start date');
      return false;
    }

    const today = new Date();
    today.setHours(0, 0, 0, 0);
    
    if (startDate < today) {
      setError('Start date cannot be in the past');
      return false;
    }

    return true;
  };

 // Update your LeaveForm.tsx with this improved error handling
const handleSubmit = async (e: React.FormEvent): Promise<void> => {
  e.preventDefault();
  setError('');
  setSuccess('');

  if (!validateForm()) {
    return;
  }

  if (!currentUser) {
    setError('Please log in to submit leave request');
    return;
  }

  setLoading(true);
  try {
    const leaveDays = calculateLeaveDays(formData.startDate, formData.endDate);

    const leaveData = {
      userId: currentUser.id,
      userName: currentUser.name || currentUser.email || 'Unknown User',
      leaveType: formData.leaveType,
      startDate: formData.startDate,
      endDate: formData.endDate,
      reason: formData.reason,
      leaveDays: leaveDays,
      status: 'pending' as const
    };

    console.log('Submitting leave request:', leaveData);

    // Save to backend
    await saveLeaveEntry(leaveData);
    
    // Refresh entries
    const updatedEntries = await getLeaveEntriesByUser(currentUser.id);
    setLeaveEntries(updatedEntries || []);
    
    // Reset form
    setFormData({
      leaveType: '',
      startDate: '',
      endDate: '',
      reason: ''
    });
    
    setSuccess('Leave request submitted successfully! It will be reviewed by management.');
  } catch (error: any) {
    console.error('Error submitting leave request:', error);
    
    // More specific error messages
    if (error.message.includes('404')) {
      setError('Leave management system is not available. Please contact administrator.');
    } else if (error.message.includes('Network Error')) {
      setError('Network connection error. Please check your internet connection.');
    } else {
      setError(`Error: ${error.message || 'Failed to submit leave request'}`);
    }
  } finally {
    setLoading(false);
  }
};

  const handleReset = (): void => {
    setFormData({
      leaveType: '',
      startDate: '',
      endDate: '',
      reason: ''
    });
    setError('');
    setSuccess('');
  };

  const getStatusColor = (status: LeaveEntry['status']) => {
    switch (status) {
      case 'approved': return 'text-green-800 bg-green-100';
      case 'rejected': return 'text-red-800 bg-red-100';
      case 'pending': return 'text-yellow-800 bg-yellow-100';
      default: return 'text-gray-800 bg-gray-100';
    }
  };

  const getStatusText = (status: LeaveEntry['status']) => {
    switch (status) {
      case 'approved': return 'Approved';
      case 'rejected': return 'Rejected';
      case 'pending': return 'Pending Review';
      default: return status;
    }
  };

  if (showHistory) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 p-6">
        <div className="max-w-6xl mx-auto">
          <div className="bg-white rounded-lg shadow-lg p-6">
            <div className="flex justify-between items-center mb-6">
              <h2 className="text-2xl font-bold text-gray-800">My Leave History</h2>
              <button
                onClick={() => setShowHistory(false)}
                className="px-4 py-2 bg-blue-500 text-white rounded-lg hover:bg-blue-600 transition-colors"
              >
                Back to Form
              </button>
            </div>
            
            {error && (
              <div className="mb-4 p-3 bg-red-100 border border-red-400 text-red-700 rounded">
                {error}
              </div>
            )}
            
            <div className="space-y-4">
              {leaveEntries.length === 0 ? (
                <p className="text-gray-500 text-center py-8">No leave requests found.</p>
              ) : (
                leaveEntries.slice().reverse().map((entry) => (
                  <div key={entry.id} className="border border-gray-200 rounded-lg p-4 bg-gray-50">
                    <div className="flex justify-between items-center mb-3">
                      <h3 className="font-semibold text-gray-800">
                        {entry.leaveType}
                      </h3>
                      <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${getStatusColor(entry.status)}`}>
                        {getStatusText(entry.status)}
                      </span>
                    </div>
                    
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm">
                      <div>
                        <p className="mb-2">
                          <strong>Period:</strong> {new Date(entry.startDate).toLocaleDateString()} to {new Date(entry.endDate).toLocaleDateString()}
                        </p>
                        <p className="mb-2">
                          <strong>Duration:</strong> {calculateLeaveDays(entry.startDate, entry.endDate)} days
                        </p>
                      </div>
                      <div>
                        <p className="mb-2">
                          <strong>Submitted:</strong> {new Date(entry.createdAt).toLocaleDateString()}
                        </p>
                        {entry.approvedAt && (
                          <p className="mb-2">
                            <strong>Processed:</strong> {new Date(entry.approvedAt).toLocaleDateString()}
                          </p>
                        )}
                      </div>
                    </div>
                    
                    <div className="mt-3">
                      <p className="mb-2"><strong>Reason:</strong></p>
                      <p className="text-sm text-gray-600 bg-white p-3 rounded border">{entry.reason}</p>
                    </div>
                    
                    {entry.comments && (
                      <div className="mt-3">
                        <p className="mb-2"><strong>Manager Comments:</strong></p>
                        <p className="text-sm text-gray-600 bg-white p-3 rounded border">{entry.comments}</p>
                      </div>
                    )}
                    
                    {entry.approvedBy && (
                      <div className="mt-2 text-xs text-gray-500">
                        Processed by: {entry.approvedBy}
                      </div>
                    )}
                  </div>
                ))
              )}
            </div>
          </div>
        </div>
      </div>
    );
  }

  const leaveDays = calculateLeaveDays(formData.startDate, formData.endDate);

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 p-6">
      <div className="max-w-4xl mx-auto">
        <div className="bg-white rounded-lg shadow-lg overflow-hidden">
          <div className="bg-blue-600 px-6 py-4">
            <h1 className="text-2xl font-bold text-white">Leave Application Form</h1>
            <p className="text-blue-100">Submit your leave request for management approval</p>
          </div>

          <div className="p-6">
            {error && (
              <div className="mb-4 p-3 bg-red-100 border border-red-400 text-red-700 rounded">
                {error}
              </div>
            )}
            
            {success && (
              <div className="mb-4 p-3 bg-green-100 border border-green-400 text-green-700 rounded">
                {success}
              </div>
            )}

            <form onSubmit={handleSubmit} className="space-y-6">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Leave Type *
                  </label>
                  <select
                    required
                    value={formData.leaveType}
                    onChange={(e) => handleInputChange('leaveType', e.target.value)}
                    className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                  >
                    <option value="">Select Leave Type</option>
                    {leaveTypes.map(type => (
                      <option key={type} value={type}>
                        {type}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Employee Name
                  </label>
                  <input
                    type="text"
                    value={currentUser?.name || currentUser?.email || 'Loading...'}
                    className="w-full px-3 py-2 border border-gray-300 rounded-md bg-gray-50"
                    readOnly
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Start Date *
                  </label>
                  <div className="relative">
                    <Calendar className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 h-4 w-4" />
                    <input
                      type="date"
                      required
                      value={formData.startDate}
                      onChange={(e) => handleInputChange('startDate', e.target.value)}
                      min={new Date().toISOString().split('T')[0]}
                      className="w-full pl-10 pr-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    End Date *
                  </label>
                  <div className="relative">
                    <Calendar className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 h-4 w-4" />
                    <input
                      type="date"
                      required
                      value={formData.endDate}
                      onChange={(e) => handleInputChange('endDate', e.target.value)}
                      min={formData.startDate || new Date().toISOString().split('T')[0]}
                      className="w-full pl-10 pr-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                    />
                  </div>
                </div>
              </div>

              <div className="bg-blue-50 p-4 rounded-lg">
                <div className="flex items-center justify-between">
                  <div className="flex items-center">
                    <Clock className="h-5 w-5 text-blue-600 mr-2" />
                    <span className="text-sm font-medium text-blue-800">
                      Total Leave Days: {leaveDays}
                    </span>
                  </div>
                  {leaveDays > 0 && (
                    <span className="text-sm text-blue-600">
                      {formData.startDate && formData.endDate && 
                        `(${new Date(formData.startDate).toLocaleDateString()} - ${new Date(formData.endDate).toLocaleDateString()})`
                      }
                    </span>
                  )}
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Reason for Leave *
                </label>
                <div className="relative">
                  <FileText className="absolute left-3 top-3 text-gray-400 h-4 w-4" />
                  <textarea
                    required
                    value={formData.reason}
                    onChange={(e) => handleInputChange('reason', e.target.value)}
                    rows={4}
                    placeholder="Please provide detailed reason for your leave request..."
                    className="w-full pl-10 pr-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 resize-vertical"
                  />
                </div>
                <p className="text-xs text-gray-500 mt-1">
                  Please be specific about the reason for your leave. This will help in the approval process.
                </p>
              </div>

              <div className="flex justify-between items-center pt-6 border-t">
                <div className="flex space-x-3">
                  <button
                    type="button"
                    onClick={handleReset}
                    className="px-4 py-2 border border-gray-300 text-gray-700 rounded-md hover:bg-gray-50 transition-colors"
                  >
                    Reset Form
                  </button>
                  <button
                    type="button"
                    onClick={() => setShowHistory(true)}
                    className="px-4 py-2 bg-green-500 text-white rounded-md hover:bg-green-600 transition-colors"
                  >
                    View My Leave History
                  </button>
                </div>
                
                <div className="flex space-x-3">
                  <button
                    type="submit"
                    disabled={loading}
                    className="px-6 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
                  >
                    {loading ? 'Submitting...' : 'Submit Leave Request'}
                  </button>
                </div>
              </div>
            </form>
          </div>
        </div>


      </div>
    </div>
  );
};

export default LeaveForm;