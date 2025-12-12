// components/user/WorkPanelForms/DueDatesForm.tsx
import React from 'react';

interface DueDatesFormProps {
  formData: any;
  onFormDataChange: (data: any) => void;
  mode: 'add' | 'edit';
}

const DueDatesForm: React.FC<DueDatesFormProps> = ({ formData, onFormDataChange, mode }) => {
  const handleInputChange = (field: string, value: any) => {
    const updatedData = { ...formData, [field]: value };
    
    // Calculate remaining days if expiry date is provided
    if (field === 'expiryDate' && value) {
      const expiryDate = new Date(value);
      const today = new Date();
      const remainingDays = Math.ceil((expiryDate.getTime() - today.getTime()) / (1000 * 60 * 60 * 24));
      updatedData.remainingDays = Math.max(0, remainingDays);
    }
    
    onFormDataChange(updatedData);
  };

  const dueDateTypes = [
    'GST Return',
    'Income Tax Return',
    'TDS Payment',
    'TDS Return',
    'Advance Tax',
    'Professional Tax',
    'PF Return',
    'ESI Return',
    'Company Compliance',
    'ROC Filing',
    'MSME Return',
    'Customs Duty',
    'Excise Duty',
    'Other'
  ];

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* Name */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Name/Title *
          </label>
          <input
            type="text"
            value={formData.name || ''}
            onChange={(e) => handleInputChange('name', e.target.value)}
            className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
            placeholder="Enter due date name or title"
            required
          />
        </div>

        {/* Type */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Type *
          </label>
          <select
            value={formData.type || ''}
            onChange={(e) => handleInputChange('type', e.target.value)}
            className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
            required
          >
            <option value="">Select Type</option>
            {dueDateTypes.map((type) => (
              <option key={type} value={type}>{type}</option>
            ))}
          </select>
        </div>

        {/* PAN Number */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            PAN Number
          </label>
          <input
            type="text"
            value={formData.pan || ''}
            onChange={(e) => handleInputChange('pan', e.target.value.toUpperCase())}
            className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
            placeholder="Enter PAN number"
            maxLength={10}
          />
        </div>

        {/* Issue Date */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Issue Date
          </label>
          <input
            type="date"
            value={formData.issueDate || ''}
            onChange={(e) => handleInputChange('issueDate', e.target.value)}
            className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
          />
        </div>

        {/* Expiry Date */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Expiry/Due Date *
          </label>
          <input
            type="date"
            value={formData.expiryDate || ''}
            onChange={(e) => handleInputChange('expiryDate', e.target.value)}
            className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
            required
          />
        </div>

        {/* Remaining Days */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Remaining Days
          </label>
          <input
            type="number"
            value={formData.remainingDays || 0}
            readOnly
            className="w-full px-3 py-2 border border-gray-300 rounded-lg bg-gray-50"
          />
          <div className="mt-1 text-sm text-gray-500">
            {formData.remainingDays > 30 ? (
              <span className="text-green-600">✅ Plenty of time remaining</span>
            ) : formData.remainingDays > 7 ? (
              <span className="text-yellow-600">⚠️ Due soon</span>
            ) : formData.remainingDays > 0 ? (
              <span className="text-red-600">🚨 Urgent - Due in {formData.remainingDays} days</span>
            ) : formData.remainingDays === 0 ? (
              <span className="text-red-600">🚨 Due today!</span>
            ) : (
              <span className="text-red-600"></span>
            )}
          </div>
        </div>
      </div>

      {/* Description */}
      <div>
        <label className="block text-sm font-medium text-gray-700 mb-2">
          Description
        </label>
        <textarea
          value={formData.description || ''}
          onChange={(e) => handleInputChange('description', e.target.value)}
          rows={4}
          className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
          placeholder="Enter detailed description of the due date, compliance requirements, notes, etc."
        />
      </div>

      {/* Status Indicator */}
      {(formData.expiryDate || formData.remainingDays !== undefined) && (
        <div className="p-4 border rounded-lg bg-gray-50">
          <h4 className="font-medium text-gray-900 mb-2">Due Date Status</h4>
          <div className="flex items-center space-x-4">
            <div className={`px-3 py-1 rounded-full text-sm font-medium ${
              (formData.remainingDays || 0) > 30 ? 'bg-green-100 text-green-800' :
              (formData.remainingDays || 0) > 7 ? 'bg-yellow-100 text-yellow-800' :
              'bg-red-100 text-red-800'
            }`}>
              {formData.remainingDays > 0 ? 
                `${formData.remainingDays} days remaining` : 
                formData.remainingDays === 0 ?
                'Due today' :
                `${Math.abs(formData.remainingDays || 0)} days overdue`
              }
            </div>
            {formData.expiryDate && (
              <div className="text-sm text-gray-600">
                Due: {new Date(formData.expiryDate).toLocaleDateString()}
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
};

export default DueDatesForm;