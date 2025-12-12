// components/user/forms/CompanyForm.tsx
import React, { useState, useEffect } from 'react';
import { useFormSubmission } from '../../../hooks/useFormSubmission';
// import DebugFormData from '../../DebugFormData';

interface ShareholdingData {
  name: string;
  pan: string;
  shares: string;
  faceValue: string;
}

interface PartnerData {
  name: string;
  pan: string;
  profitRatio: string;
}

interface DocumentFile {
  pan?: File;
  moa?: File;
  gstin?: File;
  msme?: File;
  iec?: File;
  salesBills?: File;
  purchaseBills?: File;
  authLetter?: File;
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

interface CompanyFormData {
  // Frontend field names
  name: string;
  pan: string;
  businessDescription: string;
  businessType: string;
  cin: string;
  gstin: string;
  msme: string;
  iec: string;
  startupRegNo: string;
  businessAddress: string;
  incorporationDate: string;
  website: string;
  companyEmail: string;
  numberOfDirectors: string;
  numberOfShareholders: string;
  authorizedSignatory: string;
  authorizedSharesCount: string;
  authorizedSharesFaceValue: string;
  paidupSharesCount: string;
  paidupSharesFaceValue: string;
  shareholdingData: ShareholdingData[];
  partnerData: PartnerData[];
  documents: DocumentFile;
  otherDocuments: OtherDocument[];
  familyGroup: string;
  
