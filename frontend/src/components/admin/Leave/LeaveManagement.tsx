// components/leave/LeaveRequests.tsx
import React, { useState, useEffect } from 'react';
import { Calendar, CheckCircle, XCircle, Clock, Filter } from 'lucide-react';
import { getAllLeaveEntries, updateLeaveStatus } from '../../../utils/api';

interface LeaveEntry {
  id: string;
  userId: string;
  userName: string;
  leaveType: string;
  startDate: string;
  endDate: string;
  reason: string;
  leaveDays: number;
  status: 'pending' | 'approved' | 'rejected';
  createdAt: string;
  approvedBy?: string;
  approvedAt?: string;
  comments?: string;
}

// Helper function to format date to dd/mm/yyyy
const formatDate = (dateString: string): string => {
  try {
    const date = new Date(dateString);
    if (isNaN(date.getTime())) {
      return 'Invalid Date';
    }
    
    const day = date.getDate().toString().padStart(2, '0');
    const month = (date.getMonth() + 1).toString().padStart(2, '0');
    const year = date.getFullYear();
    
    return `${day}/${month}/${year}`;
  } catch (error) {
    console.error('Error formatting date:', error, dateString);
    return 'Invalid Date';
  }
};

export const LeaveRequests: React.FC = () => {
  const [leaveEntries, setLeaveEntries] = useState<LeaveEntry[]>([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState<'all' | 'pending' | 'approved' | 'rejected'>('all');

  useEffect(() => {
    loadLeaveEntries();
  }, []);

  const loadLeaveEntries = async () => {
    try {
      const entries = await getAllLeaveEntries();
      setLeaveEntries(entries);
    } catch (error) {
      console.error('Error loading leave entries:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleStatusUpdate = async (entryId: string, status: 'approved' | 'rejected', comments?: string) => {
    try {
      const currentUser = JSON.parse(localStorage.getItem('user') || '{}');
      
      console.log('🔄 Updating leave status:', { entryId, status, approvedBy: currentUser.name, comments });
      
      await updateLeaveStatus(entryId, status, currentUser.name || 'Admin', comments);
      
      alert(`Leave request ${status} successfully!`);
      await loadLeaveEntries();
    } catch (error: any) {
      console.error('Error updating leave status:', error);
      alert(`Failed to update leave status: ${error.message}`);
    }
  };

  const filteredEntries = leaveEntries.filter(entry => 
    filter === 'all' || entry.status === filter
  );

  const getStatusIcon = (status: LeaveEntry['status']) => {
    switch (status) {
      case 'approved': return <CheckCircle className="h-4 w-4" />;
      case 'rejected': return <XCircle className="h-4 w-4" />;
      case 'pending': return <Clock className="h-4 w-4" />;
      default: return <Clock className="h-4 w-4" />;
    }
  };

  const getStatusColor = (status: LeaveEntry['status']) => {
    switch (status) {
      case 'approved': return 'text-green-600 bg-green-100 border-green-200';
      case 'rejected': return 'text-red-600 bg-red-100 border-red-200';
      case 'pending': return 'text-yellow-600 bg-yellow-100 border-yellow-200';
      default: return 'text-gray-600 bg-gray-100 border-gray-200';
    }
  };

  if (loading) {
    return (
      <div className="flex justify-center items-center h-64">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-500"></div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Leave Requests</h1>
          <p className="text-gray-600 mt-1">Manage and review employee leave applications</p>
        </div>
        <div className="flex items-center space-x-4">
          <div className="flex items-center space-x-2">
            <Filter className="h-4 w-4 text-gray-500" />
            <select
              value={filter}
              onChange={(e) => setFilter(e.target.value as any)}
              className="px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
            >
              <option value="all">All Requests</option>
              <option value="pending">Pending</option>
              <option value="approved">Approved</option>
              <option value="rejected">Rejected</option>
            </select>
          </div>
        </div>
      </div>

      <div className="bg-white shadow overflow-hidden sm:rounded-lg">
        {filteredEntries.length > 0 ? (
          <div className="divide-y divide-gray-200">
            {filteredEntries.map((entry) => (
              <div key={entry.id} className="p-6 hover:bg-gray-50 transition-colors">
                <div className="flex items-start justify-between">
                  <div className="flex-1">
                    <div className="flex items-center justify-between mb-3">
                      <div>
                        <h3 className="text-lg font-semibold text-gray-900">{entry.userName}</h3>
                        <p className="text-sm text-gray-500">Applied on {formatDate(entry.createdAt)}</p>
                      </div>
                      <div className={`inline-flex items-center px-3 py-1 rounded-full text-sm font-medium border ${getStatusColor(entry.status)}`}>
                        {getStatusIcon(entry.status)}
                        <span className="ml-1.5">{entry.status.charAt(0).toUpperCase() + entry.status.slice(1)}</span>
                      </div>
                    </div>
                    
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mb-4">
                      <div className="bg-gray-50 p-3 rounded-lg">
                        <p className="text-sm font-medium text-gray-500">Leave Type</p>
                        <p className="text-gray-900 font-semibold">{entry.leaveType}</p>
                      </div>
                      <div className="bg-gray-50 p-3 rounded-lg">
                        <p className="text-sm font-medium text-gray-500">Start Date</p>
                        <p className="text-gray-900 font-semibold">{formatDate(entry.startDate)}</p>
                      </div>
                      <div className="bg-gray-50 p-3 rounded-lg">
                        <p className="text-sm font-medium text-gray-500">End Date</p>
                        <p className="text-gray-900 font-semibold">{formatDate(entry.endDate)}</p>
                      </div>
                      <div className="bg-gray-50 p-3 rounded-lg">
                        <p className="text-sm font-medium text-gray-500">Duration</p>
                        <p className="text-gray-900 font-semibold">{entry.leaveDays} day(s)</p>
                      </div>
                    </div>
                    
                    <div className="mb-4">
                      <p className="text-sm font-medium text-gray-500 mb-2">Reason for Leave</p>
                      <p className="text-gray-700 bg-gray-50 p-3 rounded-lg">{entry.reason}</p>
                    </div>
                    
                    {entry.comments && (
                      <div className="mb-4">
                        <p className="text-sm font-medium text-gray-500 mb-2">Admin Comments</p>
                        <p className="text-gray-700 bg-blue-50 p-3 rounded-lg border border-blue-100">{entry.comments}</p>
                      </div>
                    )}
                    
                    {entry.approvedBy && (
                      <div className="text-sm text-gray-500">
                        <p>Processed by {entry.approvedBy} on {entry.approvedAt ? formatDate(entry.approvedAt) : 'N/A'}</p>
                      </div>
                    )}
                  </div>
                  
                  {entry.status === 'pending' && (
                    <div className="flex flex-col space-y-2 ml-6">
                      <button
                        onClick={() => {
                          const comments = prompt('Enter approval comments (optional):');
                          handleStatusUpdate(entry.id, 'approved', comments || '');
                        }}
                        className="flex items-center px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 transition-colors min-w-[120px]"
                      >
                        <CheckCircle className="h-4 w-4 mr-2" />
                        Approve
                      </button>
                      <button
                        onClick={() => {
                          const comments = prompt('Enter rejection comments:');
                          if (comments) {
                            handleStatusUpdate(entry.id, 'rejected', comments);
                          }
                        }}
                        className="flex items-center px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700 transition-colors min-w-[120px]"
                      >
                        <XCircle className="h-4 w-4 mr-2" />
                        Reject
                      </button>
                    </div>
                  )}
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className="px-4 py-12 text-center">
            <Calendar className="h-16 w-16 mx-auto text-gray-300 mb-4" />
            <p className="text-lg font-medium text-gray-900 mb-2">No leave requests found</p>
            <p className="text-gray-500">
              {filter !== 'all' ? 'Try changing the filter to see more requests' : 'No leave requests have been submitted yet'}
            </p>
          </div>
        )}
      </div>
    </div>
  );
};

export default LeaveRequests;