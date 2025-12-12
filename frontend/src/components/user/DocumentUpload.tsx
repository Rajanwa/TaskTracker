// components/user/DocumentUpload.tsx - UPDATED VERSION
import React, { useState, useEffect } from 'react';
import { Upload, User, CreditCard, Trash2, Save, AlertCircle, Check } from 'lucide-react';
import { getCurrentUser, getCurrentCompany } from '../../utils/auth';

interface DocumentData {
  profile_photo: string | null;
  pan_card: string | null;
  aadhar_card: string | null;
  pan_card_number: string | null;
  aadhar_card_number: string | null;
  documents_updated_at: string | null;
}

interface DocumentSectionProps {
  title: string;
  icon: React.ComponentType<any>;
  documentType: string;
  numberField?: keyof DocumentData;
  numberValue?: string | null;
  onNumberChange?: (value: string) => void;
  numberPlaceholder?: string;
  documentUrl: string | null;
  selectedFiles: { [key: string]: File };
  onFileSelect: (documentType: string, file: File) => void;
  onDeleteDocument: (documentType: string) => void;
}

const DocumentSection: React.FC<DocumentSectionProps> = ({
  title,
  icon: Icon,
  documentType,
  numberField,
  numberValue,
  onNumberChange,
  numberPlaceholder,
  documentUrl,
  selectedFiles,
  onFileSelect,
  onDeleteDocument
}) => {
  return (
    <div className="bg-white rounded-lg shadow-md p-6 mb-6">
      <div className="flex items-center mb-4">
        <Icon className="h-6 w-6 text-blue-600 mr-2" />
        <h3 className="text-lg font-semibold text-gray-800">{title}</h3>
        {documentUrl && (
          <Check className="h-5 w-5 text-green-500 ml-2" />
        )}
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* File Upload Section */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Upload {title}
          </label>
          
          {documentUrl ? (
            <div className="border-2 border-dashed border-green-300 rounded-lg p-4 text-center bg-green-50">
              {documentType === 'profile_photo' ? (
                <img 
                  src={documentUrl.startsWith('blob:') 
                    ? documentUrl 
                    : `http://tasktracker.claud${documentUrl}`}
                  alt={title}
                  className="max-h-48 mx-auto mb-2 rounded"
                />
              ) : (
                <div className="flex items-center justify-center">
                  <CreditCard className="h-16 w-16 text-blue-500 mb-2" />
                </div>
              )}
              <p className="text-sm text-green-600 mb-2">✅ {title} uploaded</p>
              <button
                type="button"
                onClick={() => onDeleteDocument(documentType)}
                className="text-red-600 hover:text-red-800 text-sm flex items-center justify-center mx-auto"
              >
                <Trash2 className="h-4 w-4 mr-1" />
                Remove
              </button>
            </div>
          ) : (
            <div className="border-2 border-dashed border-gray-300 rounded-lg p-6 text-center hover:border-blue-400 transition-colors">
              <Upload className="h-8 w-8 text-gray-400 mx-auto mb-2" />
              <p className="text-sm text-gray-600 mb-2">Click to upload {title}</p>
              <input
                type="file"
                accept=".jpg,.jpeg,.png,.gif,.pdf"
                onChange={(e) => e.target.files?.[0] && onFileSelect(documentType, e.target.files[0])}
                className="hidden"
                id={`file-${documentType}`}
              />
              <label
                htmlFor={`file-${documentType}`}
                className="cursor-pointer bg-blue-600 text-white px-4 py-2 rounded text-sm hover:bg-blue-700 transition-colors"
              >
                Choose File
              </label>
              {selectedFiles[documentType] && (
                <p className="text-xs text-gray-500 mt-2">
                  Selected: {selectedFiles[documentType].name}
                </p>
              )}
            </div>
          )}
        </div>

        {/* Number Input Section */}
        {numberField && onNumberChange && (
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              {title} Number
            </label>
            <input
              type="text"
              value={numberValue || ''}
              onChange={(e) => onNumberChange(e.target.value)}
              placeholder={numberPlaceholder}
              className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
              maxLength={documentType === 'pan_card' ? 10 : 12}
            />
            <p className="text-xs text-gray-500 mt-1">
              {numberValue && `${numberValue.length}/${documentType === 'pan_card' ? 10 : 12} characters`}
              {!numberValue && (
                documentType === 'pan_card' 
                  ? 'Format: ABCDE1234F (10 characters)' 
                  : 'Format: 12-digit number'
              )}
            </p>
          </div>
        )}
      </div>
    </div>
  );
};