  // Database field names (will be mapped)
  pan_number?: string;
  business_description?: string;
  business_type?: string;
  msme_udhyam?: string;
  iec_code?: string;
  startup_reg_no?: string;
  business_address?: string;
  incorporation_date?: string;
  company_email?: string;
  number_of_directors?: string;
  number_of_shareholders?: string;
  authorized_signatory?: string;
  authorized_shares_count?: string;
  authorized_shares_face_value?: string;
  paidup_shares_count?: string;
  paidup_shares_face_value?: string;
}

const CompanyForm: React.FC<{
  formData: any;
  onFormDataChange: (data: any) => void;
  mode: 'add' | 'edit';
  onSubmit?: (data: any) => void;
}> = ({ formData, onFormDataChange, mode, onSubmit }) => {
  const [showShareholding, setShowShareholding] = useState(false);
  const [showPartners, setShowPartners] = useState(false);
  const { submitForm, isSubmitting, error } = useFormSubmission();

  const businessTypes = [
    'Private Limited',
    'Public Limited',
    'One Person Company',
    'Section 8 Company',
    'Other'
  ];

  // Field mapping for frontend to database
  const fieldMappings: { [key: string]: string } = {
    'pan': 'pan_number',
    'businessDescription': 'business_description',
    'businessType': 'business_type',
    'msme': 'msme_udhyam',
    'iec': 'iec_code',
    'startupRegNo': 'startup_reg_no',
    'businessAddress': 'business_address',
    'incorporationDate': 'incorporation_date',
    'companyEmail': 'company_email',
    'numberOfDirectors': 'number_of_directors',
    'numberOfShareholders': 'number_of_shareholders',
    'authorizedSignatory': 'authorized_signatory',
    'authorizedSharesCount': 'authorized_shares_count',
    'authorizedSharesFaceValue': 'authorized_shares_face_value',
    'paidupSharesCount': 'paidup_shares_count',
    'paidupSharesFaceValue': 'paidup_shares_face_value'
  };

  // Initialize form data
  useEffect(() => {
    if (!formData.shareholdingData || !formData.documents) {
      onFormDataChange({
        ...formData,
        shareholdingData: [],
        partnerData: [],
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
      [field]: value // Keep frontend field
    };
    
    // Also set database field if mapping exists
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

  const addShareholding = () => {
    const newShareholding: ShareholdingData = {
      name: '',
      pan: '',
      shares: '',
      faceValue: ''
    };
    onFormDataChange({
      ...formData,
      shareholdingData: [...(formData.shareholdingData || []), newShareholding]
    });
  };

  const updateShareholding = (index: number, field: string, value: string) => {
    const updated = [...(formData.shareholdingData || [])];
    updated[index] = { ...updated[index], [field]: value };
    onFormDataChange({
      ...formData,
      shareholdingData: updated
    });
  };

  const removeShareholding = (index: number) => {
    const updated = [...(formData.shareholdingData || [])];
    updated.splice(index, 1);
    onFormDataChange({
      ...formData,
      shareholdingData: updated
    });
  };

  const addPartner = () => {
    const newPartner: PartnerData = {
      name: '',
      pan: '',
      profitRatio: ''
    };
    onFormDataChange({
      ...formData,
      partnerData: [...(formData.partnerData || []), newPartner]
    });
  };

  const updatePartner = (index: number, field: string, value: string) => {
    const updated = [...(formData.partnerData || [])];
    updated[index] = { ...updated[index], [field]: value };
    onFormDataChange({
      ...formData,
      partnerData: updated
    });
  };

  const removePartner = (index: number) => {
    const updated = [...(formData.partnerData || [])];
    updated.splice(index, 1);
    onFormDataChange({
      ...formData,
      partnerData: updated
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
      console.log('Submitting company form data:', formData);
      
      const result = await submitForm('company', formData, mode);
      
      if (onSubmit) {
        onSubmit(result);
      }
    } catch (error) {
      console.error('Error submitting company form:', error);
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
              placeholder="Enter company name"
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
            <label className="block text-sm font-medium text-gray-700 mb-1">Type</label>
            <select
              value={formData.businessType || ''}
              onChange={(e) => handleInputChange('businessType', e.target.value)}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
            >
              <option value="">Select company type</option>
              {businessTypes.map(type => (
                <option key={type} value={type}>{type}</option>
              ))}
            </select>
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">CIN</label>
            <input
              type="text"
              value={formData.cin || ''}
              onChange={(e) => handleInputChange('cin', e.target.value)}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
              placeholder="Enter CIN number"
            />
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
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Startup Reg No.</label>
            <input
              type="text"
              value={formData.startupRegNo || ''}
              onChange={(e) => handleInputChange('startupRegNo', e.target.value)}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
              placeholder="Enter startup registration number"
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
            <label className="block text-sm font-medium text-gray-700 mb-1">Incorporation Date</label>
            <input
              type="date"
              value={formData.incorporationDate || ''}
              onChange={(e) => handleInputChange('incorporationDate', e.target.value)}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Website</label>
            <input
              type="url"
              value={formData.website || ''}
              onChange={(e) => handleInputChange('website', e.target.value)}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
              placeholder="Enter website URL"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Company Email</label>
            <input
              type="email"
              value={formData.companyEmail || ''}
              onChange={(e) => handleInputChange('companyEmail', e.target.value)}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
              placeholder="Enter company email"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">No. Of Directors</label>
            <input
              type="number"
              value={formData.numberOfDirectors || ''}
              onChange={(e) => handleInputChange('numberOfDirectors', e.target.value)}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
              placeholder="Enter number of directors"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">No. Of Shareholders</label>
            <input
              type="number"
              value={formData.numberOfShareholders || ''}
              onChange={(e) => handleInputChange('numberOfShareholders', e.target.value)}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
              placeholder="Enter number of shareholders"
            />
          </div>
          <div className="md:col-span-2">
            <label className="block text-sm font-medium text-gray-700 mb-1">Authorized Signatory</label>
            <input
              type="text"
              value={formData.authorizedSignatory || ''}
              onChange={(e) => handleInputChange('authorizedSignatory', e.target.value)}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
              placeholder="Enter authorized signatory name"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Authorized No. Of Shares</label>
            <input
              type="number"
              value={formData.authorizedSharesCount || ''}
              onChange={(e) => handleInputChange('authorizedSharesCount', e.target.value)}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
              placeholder="Enter authorized shares count"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Face Value of Shares</label>
            <input
              type="number"
              step="0.01"
              value={formData.authorizedSharesFaceValue || ''}
              onChange={(e) => handleInputChange('authorizedSharesFaceValue', e.target.value)}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
              placeholder="Enter face value"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Paid up No. Of Shares</label>
            <input
              type="number"
              value={formData.paidupSharesCount || ''}
              onChange={(e) => handleInputChange('paidupSharesCount', e.target.value)}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
              placeholder="Enter paid up shares count"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Face Value of Shares</label>
            <input
              type="number"
              step="0.01"
              value={formData.paidupSharesFaceValue || ''}
              onChange={(e) => handleInputChange('paidupSharesFaceValue', e.target.value)}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
              placeholder="Enter face value"
            />
          </div>
        </div>
      </div>

      {/* (C) Other Details */}
      <div className="border border-gray-200 rounded-lg p-6">
        <h2 className="text-lg font-semibold text-gray-900 mb-4">(C) Other Details</h2>
        
        <div className="space-y-4">
          {/* Shareholding Section */}
          <div>
            <div className="flex items-center justify-between mb-3">
              <div className="flex items-center">
                <input
                  type="checkbox"
                  checked={showShareholding}
                  onChange={(e) => setShowShareholding(e.target.checked)}
                  className="h-4 w-4 text-blue-600 focus:ring-blue-500 border-gray-300 rounded"
                />
                <label className="ml-2 block text-sm font-medium text-gray-700">
                  Shareholding
                </label>
              </div>
              {showShareholding && (
                <button
                  type="button"
                  onClick={addShareholding}
                  className="px-3 py-1 bg-green-600 text-white rounded text-sm hover:bg-green-700"
                >
                  Add More
                </button>
              )}
            </div>

            {showShareholding && (
              <div className="overflow-x-auto">
                <table className="w-full border-collapse border border-gray-300">
                  <thead>
                    <tr className="bg-gray-50">
                      <th className="border border-gray-300 px-3 py-2 text-left font-medium">Name</th>
                      <th className="border border-gray-300 px-3 py-2 text-left font-medium">PAN</th>
                      <th className="border border-gray-300 px-3 py-2 text-left font-medium">No of Shares</th>
                      <th className="border border-gray-300 px-3 py-2 text-left font-medium">Face Value of Share</th>
                      <th className="border border-gray-300 px-3 py-2 text-left font-medium">Action</th>
                    </tr>
                  </thead>
                  <tbody>
                    {(formData.shareholdingData || []).map((item: ShareholdingData, index: number) => (
                      <tr key={index}>
                        <td className="border border-gray-300 px-3 py-2">
                          <input
                            type="text"
                            value={item.name}
                            onChange={(e) => updateShareholding(index, 'name', e.target.value)}
                            className="w-full px-2 py-1 border border-gray-300 rounded"
                            placeholder="Name"
                          />
                        </td>
                        <td className="border border-gray-300 px-3 py-2">
                          <input
                            type="text"
                            value={item.pan}
                            onChange={(e) => updateShareholding(index, 'pan', e.target.value)}
                            className="w-full px-2 py-1 border border-gray-300 rounded"
                            placeholder="PAN"
                          />
                        </td>
                        <td className="border border-gray-300 px-3 py-2">
                          <input
                            type="text"
                            value={item.shares}
                            onChange={(e) => updateShareholding(index, 'shares', e.target.value)}
                            className="w-full px-2 py-1 border border-gray-300 rounded"
                            placeholder="No of Shares"
                          />
                        </td>
                        <td className="border border-gray-300 px-3 py-2">
                          <input
                            type="text"
                            value={item.faceValue}
                            onChange={(e) => updateShareholding(index, 'faceValue', e.target.value)}
                            className="w-full px-2 py-1 border border-gray-300 rounded"
                            placeholder="Face Value"
                          />
                        </td>
                        <td className="border border-gray-300 px-3 py-2 text-center">
                          <button
                            type="button"
                            onClick={() => removeShareholding(index)}
                            className="text-red-600 hover:text-red-800"
                          >
                            Remove
                          </button>
                        </td>
                      </tr>
                    ))}
                    {(formData.shareholdingData || []).length === 0 && (
                      <tr>
                        <td colSpan={5} className="border border-gray-300 px-3 py-2 text-center text-gray-500">
                          No shareholding entries added
                        </td>
                      </tr>
                    )}
                  </tbody>
                </table>
              </div>
            )}
          </div>

          {/* Partner Section */}
          <div>
            <div className="flex items-center justify-between mb-3">
              <div className="flex items-center">
                <input
                  type="checkbox"
                  checked={showPartners}
                  onChange={(e) => setShowPartners(e.target.checked)}
                  className="h-4 w-4 text-blue-600 focus:ring-blue-500 border-gray-300 rounded"
                />
                <label className="ml-2 block text-sm font-medium text-gray-700">
                  Partner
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
                      <th className="border border-gray-300 px-3 py-2 text-left font-medium">Profit Ratio</th>
                      <th className="border border-gray-300 px-3 py-2 text-left font-medium">Action</th>
                    </tr>
                  </thead>
                  <tbody>
                    {(formData.partnerData || []).map((item: PartnerData, index: number) => (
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
                            value={item.profitRatio}
                            onChange={(e) => updatePartner(index, 'profitRatio', e.target.value)}
                            className="w-full px-2 py-1 border border-gray-300 rounded"
                            placeholder="Profit Ratio"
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
                    {(formData.partnerData || []).length === 0 && (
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
      {/* <DebugFormData formData={formData} title="Company Form Data" /> */}

      {/* Submit Button */}
 
    </form>
  );
};

export default CompanyForm;