// components/user/forms/IndividualForm.tsx
import React, { useEffect } from 'react';
import { useFormSubmission } from '../../../hooks/useFormSubmission';
// import DebugFormData from '../../DebugFormData';

interface IndividualDocumentFile {
  pan?: File;
  aadhaar?: File;
  clientPhoto?: File;
}

interface OtherDocument {
  id: string;
  name: string;
  description: string;
  file?: File;
  fileName?: string;
  fileUrl?: string;
}

interface IndividualFormData {
  name: string;
  pan: string;
  mobile: string;
  email: string;
  address: string;
  aadhaar: string;
  documents: IndividualDocumentFile;
  otherDocuments: OtherDocument[];
  familyGroup: string;
  
  // Database fields
  pan_number?: string;
  mobile_number?: string;
  aadhaar_number?: string;
}

const IndividualForm: React.FC<{
  formData: any;
  onFormDataChange: (data: any) => void;
  mode: 'add' | 'edit';
  onSubmit?: (data: any) => void;
}> = ({ formData, onFormDataChange, mode, onSubmit }) => {
  const { submitForm, isSubmitting, error } = useFormSubmission();

  // Field mapping
  const fieldMappings: { [key: string]: string } = {
    'pan': 'pan_number',
    'mobile': 'mobile_number',
    'aadhaar': 'aadhaar_number'
  };

  // Initialize form data
  useEffect(() => {
    if (!formData.documents) {
      onFormDataChange({
        ...formData,
        documents: {},
        otherDocuments: [],
        familyGroup: ''
      });
    }
  }, []);

  const handleInputChange = (field: string, value: string) => {
    const dbField = fieldMappings[field];
    
    const updatedData = {
      ...formData,
      [field]: value
    };
    
    if (dbField) {
      updatedData[dbField] = value;
    }
    
    onFormDataChange(updatedData);
  };

  const handleFileChange = (field: keyof IndividualDocumentFile, event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file) {
      onFormDataChange({
        ...formData,
        documents: {
          ...formData.documents,
          [field]: file
        }
      });
    }
  };

  const addOtherDocument = () => {
    const newDocument: OtherDocument = {
      id: Date.now().toString(),
      name: '',
      description: '',
    };
    onFormDataChange({
      ...formData,
      otherDocuments: [...(formData.otherDocuments || []), newDocument]
    });
  };

  const updateOtherDocument = (index: number, field: keyof OtherDocument, value: string) => {
    const updated = [...(formData.otherDocuments || [])];
    updated[index] = { ...updated[index], [field]: value };
    onFormDataChange({
      ...formData,
      otherDocuments: updated
    });
  };

  const removeOtherDocument = (index: number) => {
    const updated = [...(formData.otherDocuments || [])];
    updated.splice(index, 1);
    onFormDataChange({
      ...formData,
      otherDocuments: updated
    });
  };

  const handleOtherDocumentFileChange = (index: number, event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file) {
      const updated = [...(formData.otherDocuments || [])];
      updated[index] = { 
        ...updated[index], 
        file: file,
        fileName: file.name 
      };
      onFormDataChange({
        ...formData,
        otherDocuments: updated
      });
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const result = await submitForm('individual', formData, mode);
      if (onSubmit) {
        onSubmit(result);
      }
    } catch (error) {
      console.error('Error submitting individual form:', error);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      {error && (
        <div className="bg-red-100 border border-red-400 text-red-700 px-4 py-3 rounded">
          {error}
        </div>
      )}

      {/* (A) Client Details */}
      <div className="border border-gray-200 rounded-lg p-6">
        <h2 className="text-lg font-semibold text-gray-900 mb-4">(A) Client Details</h2>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Name <span className="text-red-500">*</span>
            </label>
            <input
              type="text"
              value={formData.name || ''}
              onChange={(e) => handleInputChange('name', e.target.value)}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
              placeholder="Enter client name"
              required
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">PAN</label>
            <input
              type="text"
              value={formData.pan || ''}
              onChange={(e) => handleInputChange('pan', e.target.value)}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
              placeholder="Enter PAN number"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Mobile No.</label>
            <input
              type="tel"
              value={formData.mobile || ''}
              onChange={(e) => handleInputChange('mobile', e.target.value)}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
              placeholder="Enter mobile number"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Email ID</label>
            <input
              type="email"
              value={formData.email || ''}
              onChange={(e) => handleInputChange('email', e.target.value)}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
              placeholder="Enter email address"
            />
          </div>
          <div className="md:col-span-2">
            <label className="block text-sm font-medium text-gray-700 mb-1">Address</label>
            <textarea
              value={formData.address || ''}
              onChange={(e) => handleInputChange('address', e.target.value)}
              rows={3}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
              placeholder="Enter complete address"
            />
          </div>
          <div className="md:col-span-2">
            <label className="block text-sm font-medium text-gray-700 mb-1">Aadhaar</label>
            <input
              type="text"
              value={formData.aadhaar || ''}
              onChange={(e) => handleInputChange('aadhaar', e.target.value)}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
              placeholder="Enter Aadhaar number"
            />
          </div>
        </div>
      </div>

  

      {/* Family Group */}
      {/* <div className="border border-gray-200 rounded-lg p-6">
        <h2 className="text-lg font-semibold text-gray-900 mb-4">Family Group</h2>
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">Family Group Name</label>
          <input
            type="text"
            value={formData.familyGroup || ''}
            onChange={(e) => handleInputChange('familyGroup', e.target.value)}
            className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
            placeholder="Enter family group name (optional)"
          />
        </div>
      </div> */}

      {/* Debug Component */}
      {/* <DebugFormData formData={formData} title="Individual Form Data" /> */}

 
    </form>
  );
};

export default IndividualForm;