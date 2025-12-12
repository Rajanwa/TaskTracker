// components/user/WorkPanelForms/FamilyGroupsForm.tsx
import React from 'react';

interface FamilyGroupsFormProps {
  formData: any;
  onFormDataChange: (data: any) => void;
  mode: 'add' | 'edit';
}

const FamilyGroupsForm: React.FC<FamilyGroupsFormProps> = ({ formData, onFormDataChange, mode }) => {
  const handleInputChange = (field: string, value: any) => {
    // Convert empty strings to null for database compatibility
    const sanitizedValue = value === '' ? null : value;
    const updatedData = { ...formData, [field]: sanitizedValue };
    onFormDataChange(updatedData);
  };

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 gap-6">
        {/* Group Name - This is the only required field for family_groups */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Family Group Name *
          </label>
          <input
            type="text"
            value={formData.groupName || ''}
            onChange={(e) => handleInputChange('groupName', e.target.value)}
            className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
            placeholder="Enter family group name (e.g., Gupta Family, Sharma Group, etc.)"
            required
          />
          <p className="mt-1 text-sm text-gray-500">
            This will be used to group related clients and entities together.
          </p>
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
            placeholder="Enter description of the family group, members, relationships, etc."
          />
        </div>
      </div>

      {/* Information Section */}
      <div className="p-4 border border-blue-200 rounded-lg bg-blue-50">
        <h4 className="font-medium text-blue-900 mb-2">About Family Groups</h4>
        <p className="text-sm text-blue-800">
          Family Groups help you organize related clients, businesses, and entities together. 
          Once created, you can assign this group to proprietorships, companies, individuals, and other entities.
        </p>
      </div>
    </div>
  );
};

export default FamilyGroupsForm;



// Fetch all the groups from Stored Database tables 

