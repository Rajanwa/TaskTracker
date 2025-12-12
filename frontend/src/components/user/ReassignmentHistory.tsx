import React, { useState, useEffect } from 'react';
import { History, User, Calendar, FileText } from 'lucide-react';
import { getMyReassignments } from '../../utils/reassignmentApi';
import { ReassignmentHistoryItem } from '../../types/reassignment';

const ReassignmentHistory: React.FC = () => {
  const [reassignments, setReassignments] = useState<ReassignmentHistoryItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    loadReassignments();
  }, []);

  const loadReassignments = async () => {
    try {
      setLoading(true);
      const data = await getMyReassignments();
      setReassignments(data);
    } catch (error: any) {
      setError(error.message || 'Failed to load reassignment history');
    } finally {
      setLoading(false);
    }
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleString();
  };

  if (loading) {
    return (
      <div className="bg-white rounded-lg shadow p-6">
        <div className="flex justify-center items-center py-8">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
        </div>
      </div>
    );
  }

  return (
    <div className="bg-white rounded-lg shadow">
      {/* Header */}
      <div className="p-6 border-b">
        <div className="flex items-center space-x-3">
          <History className="h-6 w-6 text-blue-600" />
          <div>
            <h2 className="text-lg font-semibold text-gray-900">Reassignment History</h2>
            <p className="text-sm text-gray-600">Track all task reassignments involving you</p>
          </div>
        </div>
      </div>

      {/* Content */}
      <div className="p-6">
        {error && (
          <div className="mb-4 p-4 bg-red-50 border border-red-200 rounded-lg">
            <p className="text-red-700">{error}</p>
          </div>
        )}

        {reassignments.length === 0 ? (
          <div className="text-center py-8">
            <FileText className="h-12 w-12 mx-auto text-gray-300 mb-4" />
            <h3 className="text-lg font-medium text-gray-900 mb-2">No reassignments found</h3>
            <p className="text-gray-600">You haven't been involved in any task reassignments yet.</p>
          </div>
        ) : (
          <div className="space-y-4">
            {reassignments.map((reassignment) => (
              <div
                key={reassignment.id}
                className="border border-gray-200 rounded-lg p-4 hover:bg-gray-50 transition-colors"
              >
                <div className="flex items-start justify-between mb-3">
                  <div className="flex items-center space-x-2">
                    <User className="h-4 w-4 text-gray-400" />
                    <span className="text-sm font-medium text-gray-900">
                      {reassignment.task_title || `Task #${reassignment.task_id}`}
                    </span>
                  </div>
                  <div className="flex items-center space-x-2 text-xs text-gray-500">
                    <Calendar className="h-3 w-3" />
                    <span>{formatDate(reassignment.reassigned_at)}</span>
                  </div>
                </div>

                {reassignment.task_description && (
                  <div className="mb-3">
                    <p className="text-sm text-gray-600 line-clamp-2">
                      {reassignment.task_description}
                    </p>
                  </div>
                )}

                <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-sm">
                  <div>
                    <span className="font-medium text-gray-700">From:</span>
                    <p className="text-gray-600">{reassignment.old_assignee_name}</p>
                  </div>
                  <div>
                    <span className="font-medium text-gray-700">To:</span>
                    <p className="text-gray-600">{reassignment.new_assignee_name}</p>
                  </div>
                  <div>
                    <span className="font-medium text-gray-700">By:</span>
                    <p className="text-gray-600">{reassignment.reassigned_by_name}</p>
                  </div>
                </div>

                {reassignment.reason && (
                  <div className="mt-3">
                    <span className="font-medium text-gray-700 text-sm">Reason:</span>
                    <p className="text-gray-600 text-sm mt-1">{reassignment.reason}</p>
                  </div>
                )}
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

export default ReassignmentHistory;