export const DocumentUpload: React.FC = () => {
  const [documentData, setDocumentData] = useState<DocumentData>({
    profile_photo: null,
    pan_card: null,
    aadhar_card: null,
    pan_card_number: null,
    aadhar_card_number: null,
    documents_updated_at: null
  });
  
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [selectedFiles, setSelectedFiles] = useState<{[key: string]: File}>({});

  useEffect(() => {
    fetchDocumentData();
  }, []);

  const fetchDocumentData = async () => {
    try {
      const token = localStorage.getItem('token');
      const company = getCurrentCompany();
      
      if (!company) {
        setError('No company selected. Please login again.');
        return;
      }

      const response = await fetch('http://tasktracker.claud/api/documents/my-documents', {
        headers: {
          'Authorization': `Bearer ${token}`,
          'X-Company-Database': company.databaseName,
          'X-Company-Token': localStorage.getItem('companyToken') || ''
        },
      });

      if (!response.ok) {
        // Try to get error details
        const errorText = await response.text();
        console.error('API Error Response:', errorText);
        throw new Error(`Failed to fetch document data: ${response.status} ${response.statusText}`);
      }

      const data = await response.json();
      console.log('Fetched document data:', data);
      setDocumentData(data);
    } catch (error) {
      console.error('Error fetching document data:', error);
      setError('Failed to load document data. Please try again later.');
    }
  };

  const handleFileSelect = (documentType: string, file: File) => {
    setSelectedFiles(prev => ({
      ...prev,
      [documentType]: file
    }));
    
    // Create preview URL
    const previewUrl = URL.createObjectURL(file);
    setDocumentData(prev => ({
      ...prev,
      [documentType as keyof DocumentData]: previewUrl
    }));
  };

  const handlePanCardNumberChange = (value: string) => {
    // Convert to uppercase and allow only letters and numbers
    const formattedValue = value.toUpperCase().replace(/[^A-Z0-9]/g, '');
    
    // Limit to 10 characters (5 letters + 4 numbers + 1 letter)
    if (formattedValue.length <= 10) {
      setDocumentData(prev => ({
        ...prev,
        pan_card_number: formattedValue
      }));
    }
  };

  const handleAadharCardNumberChange = (value: string) => {
    // Allow only numbers
    const formattedValue = value.replace(/\D/g, '');
    
    // Limit to 12 characters
    if (formattedValue.length <= 12) {
      setDocumentData(prev => ({
        ...prev,
        aadhar_card_number: formattedValue
      }));
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError('');
    setSuccess('');

    try {
      const token = localStorage.getItem('token');
      const company = getCurrentCompany();
      
      if (!company) {
        throw new Error('No company selected. Please login again.');
      }

      // Check if we have any files or numbers to upload
      const hasFiles = Object.keys(selectedFiles).length > 0;
      const hasNumbers = documentData.pan_card_number || documentData.aadhar_card_number;
      
      if (!hasFiles && !hasNumbers) {
        throw new Error('Please select files to upload or enter document numbers.');
      }

      const formData = new FormData();

      // Append files
      Object.entries(selectedFiles).forEach(([documentType, file]) => {
        formData.append(documentType, file);
      });

      // Append numbers
      if (documentData.pan_card_number) {
        formData.append('pan_card_number', documentData.pan_card_number);
      }
      if (documentData.aadhar_card_number) {
        formData.append('aadhar_card_number', documentData.aadhar_card_number);
      }

      const response = await fetch('http://tasktracker.claud/api/documents/upload-user-documents', {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${token}`,
          'X-Company-Database': company.databaseName,
          'X-Company-Token': localStorage.getItem('companyToken') || ''
        },
        body: formData,
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.error || `Upload failed: ${response.status}`);
      }

      const result = await response.json();
      setSuccess('Documents uploaded successfully!');
      setSelectedFiles({});
      
      // Update localStorage with new user data
      if (result.user) {
        localStorage.setItem('user', JSON.stringify(result.user));
      }
      
      // Refresh document data
      await fetchDocumentData();
      
    } catch (error: any) {
      setError(error.message || 'An unknown error occurred');
    } finally {
      setLoading(false);
    }
  };

 // In the handleDeleteDocument function, update error handling:
const handleDeleteDocument = async (documentType: string) => {
  if (!window.confirm(`Are you sure you want to delete your ${documentType.replace('_', ' ')}?`)) {
    return;
  }

  try {
    const token = localStorage.getItem('token');
    const company = getCurrentCompany();
    
    if (!company) {
      throw new Error('No company selected. Please login again.');
    }

    const response = await fetch('http://tasktracker.claud/api/documents/delete-user-document', {
      method: 'DELETE',
      headers: {
        'Authorization': `Bearer ${token}`,
        'Content-Type': 'application/json',
        'X-Company-Database': company.databaseName,
        'X-Company-Token': localStorage.getItem('companyToken') || ''
      },
      body: JSON.stringify({ document_type: documentType }),
    });

    const responseData = await response.json();
    
    if (!response.ok) {
      console.error('Delete failed response:', responseData);
      throw new Error(responseData.error || `Delete failed: ${response.status}`);
    }

    setSuccess(`${documentType.replace('_', ' ')} deleted successfully!`);
    
    // Update localStorage with new user data
    if (responseData.user) {
      localStorage.setItem('user', JSON.stringify(responseData.user));
    }
    
    // Clear the preview
    setDocumentData(prev => ({
      ...prev,
      [documentType as keyof DocumentData]: null,
      ...(documentType === 'pan_card' && { pan_card_number: null }),
      ...(documentType === 'aadhar_card' && { aadhar_card_number: null })
    }));
    
    // Clear selected file
    setSelectedFiles(prev => {
      const newFiles = { ...prev };
      delete newFiles[documentType];
      return newFiles;
    });
    
  } catch (error: any) {
    console.error('Detailed delete error:', error);
    setError(`Failed to delete document: ${error.message}. Please check console for details.`);
  }
};

  return (
    <div className="max-w-4xl mx-auto p-6">
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-gray-900 mb-2">Document Management</h1>
        <p className="text-gray-600">
          Upload and manage your profile photo, PAN card, and Aadhar card documents
        </p>
      </div>

      {error && (
        <div className="mb-6 bg-red-50 border border-red-200 rounded-lg p-4">
          <div className="flex items-center">
            <AlertCircle className="h-5 w-5 text-red-400 mr-2" />
            <span className="text-red-700">{error}</span>
          </div>
        </div>
      )}

      {success && (
        <div className="mb-6 bg-green-50 border border-green-200 rounded-lg p-4">
          <div className="flex items-center">
            <Check className="h-5 w-5 text-green-400 mr-2" />
            <span className="text-green-700">{success}</span>
          </div>
        </div>
      )}

      <form onSubmit={handleSubmit}>
        {/* Profile Photo Section */}
        <DocumentSection
          title="Profile Photo"
          icon={User}
          documentType="profile_photo"
          documentUrl={documentData.profile_photo}
          selectedFiles={selectedFiles}
          onFileSelect={handleFileSelect}
          onDeleteDocument={handleDeleteDocument}
        />

        {/* PAN Card Section */}
        <DocumentSection
          title="PAN Card"
          icon={CreditCard}
          documentType="pan_card"
          numberField="pan_card_number"
          numberValue={documentData.pan_card_number}
          onNumberChange={handlePanCardNumberChange}
          numberPlaceholder="ABCDE1234F"
          documentUrl={documentData.pan_card}
          selectedFiles={selectedFiles}
          onFileSelect={handleFileSelect}
          onDeleteDocument={handleDeleteDocument}
        />

        {/* Aadhar Card Section */}
        <DocumentSection
          title="Aadhar Card"
          icon={CreditCard}
          documentType="aadhar_card"
          numberField="aadhar_card_number"
          numberValue={documentData.aadhar_card_number}
          onNumberChange={handleAadharCardNumberChange}
          numberPlaceholder="123456789012"
          documentUrl={documentData.aadhar_card}
          selectedFiles={selectedFiles}
          onFileSelect={handleFileSelect}
          onDeleteDocument={handleDeleteDocument}
        />

        {/* Submit Button */}
        <div className="flex justify-end">
          <button
            type="submit"
            disabled={loading || (Object.keys(selectedFiles).length === 0 && !documentData.pan_card_number && !documentData.aadhar_card_number)}
            className="bg-blue-600 text-white px-6 py-3 rounded-lg hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors flex items-center"
          >
            {loading ? (
              <>
                <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white mr-2"></div>
                Uploading...
              </>
            ) : (
              <>
                <Save className="h-5 w-5 mr-2" />
                Save Documents
              </>
            )}
          </button>
        </div>
      </form>

      {/* Last Updated Info */}
      {documentData.documents_updated_at && (
        <div className="mt-6 text-sm text-gray-500 text-center">
          Last updated: {new Date(documentData.documents_updated_at).toLocaleString()}
        </div>
      )}
    </div>
  );
};

export default DocumentUpload;