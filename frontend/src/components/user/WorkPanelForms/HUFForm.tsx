// components/user/forms/HUFForm.tsx
import React, { useState, useEffect } from 'react';
import { useFormSubmission } from '../../../hooks/useFormSubmission';
// import DebugFormData from '../../DebugFormData';

interface PartnerDetail {
  name: string;
  pan: string;
  aadhaar: string;
}

interface DocumentFile {
  rentAgreement?: File;
  electricityBill?: File;
  gstin?: File;
  msme?: File;
  iec?: File;
  salesBills?: File;
  purchaseBills?: File;
  hufDeed?: File;
  pan?: File;
}

interface OtherDocument {
  id: string;
  name: string;
  description: string;
  file?: File;
  fileName?: string;
  fileUrl?: string;
}

interface HUFFormData {
  // Frontend fields
  name: string;
  pan: string;
  mobile: string;
  email: string;
  address: string;
  aadhaar: string;
  entityName: string;
  businessDescription: string;
  businessType: string;
  gstin: string;
  msme: string;
  iec: string;
  businessAddress: string;
  partnerDetails: PartnerDetail[];
  documents: DocumentFile;
  otherDocuments: OtherDocument[];
  familyGroup: string;
  
  // Database fields
  pan_number?: string;
  mobile_number?: string;
  aadhaar_number?: string;
  entity_name?: string;
  business_description?: string;
  business_type?: string;
  msme_udhyam?: string;
  iec_code?: string;
  business_address?: string;
}

const HUFForm: React.FC<{
  formData: any;
  onFormDataChange: (data: any) => void;
  mode: 'add' | 'edit';
  onSubmit?: (data: any) => void;
}> = ({ formData, onFormDataChange, mode, onSubmit }) => {
  const [showPartners, setShowPartners] = useState(false);
  const { submitForm, isSubmitting, error } = useFormSubmission();

  const businessTypes = [
    'Manufacturing',
    'Trading',
    'Service',
    'Professional',
    'Other'
  ];

  // Field mapping
  const fieldMappings: { [key: string]: string } = {
    'pan': 'pan_number',
    'mobile': 'mobile_number',
    'aadhaar': 'aadhaar_number',
    'entityName': 'entity_name',
    'businessDescription': 'business_description',
    'businessType': 'business_type',
    'msme': 'msme_udhyam',
    'iec': 'iec_code',
    'businessAddress': 'business_address'
  };

  // Initialize form data
  useEffect(() => {
    if (!formData.partnerDetails || !formData.documents) {
      onFormDataChange({
        ...formData,
        partnerDetails: [],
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

  const addPartner = () => {
    const newPartner: PartnerDetail = {
      name: '',
      pan: '',
      aadhaar: ''
    };
    onFormDataChange({
      ...formData,
      partnerDetails: [...(formData.partnerDetails || []), newPartner]
    });
  };

  const updatePartner = (index: number, field: string, value: string) => {
    const updated = [...(formData.partnerDetails || [])];
    updated[index] = { ...updated[index], [field]: value };
    onFormDataChange({
      ...formData,
      partnerDetails: updated
    });
  };

  const removePartner = (index: number) => {
    const updated = [...(formData.partnerDetails || [])];
    updated.splice(index, 1);
    onFormDataChange({
      ...formData,
      partnerDetails: updated
    });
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
      console.log('Submitting HUF form data:', formData);
      
      const result = await submitForm('huf', formData, mode);
      
      if (onSubmit) {
        onSubmit(result);
      }
    } catch (error) {
      console.error('Error submitting HUF form:', error);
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

      {/* (B) Business Details */}
      <div className="border border-gray-200 rounded-lg p-6">
        <h2 className="text-lg font-semibold text-gray-900 mb-4">(B) Business Details</h2>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="md:col-span-2">
            <label className="block text-sm font-medium text-gray-700 mb-1">Name of Entity</label>
            <input
              type="text"
              value={formData.entityName || ''}
              onChange={(e) => handleInputChange('entityName', e.target.value)}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
              placeholder="Enter entity name"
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
            <label className="block text-sm font-medium text-gray-700 mb-1">Type</label>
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
            <label className="block text-sm font-medium text-gray-700 mb-1">MSME/UDHYAM</label>
            <input
              type="text"
              value={formData.msme || ''}
              onChange={(e) => handleInputChange('msme', e.target.value)}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
              placeholder="Enter MSME/UDHYAM number"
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
        </div>
      </div>

      {/* (B) Partner Details */}
      <div className="border border-gray-200 rounded-lg p-6">
        <h2 className="text-lg font-semibold text-gray-900 mb-4">(B) Partner Details</h2>
        
        <div className="flex items-center justify-between mb-3">
          <div className="flex items-center">
            <input
              type="checkbox"
              checked={showPartners}
              onChange={(e) => setShowPartners(e.target.checked)}
              className="h-4 w-4 text-blue-600 focus:ring-blue-500 border-gray-300 rounded"
            />
            <label className="ml-2 block text-sm font-medium text-gray-700">
              Partner Details
            </label>
          </div>
          {showPartners && (
            <button
              type="button"
              onClick={addPartner}
              className="px-3 py-1 bg-green-600 text-white rounded text-sm hover:bg-green-700"
            >
              Add More
            </button>
          )}
        </div>

        {showPartners && (
          <div className="overflow-x-auto">
            <table className="w-full border-collapse border border-gray-300">
              <thead>
                <tr className="bg-gray-50">
                  <th className="border border-gray-300 px-3 py-2 text-left font-medium">Name</th>
                  <th className="border border-gray-300 px-3 py-2 text-left font-medium">PAN</th>
                  <th className="border border-gray-300 px-3 py-2 text-left font-medium">Aadhaar</th>
                  <th className="border border-gray-300 px-3 py-2 text-left font-medium">Action</th>
                </tr>
              </thead>
              <tbody>
                {(formData.partnerDetails || []).map((item: PartnerDetail, index: number) => (
                  <tr key={index}>
                    <td className="border border-gray-300 px-3 py-2">
                      <input
                        type="text"
                        value={item.name}
                        onChange={(e) => updatePartner(index, 'name', e.target.value)}
                        className="w-full px-2 py-1 border border-gray-300 rounded"
                        placeholder="Name"
                      />
                    </td>
                    <td className="border border-gray-300 px-3 py-2">
                      <input
                        type="text"
                        value={item.pan}
                        onChange={(e) => updatePartner(index, 'pan', e.target.value)}
                        className="w-full px-2 py-1 border border-gray-300 rounded"
                        placeholder="PAN"
                      />
                    </td>
                    <td className="border border-gray-300 px-3 py-2">
                      <input
                        type="text"
                        value={item.aadhaar}
                        onChange={(e) => updatePartner(index, 'aadhaar', e.target.value)}
                        className="w-full px-2 py-1 border border-gray-300 rounded"
                        placeholder="Aadhaar"
                      />
                    </td>
                    <td className="border border-gray-300 px-3 py-2 text-center">
                      <button
                        type="button"
                        onClick={() => removePartner(index)}
                        className="text-red-600 hover:text-red-800"
                      >
                        Remove
                      </button>
                    </td>
                  </tr>
                ))}
                {(formData.partnerDetails || []).length === 0 && (
                  <tr>
                    <td colSpan={4} className="border border-gray-300 px-3 py-2 text-center text-gray-500">
                      No partner entries added
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        )}
      </div>

 


      {/* Family Group
      <div className="border border-gray-200 rounded-lg p-6">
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
      {/* <DebugFormData formData={formData} title="HUF Form Data" /> */}

   
    </form>
  );
};

export default HUFForm;