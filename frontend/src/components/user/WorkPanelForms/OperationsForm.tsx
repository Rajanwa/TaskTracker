// components/user/WorkPanelForms/OperationsForm.tsx
import React, { useState } from 'react';
import { Plus, Trash2 } from 'lucide-react';

interface OperationsFormProps {
  formData: any;
  onFormDataChange: (data: any) => void;
  mode: 'add' | 'edit';
}

interface OperationDetail {
  id: string;
  task: string;
  assignedTo: string;
  deadline: string;
  status: 'pending' | 'in-progress' | 'completed' | 'cancelled';
  notes: string;
}

const OperationsForm: React.FC<OperationsFormProps> = ({ formData, onFormDataChange, mode }) => {
  const [operationDetails, setOperationDetails] = useState<OperationDetail[]>(
    formData.details || []
  );

  const handleInputChange = (field: string, value: any) => {
    onFormDataChange({ ...formData, [field]: value });
  };

  const handleDetailsChange = (details: OperationDetail[]) => {
    setOperationDetails(details);
    onFormDataChange({ ...formData, details });
  };

  const addOperationDetail = () => {
    const newDetail: OperationDetail = {
      id: Date.now().toString(),
      task: '',
      assignedTo: '',
      deadline: '',
      status: 'pending',
      notes: ''
    };
    handleDetailsChange([...operationDetails, newDetail]);
  };

  const updateOperationDetail = (id: string, field: string, value: any) => {
    const updatedDetails = operationDetails.map(detail =>
      detail.id === id ? { ...detail, [field]: value } : detail
    );
    handleDetailsChange(updatedDetails);
  };

  const removeOperationDetail = (id: string) => {
    const updatedDetails = operationDetails.filter(detail => detail.id !== id);
    handleDetailsChange(updatedDetails);
  };

  const operationTypes = [
    'Client Onboarding',
    'Document Collection',
    'Compliance Filing',
    'Audit Preparation',
    'Tax Return Filing',
    'GST Return',
    'TDS Compliance',
    'ROC Filing',
    'MSME Registration',
    'GST Registration',
    'Company Incorporation',
    'Due Date Management',
    'Client Meeting',
    'Document Verification',
    'Other Operation'
  ];

  const statusOptions = [
    { value: 'pending', label: 'Pending', color: 'bg-yellow-100 text-yellow-800' },
    { value: 'in-progress', label: 'In Progress', color: 'bg-blue-100 text-blue-800' },
    { value: 'completed', label: 'Completed', color: 'bg-green-100 text-green-800' },
    { value: 'cancelled', label: 'Cancelled', color: 'bg-red-100 text-red-800' }
  ];

  const teamMembers = [
    'John Doe',
    'Jane Smith',
    'Mike Johnson',
    'Sarah Wilson',
    'David Brown',
    'Emily Davis',
    'Robert Miller'
  ];

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* Operation Type */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Operation Type *
          </label>
          <select
            value={formData.operationType || ''}
            onChange={(e) => handleInputChange('operationType', e.target.value)}
            className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
            required
          >
            <option value="">Select Operation Type</option>
            {operationTypes.map((type) => (
              <option key={type} value={type}>{type}</option>
            ))}
          </select>
        </div>

        {/* Status */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Status *
          </label>
          <select
            value={formData.status || 'pending'}
            onChange={(e) => handleInputChange('status', e.target.value)}
            className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
            required
          >
            {statusOptions.map((status) => (
              <option key={status.value} value={status.value}>{status.label}</option>
            ))}
          </select>
        </div>
      </div>

      {/* Description */}
      <div>
        <label className="block text-sm font-medium text-gray-700 mb-2">
          Operation Description *
        </label>
        <textarea
          value={formData.description || ''}
          onChange={(e) => handleInputChange('description', e.target.value)}
          rows={4}
          className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
          placeholder="Describe the operation, objectives, scope, and requirements..."
          required
        />
      </div>

      {/* Operation Details */}
      <div className="border border-gray-200 rounded-lg p-6">
        <div className="flex justify-between items-center mb-4">
          <h3 className="text-lg font-semibold text-gray-900">Operation Tasks</h3>
          <button
            type="button"
            onClick={addOperationDetail}
            className="flex items-center px-3 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 text-sm"
          >
            <Plus className="w-4 h-4 mr-1" />
            Add Task
          </button>
        </div>

        {operationDetails.length === 0 ? (
          <div className="text-center py-8 text-gray-500">
            No tasks added. Click "Add Task" to create operation tasks.
          </div>
        ) : (
          <div className="space-y-4">
            {operationDetails.map((detail, index) => (
              <div key={detail.id} className="border border-gray-200 rounded-lg p-4">
                <div className="flex justify-between items-start mb-3">
                  <h4 className="font-medium text-gray-900">Task #{index + 1}</h4>
                  <button
                    type="button"
                    onClick={() => removeOperationDetail(detail.id)}
                    className="text-red-600 hover:text-red-800 p-1"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-3">
                  {/* Task */}
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Task *
                    </label>
                    <input
                      type="text"
                      value={detail.task}
                      onChange={(e) => updateOperationDetail(detail.id, 'task', e.target.value)}
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 text-sm"
                      placeholder="Enter task description"
                      required
                    />
                  </div>

                  {/* Assigned To */}
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Assigned To
                    </label>
                    <select
                      value={detail.assignedTo}
                      onChange={(e) => updateOperationDetail(detail.id, 'assignedTo', e.target.value)}
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 text-sm"
                    >
                      <option value="">Select Team Member</option>
                      {teamMembers.map((member) => (
                        <option key={member} value={member}>{member}</option>
                      ))}
                    </select>
                  </div>

                  {/* Deadline */}
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Deadline
                    </label>
                    <input
                      type="date"
                      value={detail.deadline}
                      onChange={(e) => updateOperationDetail(detail.id, 'deadline', e.target.value)}
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 text-sm"
                    />
                  </div>

                  {/* Status */}
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Status
                    </label>
                    <select
                      value={detail.status}
                      onChange={(e) => updateOperationDetail(detail.id, 'status', e.target.value)}
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 text-sm"
                    >
                      {statusOptions.map((status) => (
                        <option key={status.value} value={status.value}>{status.label}</option>
                      ))}
                    </select>
                  </div>
                </div>

                {/* Notes */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Notes
                  </label>
                  <textarea
                    value={detail.notes}
                    onChange={(e) => updateOperationDetail(detail.id, 'notes', e.target.value)}
                    rows={2}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 text-sm"
                    placeholder="Additional notes for this task..."
                  />
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Progress Summary */}
      {operationDetails.length > 0 && (
        <div className="p-4 border rounded-lg bg-gray-50">
          <h4 className="font-medium text-gray-900 mb-3">Progress Summary</h4>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-sm">
            <div className="text-center p-3 bg-yellow-50 rounded-lg">
              <div className="text-2xl font-bold text-yellow-600">
                {operationDetails.filter(d => d.status === 'pending').length}
              </div>
              <div className="text-yellow-700">Pending</div>
            </div>
            <div className="text-center p-3 bg-blue-50 rounded-lg">
              <div className="text-2xl font-bold text-blue-600">
                {operationDetails.filter(d => d.status === 'in-progress').length}
              </div>
              <div className="text-blue-700">In Progress</div>
            </div>
            <div className="text-center p-3 bg-green-50 rounded-lg">
              <div className="text-2xl font-bold text-green-600">
                {operationDetails.filter(d => d.status === 'completed').length}
              </div>
              <div className="text-green-700">Completed</div>
            </div>
            <div className="text-center p-3 bg-red-50 rounded-lg">
              <div className="text-2xl font-bold text-red-600">
                {operationDetails.filter(d => d.status === 'cancelled').length}
              </div>
              <div className="text-red-700">Cancelled</div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default OperationsForm;