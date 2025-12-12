// components/user/forms/FirmForm.tsx
import React, { useEffect } from 'react';
import { useFormSubmission } from '../../../hooks/useFormSubmission';
// import DebugFormData from '../../DebugFormData';

interface DocumentFile {
  partnershipPan?: File;
  partnershipDeed?: File;
  gstin?: File;
  msme?: File;
  iec?: File;
  salesBills?: File;
  purchaseBills?: File;
  authorizedLetter?: File;
  rentAgreement?: File;
  electricityBill?: File;
}

interface OtherDocument {
  id: string;
  name: string;
  description: string;
  file?: File;
  fileName?: string;
  fileUrl?: string;
}

interface FirmFormData {
  // Frontend fields
  name: string;
  pan: string;
  businessDescription: string;
  businessType: string;
  gstin: string;
  msme: string;
  iec: string;
  businessAddress: string;
  dateOfIncorporation: string;
  numberOfPartners: string;
  authorizedSignatory: string;
  documents: DocumentFile;
  otherDocuments: OtherDocument[];
  familyGroup: string;
  
  // Database fields
  pan_number?: string;
  business_description?: string;
  business_type?: string;
  msme_udhyam?: string;
  iec_code?: string;
  business_address?: string;
  date_of_incorporation?: string;
  number_of_partners?: string;
  authorized_signatory?: string;
}

const FirmForm: React.FC<{
  formData: any;
  onFormDataChange: (data: any) => void;
  mode: 'add' | 'edit';
  onSubmit?: (data: any) => void;
}> = ({ formData, onFormDataChange, mode, onSubmit }) => {
  const { submitForm, isSubmitting, error } = useFormSubmission();

  const businessTypes = [
    'Manufacturing',
    'Trading',
    'Service',
    'Professional',
    'Partnership',
    'Other'
  ];

  // Field mapping
  const fieldMappings: { [key: string]: string } = {
    'pan': 'pan_number',
    'businessDescription': 'business_description',
    'businessType': 'business_type',
    'msme': 'msme_udhyam',
    'iec': 'iec_code',
    'businessAddress': 'business_address',
    'dateOfIncorporation': 'date_of_incorporation',
    'numberOfPartners': 'number_of_partners',
    'authorizedSignatory': 'authorized_signatory'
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

  const handleFileChange = (field: keyof DocumentFile, event: React.ChangeEvent<HTMLInputElement>) => {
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
      console.log('Submitting firm form data:', formData);
      
      const result = await submitForm('firm', formData, mode);
      
      if (onSubmit) {
        onSubmit(result);
      }
    } catch (error) {
      console.error('Error submitting firm form:', error);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      {error && (
        <div className="bg-red-100 border border-red-400 text-red-700 px-4 py-3 rounded">
          {error}
        </div>
      )}

      {/* (A) Business Details */}
      <div className="border border-gray-200 rounded-lg p-6">
        <h2 className="text-lg font-semibold text-gray-900 mb-4">(A) Business Details</h2>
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
              placeholder="Enter business name"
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
          <div className="md:col-span-2">
            <label className="block text-sm font-medium text-gray-700 mb-1">Business Description</label>
            <textarea
              value={formData.businessDescription || ''}
              onChange={(e) => handleInputChange('businessDescription', e.target.value)}
              rows={2}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
              placeholder="Describe the business"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Type of Business</label>
            <select
              value={formData.businessType || ''}
              onChange={(e) => handleInputChange('businessType', e.target.value)}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
            >
              <option value="">Select business type</option>
              {businessTypes.map(type => (
                <option key={type} value={type}>{type}</option>
              ))}
            </select>
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">GSTIN</label>
            <input
              type="text"
              value={formData.gstin || ''}
              onChange={(e) => handleInputChange('gstin', e.target.value)}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
              placeholder="Enter GSTIN"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">MSME/Udyam</label>
            <input
              type="text"
              value={formData.msme || ''}
              onChange={(e) => handleInputChange('msme', e.target.value)}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
              placeholder="Enter MSME/Udyam number"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">IEC</label>
            <input
              type="text"
              value={formData.iec || ''}
              onChange={(e) => handleInputChange('iec', e.target.value)}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
              placeholder="Enter IEC code"
            />
          </div>
          <div className="md:col-span-2">
            <label className="block text-sm font-medium text-gray-700 mb-1">Business Address</label>
            <textarea
              value={formData.businessAddress || ''}
              onChange={(e) => handleInputChange('businessAddress', e.target.value)}
              rows={3}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
              placeholder="Enter business address"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Date of Incorporation</label>
            <input
              type="date"
              value={formData.dateOfIncorporation || ''}
              onChange={(e) => handleInputChange('dateOfIncorporation', e.target.value)}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Number of Partners</label>
            <input
              type="number"
              value={formData.numberOfPartners || ''}
              onChange={(e) => handleInputChange('numberOfPartners', e.target.value)}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
              placeholder="Enter number of partners"
            />
          </div>
          <div className="md:col-span-2">
            <label className="block text-sm font-medium text-gray-700 mb-1">Authorized Signatory (In GST)</label>
            <input
              type="text"
              value={formData.authorizedSignatory || ''}
              onChange={(e) => handleInputChange('authorizedSignatory', e.target.value)}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
              placeholder="Enter authorized signatory name"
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
      {/* <DebugFormData formData={formData} title="Firm Form Data" /> */}


    </form>
  );
};

export default FirmForm;