// front/src/components/admin/UserActivity/SimpleActivityLogs.tsx
import React, { useState, useEffect } from 'react';
import { RefreshCw, Plus, Database, User, Clock, Calendar, Activity } from 'lucide-react';
import { getCurrentCompany } from '../../../utils/auth';

const SimpleActivityLogs: React.FC = () => {
  const [logs, setLogs] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [total, setTotal] = useState(0);
  const [testLoading, setTestLoading] = useState(false);

  const fetchSimpleLogs = async () => {
    try {
      setLoading(true);
      setError(null);
      
      const token = localStorage.getItem('token');
      const company = getCurrentCompany();
      
      if (!company) {
        setError('No company selected');
        return;
      }
      
      console.log('🔍 Fetching simple activity logs...');
      
      const response = await fetch('http://tasktracker.claud/api/simple-activity/simple-logs', {
        headers: {
          'Authorization': `Bearer ${token}`,
          'X-Company-Database': company.databaseName,
          'Content-Type': 'application/json'
        }
      });
      
      if (!response.ok) {
        throw new Error(`HTTP ${response.status}: ${response.statusText}`);
      }
      
      const data = await response.json();
      console.log('📊 Simple logs response:', data);
      
      if (data.success) {
        setLogs(data.logs || []);
        setTotal(data.total || 0);
      } else {
        setError(data.error || 'Failed to load logs');
      }
      
    } catch (err: any) {
      console.error('❌ Error fetching simple logs:', err);
      setError(err.message || 'Failed to fetch activity logs');
      setLogs([]);
    } finally {
      setLoading(false);
    }
  };

  const addTestData = async () => {
    try {
      setTestLoading(true);
      
      const token = localStorage.getItem('token');
      const company = getCurrentCompany();
      
      const response = await fetch('http://tasktracker.claud/api/simple-activity/add-simple-test-data', {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${token}`,
          'X-Company-Database': company.databaseName,
          'Content-Type': 'application/json'
        }
      });
      
      if (!response.ok) {
        throw new Error('Failed to add test data');
      }
      
      const data = await response.json();
      
      if (data.success) {
        alert(`✅ Added ${data.added} test activity records`);
        fetchSimpleLogs(); // Refresh the data
      }
      
    } catch (err: any) {
      console.error('❌ Error adding test data:', err);
      alert(`Failed to add test data: ${err.message}`);
    } finally {
      setTestLoading(false);
    }
  };

  useEffect(() => {
    fetchSimpleLogs();
  }, []);

  const formatDateTime = (dateString: string) => {
    if (!dateString) return 'N/A';
    try {
      const date = new Date(dateString);
      return date.toLocaleString('en-IN', {
        year: 'numeric',
        month: 'short',
        day: 'numeric',
        hour: '2-digit',
        minute: '2-digit'
      });
    } catch (error) {
      return 'Invalid Date';
    }
  };

  const formatDuration = (seconds: number) => {
    if (!seconds || seconds === 0) return '0s';
    
    const hours = Math.floor(seconds / 3600);
    const minutes = Math.floor((seconds % 3600) / 60);
    
    if (hours > 0) {
      return `${hours}h ${minutes}m`;
    } else if (minutes > 0) {
      return `${minutes}m`;
    } else {
      return `${seconds}s`;
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'logged_in': return 'bg-green-100 text-green-800';
      case 'logged_out': return 'bg-blue-100 text-blue-800';
      case 'timeout': return 'bg-red-100 text-red-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">User Activity Logs</h1>
          <p className="text-gray-600">Track user login/logout activities and session details</p>
        </div>
  
      </div>


      {/* Error Message */}
      {error && (
        <div className="bg-red-50 border-l-4 border-red-500 text-red-700 p-4 rounded">
          <div className="flex items-center">
            <Activity className="h-5 w-5 mr-2" />
            <span className="font-medium">{error}</span>
          </div>
        </div>
      )}

      {/* Loading State */}
      {loading && (
        <div className="bg-white rounded-xl p-8 text-center">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600 mx-auto"></div>
          <p className="mt-2 text-gray-500">Loading activity logs...</p>
        </div>
      )}

      {/* Empty State */}
      {!loading && logs.length === 0 && (
        <div className="bg-white rounded-xl p-8 text-center">
          <Database className="h-12 w-12 text-gray-300 mx-auto mb-4" />
          <h3 className="text-lg font-semibold text-gray-900 mb-2">No Activity Logs Found</h3>
          <p className="text-gray-500 mb-4">
            There are no activity logs in the database yet. Add test data to get started.
          </p>
          <button
            onClick={addTestData}
            disabled={testLoading}
            className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors disabled:opacity-50"
          >
            {testLoading ? 'Adding Test Data...' : 'Add Test Data'}
          </button>
        </div>
      )}

      {/* Data Table */}
      {!loading && logs.length > 0 && (
        <div className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden">
          <div className="p-6 border-b border-gray-200">
            <div className="flex justify-between items-center">
              <h3 className="text-lg font-semibold text-gray-900">
                Recent Activity ({total} total records)
              </h3>
              <div className="text-sm text-gray-500">
                Showing {logs.length} most recent entries
              </div>
            </div>
          </div>

          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-gray-200">
              <thead className="bg-gray-50">
                <tr>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">ID</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">User</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Login Time</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Logout Time</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Purpose</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Duration</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Status</th>
                  {/* <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Device</th> */}
                </tr>
              </thead>
              <tbody className="bg-white divide-y divide-gray-200">
                {logs.map((log) => (
                  <tr key={log.id} className="hover:bg-gray-50">
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                      #{log.id}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="flex items-center">
                        <div className="h-8 w-8 bg-blue-100 rounded-full flex items-center justify-center">
                          <User className="h-4 w-4 text-blue-600" />
                        </div>
                        <div className="ml-4">
                          <div className="text-sm font-medium text-gray-900">{log.user_name}</div>
                          <div className="text-sm text-gray-500">ID: {log.user_id}</div>
                        </div>
                      </div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="text-sm text-gray-900">
                        {formatDateTime(log.login_time)}
                      </div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="text-sm text-gray-900">
                        {log.logout_time ? formatDateTime(log.logout_time) : 'Still active'}
                      </div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="text-sm text-gray-900">{log.login_purpose}</div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="flex items-center">
                        <Clock className="h-4 w-4 text-gray-400 mr-1" />
                        <span className="text-sm font-medium text-gray-900">
                          {formatDuration(log.session_duration)}
                        </span>
                      </div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${getStatusColor(log.status)}`}>
                        {log.status === 'logged_in' ? 'Logged In' : 
                         log.status === 'logged_out' ? 'Logged Out' : 
                         log.status === 'timeout' ? 'Timeout' : log.status}
                      </span>
                    </td>
                    {/* <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                      <div className="truncate max-w-xs">{log.device_info || 'N/A'}</div>
                    </td> */}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

    </div>
  );
};

export default SimpleActivityLogs;