// components/user/WorkPanelForm.tsx - COMPLETE FIXED VERSION
import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { ArrowLeft, Upload, Download, FileText, Plus, Eye, Search, Trash2, CheckCircle, XCircle, Save } from 'lucide-react';

interface ApiError extends Error {
  response?: {
    status: number;
    statusText: string;
  };
}

interface WorkPanelFormData {
  name: string;
  pan: string;
  mobile: string;
  email: string;
  address: string;
  entityName: string;
  businessDescription: string;
  businessType: string;
  gstin: string;
  msme: string;
  iec: string;
  businessAddress: string;
  din: string;
  shareholding: string;
  partner: string;
  documents: {
    pan: { file: File | null; url: string | null; uploaded: boolean };
    aadhaar: { file: File | null; url: string | null; uploaded: boolean };
    gstin: { file: File | null; url: string | null; uploaded: boolean };
    msme: { file: File | null; url: string | null; uploaded: boolean };
    iec: { file: File | null; url: string | null; uploaded: boolean };
    salesBills: { file: File | null; url: string | null; uploaded: boolean };
    purchaseBills: { file: File | null; url: string | null; uploaded: boolean };
    clientPhoto: { file: File | null; url: string | null; uploaded: boolean };
    rentAgreement: { file: File | null; url: string | null; uploaded: boolean };
    electricityBill: { file: File | null; url: string | null; uploaded: boolean };
  };
  otherDocuments: Array<{
    id: string;
    name: string;
    file: File | null;
    fileUrl: string | null;
    fileName: string | null;
    fileSize: number | null;
    fileType: string | null;
    description: string;
    uploaded: boolean;
    uploading: boolean;
  }>;
}

interface ReportEntry {
  id: number;
  client_name: string;
  pan_number: string;
  mobile_number: string;
  entity_name: string;
  created_at: string;
}

interface FullEntryData extends ReportEntry {
  email: string;
  address: string;
  business_description: string;
  business_type: string;
  gstin: string;
  msme_udhyam: string;
  iec_code: string;
  business_address: string;
  din_number: string;
  shareholding: string;
  partner_name: string;
  pan_document_url: string;
  aadhaar_document_url: string;
  gstin_document_url: string;
  msme_document_url: string;
  iec_document_url: string;
  sales_bills_url: string;
  purchase_bills_url: string;
  client_photo_url: string;
  rent_agreement_url: string;
  electricity_bill_url: string;
  other_documents: any;
  family_group: string;
}

const getErrorMessage = (error: unknown): string => {
  if (error instanceof Error) {
    return error.message;
  } else if (typeof error === 'string') {
    return error;
  } else {
    return 'An unknown error occurred';
  }
};

const WorkPanelForm: React.FC = () => {
  const { formType } = useParams<{ formType: string }>();
  const navigate = useNavigate();
  
  const [mode, setMode] = useState<'add' | 'edit'>('add');
  const [familyGroup, setFamilyGroup] = useState('');
  const [formData, setFormData] = useState<WorkPanelFormData>({
    name: '',
    pan: '',
    mobile: '',
    email: '',
    address: '',
    entityName: '',
    businessDescription: '',
    businessType: '',
    gstin: '',
    msme: '',
    iec: '',
    businessAddress: '',
    din: '',
    shareholding: '',
    partner: '',
    documents: {
      pan: { file: null, url: null, uploaded: false },
      aadhaar: { file: null, url: null, uploaded: false },
      gstin: { file: null, url: null, uploaded: false },
      msme: { file: null, url: null, uploaded: false },
      iec: { file: null, url: null, uploaded: false },
      salesBills: { file: null, url: null, uploaded: false },
      purchaseBills: { file: null, url: null, uploaded: false },
      clientPhoto: { file: null, url: null, uploaded: false },
      rentAgreement: { file: null, url: null, uploaded: false },
      electricityBill: { file: null, url: null, uploaded: false },
    },
    otherDocuments: []
  });

  const [newOtherDocName, setNewOtherDocName] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [reportData, setReportData] = useState<ReportEntry[]>([]);
  const [showReport, setShowReport] = useState(false);
  const [selectedEntry, setSelectedEntry] = useState<FullEntryData | null>(null);
  const [editingId, setEditingId] = useState<number | null>(null);
  const [deleteLoading, setDeleteLoading] = useState<number | null>(null);

  const formTitles: { [key: string]: string } = {
    proprietorship: 'Proprietorship',
    firm: 'Firm',
    company: 'Company',
    individual: 'Individual',
    huf: 'HUF',
    audit: 'Audit',
    family_groups: 'Family Groups',
    itr: 'ITR',
    visiting_cards: 'Visiting Cards',
    due_dates: 'Due Dates',
    operations: 'Operations'
  };

  const businessTypes = [
    'Manufacturing',
    'Trading',
    'Service',
    'Professional',
    'Other'
  ];

  const familyGroups = [
    'Group 1',
    'Group 2',
    'Group 3',
    'Group 4',
    'Group 5'
  ];

  // Load report data when showReport is true
  useEffect(() => {
    if (showReport) {
      loadReportData();
    }
  }, [showReport, formType]);

  const loadReportData = async () => {
    try {
      const company = JSON.parse(localStorage.getItem('selectedCompany') || '{}');
      const token = localStorage.getItem('token');

      const response = await fetch(`http://tasktracker.claud/api/work-panel/${formType}`, {
        headers: {
          'Authorization': `Bearer ${token}`,
          'X-Company-Database': company.databaseName
        }
      });

      if (response.ok) {
        const data = await response.json();
        setReportData(data);
      } else {
        throw new Error('Failed to load report data');
      }
    } catch (error) {
      console.error('Error loading report data:', error);
      alert('Error loading report data. Please try again.');
    }
  };

  const handleInputChange = (field: string, value: string) => {
    setFormData(prev => ({
      ...prev,
      [field]: value
    }));
    setError(null);
  };

  const handleDocumentUpload = async (docType: keyof WorkPanelFormData['documents'], file: File) => {
    try {
      setFormData(prev => ({
        ...prev,
        documents: {
          ...prev.documents,
          [docType]: { file, url: null, uploaded: false }
        }
      }));

      console.log(`📤 Document ${docType} ready for submission:`, file.name);
      
      // For immediate UI feedback, create object URL
      setFormData(prev => ({
        ...prev,
        documents: {
          ...prev.documents,
          [docType]: { 
            file, 
            url: URL.createObjectURL(file), 
            uploaded: true 
          }
        }
      }));

      console.log(`✅ Document ${docType} ready for submission:`, file.name);
    } catch (error) {
      console.error(`❌ Error preparing ${docType}:`, error);
      const errorMessage = getErrorMessage(error);
      setFormData(prev => ({
        ...prev,
        documents: {
          ...prev.documents,
          [docType]: { file: null, url: null, uploaded: false }
        }
      }));
      alert(`Error with ${docType}: ${errorMessage}`);
    }
  };

  // Other Documents Functions
  const addOtherDocument = () => {
    if (!newOtherDocName.trim()) {
      alert('Please enter a document name');
      return;
    }

    const newDoc = {
      id: Date.now().toString(),
      name: newOtherDocName.trim(),
      file: null,
      fileUrl: null,
      fileName: null,
      fileSize: null,
      fileType: null,
      description: '',
      uploaded: false,
      uploading: false
    };

    setFormData(prev => ({
      ...prev,
      otherDocuments: [...prev.otherDocuments, newDoc]
    }));

    setNewOtherDocName('');
  };

  const removeOtherDocument = (id: string) => {
    setFormData(prev => ({
      ...prev,
      otherDocuments: prev.otherDocuments.filter(doc => doc.id !== id)
    }));
  };

  const handleOtherDocUpload = async (id: string, file: File) => {
    try {
      // Set uploading state
      setFormData(prev => ({
        ...prev,
        otherDocuments: prev.otherDocuments.map(doc =>
          doc.id === id ? { 
            ...doc, 
            file,
            fileName: file.name,
            fileSize: file.size,
            fileType: file.type,
            uploading: true 
          } : doc
        )
      }));

      console.log(`📤 Other document ready for submission:`, file.name);
      
      // Update with file info
      setFormData(prev => ({
        ...prev,
        otherDocuments: prev.otherDocuments.map(doc =>
          doc.id === id ? { 
            ...doc, 
            file,
            fileName: file.name,
            fileSize: file.size,
            fileType: file.type,
            uploaded: true,
            uploading: false
          } : doc
        )
      }));

      console.log(`✅ Other document ready for submission:`, file.name);
    } catch (error) {
      console.error(`❌ Error preparing other document:`, error);
      const errorMessage = getErrorMessage(error);
      setFormData(prev => ({
        ...prev,
        otherDocuments: prev.otherDocuments.map(doc =>
          doc.id === id ? { ...doc, uploading: false } : doc
        )
      }));
      alert(`Error with document: ${errorMessage}`);
    }
  };

  const handleOtherDocDescriptionChange = (id: string, description: string) => {
    setFormData(prev => ({
      ...prev,
      otherDocuments: prev.otherDocuments.map(doc =>
        doc.id === id ? { ...doc, description } : doc
      )
    }));
  };

  // Handle form submission (both create and update)
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError(null);
    
    try {
      const company = JSON.parse(localStorage.getItem('selectedCompany') || '{}');
      const token = localStorage.getItem('token');
      
      if (!company.databaseName) {
        throw new Error('No company selected. Please login to a company first.');
      }

      if (!token) {
        throw new Error('No authentication token found. Please login again.');
      }

      // Create FormData object for file upload
      const submitFormData = new FormData();
      
      // Add basic form data
      submitFormData.append('formType', formType || '');
      submitFormData.append('familyGroup', familyGroup);
      submitFormData.append('name', formData.name);
      submitFormData.append('pan', formData.pan);
      submitFormData.append('mobile', formData.mobile);
      submitFormData.append('email', formData.email);
      submitFormData.append('address', formData.address);
      submitFormData.append('entityName', formData.entityName);
      submitFormData.append('businessDescription', formData.businessDescription);
      submitFormData.append('businessType', formData.businessType);
      submitFormData.append('gstin', formData.gstin);
      submitFormData.append('msme', formData.msme);
      submitFormData.append('iec', formData.iec);
      submitFormData.append('businessAddress', formData.businessAddress);
      submitFormData.append('din', formData.din);
      submitFormData.append('shareholding', formData.shareholding);
      submitFormData.append('partner', formData.partner);

      // Add document files if they exist
      if (formData.documents.pan.file) {
        submitFormData.append('pan', formData.documents.pan.file);
      }
      if (formData.documents.aadhaar.file) {
        submitFormData.append('aadhaar', formData.documents.aadhaar.file);
      }
      if (formData.documents.gstin.file) {
        submitFormData.append('gstin', formData.documents.gstin.file);
      }
      if (formData.documents.msme.file) {
        submitFormData.append('msme', formData.documents.msme.file);
      }
      if (formData.documents.iec.file) {
        submitFormData.append('iec', formData.documents.iec.file);
      }
      if (formData.documents.salesBills.file) {
        submitFormData.append('salesBills', formData.documents.salesBills.file);
      }
      if (formData.documents.purchaseBills.file) {
        submitFormData.append('purchaseBills', formData.documents.purchaseBills.file);
      }
      if (formData.documents.clientPhoto.file) {
        submitFormData.append('clientPhoto', formData.documents.clientPhoto.file);
      }
      if (formData.documents.rentAgreement.file) {
        submitFormData.append('rentAgreement', formData.documents.rentAgreement.file);
      }
      if (formData.documents.electricityBill.file) {
        submitFormData.append('electricityBill', formData.documents.electricityBill.file);
      }

      // Add other documents with their files
      formData.otherDocuments.forEach((doc) => {
        if (doc.file) {
          submitFormData.append('otherDocuments', doc.file);
        }
      });

      // Add other documents metadata as JSON
      const otherDocsMetadata = formData.otherDocuments.map(doc => ({
        id: doc.id,
        name: doc.name,
        description: doc.description,
        fileName: doc.fileName,
        fileSize: doc.fileSize,
        fileType: doc.fileType,
        uploaded: doc.uploaded,
        fileUrl: doc.fileUrl
      }));
      submitFormData.append('otherDocuments', JSON.stringify(otherDocsMetadata));

      console.log(`🔄 ${mode === 'edit' ? 'Updating' : 'Submitting'} form...`);

      // Use different endpoint for update vs create
      const endpoint = mode === 'edit' && editingId 
        ? `http://tasktracker.claud/api/work-panel/update/${formType}/${editingId}`
        : 'http://tasktracker.claud/api/work-panel/submit';

      const method = mode === 'edit' ? 'PUT' : 'POST';

      const response = await fetch(endpoint, {
        method: method,
        headers: {
          'Authorization': `Bearer ${token}`,
          'X-Company-Database': company.databaseName
        },
        body: submitFormData
      });

      if (!response.ok) {
        let errorMessage = `Server error: ${response.status}`;
        try {
          const errorData = await response.json();
          errorMessage = errorData.error || errorData.details || errorMessage;
        } catch {
          errorMessage = response.statusText || errorMessage;
        }
        throw new Error(errorMessage);
      }

      const result = await response.json();
      console.log(`✅ Form ${mode === 'edit' ? 'updated' : 'submitted'} successfully:`, result);
      
      alert(`Form ${mode === 'edit' ? 'updated' : 'submitted'} successfully!`);
      handleReset();
      loadReportData();
      
    } catch (error) {
      console.error(`❌ Error ${mode === 'edit' ? 'updating' : 'submitting'} form:`, error);
      const errorMessage = getErrorMessage(error);
      setError(errorMessage);
      alert(`Error: ${errorMessage}`);
    } finally {
      setLoading(false);
    }
  };

  const handleDeleteEntry = async (entryId: number, clientName: string) => {
    if (!window.confirm(`Are you sure you want to delete "${clientName}"? This action cannot be undone.`)) {
      return;
    }

    setDeleteLoading(entryId);
    
    try {
      const company = JSON.parse(localStorage.getItem('selectedCompany') || '{}');
      const token = localStorage.getItem('token');

      const response = await fetch(`http://tasktracker.claud/api/work-panel/${formType}/${entryId}`, {
        method: 'DELETE',
        headers: {
          'Authorization': `Bearer ${token}`,
          'X-Company-Database': company.databaseName,
          'Content-Type': 'application/json'
        }
      });

      if (!response.ok) {
        let errorMessage = `Server error: ${response.status}`;
        try {
          const errorData = await response.json();
          errorMessage = errorData.error || errorData.details || errorMessage;
        } catch {
          errorMessage = response.statusText || errorMessage;
        }
        throw new Error(errorMessage);
      }

      const result = await response.json();
      console.log('✅ Entry deleted successfully:', result);
      
      alert('Entry deleted successfully!');
      loadReportData(); // Refresh the report data
      
    } catch (error) {
      console.error('❌ Error deleting entry:', error);
      const errorMessage = getErrorMessage(error);
      alert(`Error deleting entry: ${errorMessage}`);
    } finally {
      setDeleteLoading(null);
    }
  };

  const handleReset = () => {
    setFormData({
      name: '',
      pan: '',
      mobile: '',
      email: '',
      address: '',
      entityName: '',
      businessDescription: '',
      businessType: '',
      gstin: '',
      msme: '',
      iec: '',
      businessAddress: '',
      din: '',
      shareholding: '',
      partner: '',
      documents: {
        pan: { file: null, url: null, uploaded: false },
        aadhaar: { file: null, url: null, uploaded: false },
        gstin: { file: null, url: null, uploaded: false },
        msme: { file: null, url: null, uploaded: false },
        iec: { file: null, url: null, uploaded: false },
        salesBills: { file: null, url: null, uploaded: false },
        purchaseBills: { file: null, url: null, uploaded: false },
        clientPhoto: { file: null, url: null, uploaded: false },
        rentAgreement: { file: null, url: null, uploaded: false },
        electricityBill: { file: null, url: null, uploaded: false },
      },
      otherDocuments: []
    });
    setFamilyGroup('');
    setNewOtherDocName('');
    setSelectedEntry(null);
    setEditingId(null);
    setMode('add');
  };

  const handleOpenReport = () => {
    setShowReport(true);
    setMode('add');
  };

  const handleEntrySelect = async (entry: ReportEntry) => {
    try {
      const company = JSON.parse(localStorage.getItem('selectedCompany') || '{}');
      const token = localStorage.getItem('token');

      const response = await fetch(`http://tasktracker.claud/api/work-panel/${formType}/${entry.id}`, {
        headers: {
          'Authorization': `Bearer ${token}`,
          'X-Company-Database': company.databaseName
        }
      });

      if (!response.ok) {
        throw new Error('Failed to load entry details');
      }

      const fullData: FullEntryData = await response.json();
      setSelectedEntry(fullData);
      setEditingId(fullData.id);
      
      // Parse other documents
      let otherDocs: { id: any; name: any; file: null; fileUrl: any; fileName: any; fileSize: any; fileType: any; description: any; uploaded: boolean; uploading: boolean; }[] = [];
      if (fullData.other_documents) {
        try {
          otherDocs = Array.isArray(fullData.other_documents) 
            ? fullData.other_documents.map((doc: any) => ({
                id: doc.id || Date.now().toString(),
                name: doc.name || '',
                file: null,
                fileUrl: doc.fileUrl || null,
                fileName: doc.fileName || null,
                fileSize: doc.fileSize || null,
                fileType: doc.fileType || null,
                description: doc.description || '',
                uploaded: !!doc.fileUrl,
                uploading: false
              }))
            : [];
        } catch (e) {
          console.error('Error parsing other documents:', e);
        }
      }
      
      // Populate form with the selected entry data
      setFormData({
        name: fullData.client_name || '',
        pan: fullData.pan_number || '',
        mobile: fullData.mobile_number || '',
        email: fullData.email || '',
        address: fullData.address || '',
        entityName: fullData.entity_name || '',
        businessDescription: fullData.business_description || '',
        businessType: fullData.business_type || '',
        gstin: fullData.gstin || '',
        msme: fullData.msme_udhyam || '',
        iec: fullData.iec_code || '',
        businessAddress: fullData.business_address || '',
        din: fullData.din_number || '',
        shareholding: fullData.shareholding || '',
        partner: fullData.partner_name || '',
        documents: {
          pan: { file: null, url: fullData.pan_document_url, uploaded: !!fullData.pan_document_url },
          aadhaar: { file: null, url: fullData.aadhaar_document_url, uploaded: !!fullData.aadhaar_document_url },
          gstin: { file: null, url: fullData.gstin_document_url, uploaded: !!fullData.gstin_document_url },
          msme: { file: null, url: fullData.msme_document_url, uploaded: !!fullData.msme_document_url },
          iec: { file: null, url: fullData.iec_document_url, uploaded: !!fullData.iec_document_url },
          salesBills: { file: null, url: fullData.sales_bills_url, uploaded: !!fullData.sales_bills_url },
          purchaseBills: { file: null, url: fullData.purchase_bills_url, uploaded: !!fullData.purchase_bills_url },
          clientPhoto: { file: null, url: fullData.client_photo_url, uploaded: !!fullData.client_photo_url },
          rentAgreement: { file: null, url: fullData.rent_agreement_url, uploaded: !!fullData.rent_agreement_url },
          electricityBill: { file: null, url: fullData.electricity_bill_url, uploaded: !!fullData.electricity_bill_url },
        },
        otherDocuments: otherDocs
      });

      setFamilyGroup(fullData.family_group || '');
      setMode('edit');
      setShowReport(false);
      
      console.log(`✅ Loaded entry ${fullData.id} for editing`);
    } catch (error) {
      console.error('Error loading entry details:', error);
      alert('Error loading entry details. Please try again.');
    }
  };

  const handleCancelEdit = () => {
    handleReset();
    setShowReport(true);
  };

  const handleDownloadDocs = () => {
    if (!selectedEntry) {
      alert('Please select an entry first by clicking on it in the report view.');
      return;
    }

    // Create a simple PDF download
    const pdfContent = `
      Client Details Report - ${formTitles[formType!]}
      
      Client Name: ${selectedEntry.client_name}
      PAN: ${selectedEntry.pan_number}
      Mobile: ${selectedEntry.mobile_number}
      Entity: ${selectedEntry.entity_name}
      Created: ${new Date(selectedEntry.created_at).toLocaleDateString()}
      
      Generated on: ${new Date().toLocaleDateString()}
    `;

    const blob = new Blob([pdfContent], { type: 'application/pdf' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `Client_Report_${selectedEntry.client_name}_${selectedEntry.id}.pdf`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);

    alert(`Downloading documents for ${selectedEntry.client_name}`);
  };

  if (!formType || !formTitles[formType]) {
    return <div>Invalid form type</div>;
  }

  return (
    <div className="min-h-screen bg-gray-50 p-6">
      <div className="max-w-6xl mx-auto bg-white rounded-lg shadow-md">
        {/* Header */}
        <div className="border-b border-gray-200 px-6 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-4">
              <button
                onClick={() => navigate(-1)}
                className="flex items-center text-blue-600 hover:text-blue-800"
              >
                <ArrowLeft className="w-5 h-5 mr-1" />
                Back
              </button>
              <h1 className="text-2xl font-bold text-gray-900">
                {formTitles[formType]} {mode === 'edit' && `- Editing ID: ${editingId}`}
              </h1>
              {mode === 'edit' && (
                <span className="px-3 py-1 bg-yellow-100 text-yellow-800 rounded-full text-sm font-medium">
                  Editing Mode
                </span>
              )}
            </div>
            
            <div className="flex items-center space-x-4">
              <div className="flex items-center space-x-2">
                <button
                  onClick={() => {
                    setMode('add');
                    setShowReport(false);
                    handleReset();
                  }}
                  className={`px-4 py-2 rounded-lg border ${
                    mode === 'add' && !showReport
                      ? 'bg-blue-600 text-white border-blue-600' 
                      : 'bg-white text-gray-700 border-gray-300 hover:bg-gray-50'
                  }`}
                >
                  <Plus className="w-4 h-4 inline mr-1" />
                  Add New
                </button>
                <button
                  onClick={() => {
                    setMode('add');
                    setShowReport(true);
                  }}
                  className={`px-4 py-2 rounded-lg border ${
                    showReport
                      ? 'bg-blue-600 text-white border-blue-600' 
                      : 'bg-white text-gray-700 border-gray-300 hover:bg-gray-50'
                  }`}
                >
                  <Eye className="w-4 h-4 inline mr-1" />
                  View Records
                </button>
              </div>
              
              <select 
                value={familyGroup}
                onChange={(e) => setFamilyGroup(e.target.value)}
                className="px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                disabled={mode === 'edit'}
              >
                <option value="">Family Group</option>
                {familyGroups.map((group, index) => (
                  <option key={index} value={group}>{group}</option>
                ))}
              </select>
            </div>
          </div>
        </div>

        {/* Report View */}
        {showReport && (
          <div className="p-6">
            <div className="mb-6">
              <h2 className="text-xl font-semibold text-gray-900 mb-4">
                Records - {formTitles[formType]}
              </h2>
              
              <div className="bg-white border border-gray-200 rounded-lg">
                <div className="overflow-x-auto">
                  <table className="w-full border-collapse border border-gray-300">
                    <thead>
                      <tr className="bg-gray-50">
                        <th className="border border-gray-300 px-4 py-2 text-left font-medium">ID</th>
                        <th className="border border-gray-300 px-4 py-2 text-left font-medium">Client Name</th>
                        <th className="border border-gray-300 px-4 py-2 text-left font-medium">PAN</th>
                        <th className="border border-gray-300 px-4 py-2 text-left font-medium">Mobile</th>
                        <th className="border border-gray-300 px-4 py-2 text-left font-medium">Entity Name</th>
                        <th className="border border-gray-300 px-4 py-2 text-left font-medium">Created Date</th>
                        <th className="border border-gray-300 px-4 py-2 text-left font-medium">Actions</th>
                      </tr>
                    </thead>
                    <tbody>
                      {reportData.map((entry) => (
                        <tr 
                          key={entry.id}
                          className={`hover:bg-gray-50 ${
                            selectedEntry?.id === entry.id ? 'bg-blue-50' : ''
                          }`}
                        >
                          <td className="border border-gray-300 px-4 py-2">{entry.id}</td>
                          <td className="border border-gray-300 px-4 py-2">{entry.client_name}</td>
                          <td className="border border-gray-300 px-4 py-2">{entry.pan_number}</td>
                          <td className="border border-gray-300 px-4 py-2">{entry.mobile_number}</td>
                          <td className="border border-gray-300 px-4 py-2">{entry.entity_name}</td>
                          <td className="border border-gray-300 px-4 py-2">
                            {new Date(entry.created_at).toLocaleDateString()}
                          </td>
                          <td className="border border-gray-300 px-4 py-2">
                            <button
                              onClick={() => handleEntrySelect(entry)}
                              className="px-3 py-1 bg-green-600 text-white rounded hover:bg-green-700 text-sm mr-2"
                            >
                              Edit
                            </button>
                            <button
                              onClick={() => handleDeleteEntry(entry.id, entry.client_name)}
                              disabled={deleteLoading === entry.id}
                              className="px-3 py-1 bg-red-600 text-white rounded hover:bg-red-700 text-sm disabled:opacity-50"
                            >
                              {deleteLoading === entry.id ? 'Deleting...' : 'Delete'}
                            </button>
                          </td>
                        </tr>
                      ))}
                      {reportData.length === 0 && (
                        <tr>
                          <td colSpan={7} className="border border-gray-300 px-4 py-4 text-center text-gray-500">
                            No records found
                          </td>
                        </tr>
                      )}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Form Content */}
        {!showReport && (
          <form onSubmit={handleSubmit} className="p-6 space-y-8">
            {/* Error Display */}
            {error && (
              <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-lg">
                <strong>Error:</strong> {error}
              </div>
            )}

            {/* Mode Indicator */}
            {mode === 'edit' && (
              <div className="bg-yellow-50 border border-yellow-200 text-yellow-800 px-4 py-3 rounded-lg">
                <strong>Editing Mode:</strong> You are editing record ID: {editingId}. 
                Changes will update the existing record.
              </div>
            )}

            {/* (A) Client Details */}
            <div className="border border-gray-200 rounded-lg p-6">
              <h2 className="text-lg font-semibold text-gray-900 mb-4">(A) Bussiness Details</h2>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Name *</label>
                  <input
                    type="text"
                    value={formData.name}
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
                    value={formData.pan}
                    onChange={(e) => handleInputChange('pan', e.target.value)}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                    placeholder="Enter PAN number"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Business Description </label>
                  <input
                    type="tel"
                    value={formData.mobile}
                    onChange={(e) => handleInputChange('mobile', e.target.value)}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                    placeholder="Enter mobile number"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Email ID</label>
                  <input
                    type="email"
                    value={formData.email}
                    onChange={(e) => handleInputChange('email', e.target.value)}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                    placeholder="Enter email address"
                  />
                </div>
                <div className="md:col-span-2">
                  <label className="block text-sm font-medium text-gray-700 mb-1">Address</label>
                  <textarea
                    value={formData.address}
                    onChange={(e) => handleInputChange('address', e.target.value)}
                    rows={3}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                    placeholder="Enter complete address"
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
                    value={formData.entityName}
                    onChange={(e) => handleInputChange('entityName', e.target.value)}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                    placeholder="Enter entity name"
                  />
                </div>
                <div className="md:col-span-2">
                  <label className="block text-sm font-medium text-gray-700 mb-1">Business Description</label>
                  <textarea
                    value={formData.businessDescription}
                    onChange={(e) => handleInputChange('businessDescription', e.target.value)}
                    rows={2}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                    placeholder="Describe the business"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Type</label>
                  <select
                    value={formData.businessType}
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
                    value={formData.gstin}
                    onChange={(e) => handleInputChange('gstin', e.target.value)}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                    placeholder="Enter GSTIN"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">MSME/UDHYAM</label>
                  <input
                    type="text"
                    value={formData.msme}
                    onChange={(e) => handleInputChange('msme', e.target.value)}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                    placeholder="Enter MSME/UDHYAM number"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">IEC</label>
                  <input
                    type="text"
                    value={formData.iec}
                    onChange={(e) => handleInputChange('iec', e.target.value)}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                    placeholder="Enter IEC code"
                  />
                </div>
                <div className="md:col-span-2">
                  <label className="block text-sm font-medium text-gray-700 mb-1">Business Address</label>
                  <textarea
                    value={formData.businessAddress}
                    onChange={(e) => handleInputChange('businessAddress', e.target.value)}
                    rows={3}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                    placeholder="Enter business address"
                  />
                </div>
              </div>
            </div>

            {/* Document Upload Section */}
            <div className="border border-gray-200 rounded-lg p-6">
              <h2 className="text-lg font-semibold text-gray-900 mb-4 flex items-center">
                <Upload className="w-5 h-5 mr-2" />
                Upload Documents {mode === 'edit' && '(Existing files will be kept if not re-uploaded)'}
              </h2>
              
              <div className="overflow-x-auto">
                <table className="w-full border-collapse border border-gray-300">
                  <thead>
                    <tr className="bg-gray-50">
                      <th className="border border-gray-300 px-4 py-2 text-left font-medium">No.</th>
                      <th className="border border-gray-300 px-4 py-2 text-left font-medium">Document Name</th>
                      <th className="border border-gray-300 px-4 py-2 text-left font-medium">Status</th>
                      <th className="border border-gray-300 px-4 py-2 text-left font-medium">Action</th>
                    </tr>
                  </thead>
                  <tbody>
                    {[
                      { no: 1, name: 'PAN', key: 'pan' },
                      { no: 2, name: 'ADHAAR', key: 'aadhaar' },
                      { no: 3, name: 'GSTIN', key: 'gstin' },
                      { no: 4, name: 'MSME', key: 'msme' },
                      { no: 5, name: 'IEC', key: 'iec' },
                      { no: 6, name: 'Sales Bill (3 Nos)', key: 'salesBills' },
                      { no: 7, name: 'Purchase Bills (3 Nos)', key: 'purchaseBills' },
                      { no: 8, name: 'Photo of Client', key: 'clientPhoto' },
                      { no: 9, name: 'Rent Agreement', key: 'rentAgreement' },
                      { no: 10, name: 'Electricity Bill', key: 'electricityBill' },
                    ].map((doc) => {
                      const docData = formData.documents[doc.key as keyof typeof formData.documents];
                      return (
                        <tr key={doc.no}>
                          <td className="border border-gray-300 px-4 py-2">{doc.no}</td>
                          <td className="border border-gray-300 px-4 py-2">{doc.name}</td>
                          <td className="border border-gray-300 px-4 py-2">
                            {docData.uploaded ? (
                              <span className="flex items-center text-green-600">
                                <CheckCircle className="w-4 h-4 mr-1" />
                                {docData.file ? `New: ${docData.file.name}` : 'Existing file'}
                              </span>
                            ) : docData.file ? (
                              <span className="text-blue-600">Ready to upload: {docData.file.name}</span>
                            ) : docData.url ? (
                              <span className="text-gray-600">Existing file</span>
                            ) : (
                              <span className="text-gray-500">Not uploaded</span>
                            )}
                          </td>
                          <td className="border border-gray-300 px-4 py-2">
                            <label className="inline-flex items-center px-3 py-1 bg-blue-600 text-white rounded-lg cursor-pointer hover:bg-blue-700">
                              <Upload className="w-4 h-4 mr-1" />
                              {docData.uploaded || docData.url ? 'Re-upload' : 'Upload'}
                              <input
                                type="file"
                                className="hidden"
                                onChange={(e) => {
                                  if (e.target.files?.[0]) {
                                    handleDocumentUpload(doc.key as keyof WorkPanelFormData['documents'], e.target.files[0]);
                                  }
                                }}
                                accept=".jpg,.jpeg,.png,.pdf,.doc,.docx,.xls,.xlsx"
                              />
                            </label>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
              
              {/* Other Documents Section */}
              <div className="mt-6 border-t pt-6">
                <h3 className="text-md font-semibold text-gray-900 mb-4">Other Documents</h3>
                
                {/* Add New Other Document */}
                <div className="flex gap-2 mb-4">
                  <input
                    type="text"
                    value={newOtherDocName}
                    onChange={(e) => setNewOtherDocName(e.target.value)}
                    className="flex-1 px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                    placeholder="Enter document name"
                    onKeyPress={(e) => {
                      if (e.key === 'Enter') {
                        e.preventDefault();
                        addOtherDocument();
                      }
                    }}
                  />
                  <button
                    type="button"
                    onClick={addOtherDocument}
                    className="px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700"
                  >
                    Add Document
                  </button>
                </div>

                {/* Other Documents List */}
                {formData.otherDocuments.length > 0 && (
                  <div className="space-y-3">
                    {formData.otherDocuments.map((doc) => (
                      <div key={doc.id} className="flex items-center gap-4 p-3 border border-gray-200 rounded-lg">
                        <div className="flex-1">
                          <div className="font-medium text-gray-900 flex items-center gap-2">
                            {doc.name}
                            {doc.uploaded && (
                              <CheckCircle className="w-4 h-4 text-green-600" />
                            )}
                            {doc.uploading && (
                              <span className="text-blue-600 text-sm">Uploading...</span>
                            )}
                          </div>
                          <input
                            type="text"
                            value={doc.description}
                            onChange={(e) => handleOtherDocDescriptionChange(doc.id, e.target.value)}
                            className="w-full mt-1 px-2 py-1 border border-gray-300 rounded text-sm"
                            placeholder="Document description (optional)"
                          />
                          {doc.fileName && (
                            <div className="text-xs text-gray-500 mt-1">
                              File: {doc.fileName} ({doc.fileSize ? (doc.fileSize / 1024 / 1024).toFixed(2) : 0} MB)
                            </div>
                          )}
                          {doc.fileUrl && !doc.file && (
                            <div className="text-xs text-gray-500 mt-1">
                              Existing file
                            </div>
                          )}
                        </div>
                        <div className="flex items-center gap-2">
                          <label className="inline-flex items-center px-3 py-1 bg-blue-600 text-white rounded-lg cursor-pointer hover:bg-blue-700 text-sm disabled:opacity-50 disabled:cursor-not-allowed">
                            <Upload className="w-3 h-3 mr-1" />
                            {doc.uploaded || doc.fileUrl ? 'Re-upload' : 'Upload'}
                            <input
                              type="file"
                              className="hidden"
                              onChange={(e) => {
                                if (e.target.files?.[0]) {
                                  handleOtherDocUpload(doc.id, e.target.files[0]);
                                }
                              }}
                              disabled={doc.uploading}
                              accept=".jpg,.jpeg,.png,.pdf,.doc,.docx,.xls,.xlsx"
                            />
                          </label>
                          <button
                            type="button"
                            onClick={() => removeOtherDocument(doc.id)}
                            className="p-1 text-red-600 hover:text-red-800"
                            title="Remove document"
                            disabled={doc.uploading}
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>

            {/* (C) Other Details */}
            <div className="border border-gray-200 rounded-lg p-6">
              <h2 className="text-lg font-semibold text-gray-900 mb-4">(C) Other Details</h2>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">DIN (if any)</label>
                  <input
                    type="text"
                    value={formData.din}
                    onChange={(e) => handleInputChange('din', e.target.value)}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                    placeholder="Enter DIN"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Shareholding</label>
                  <input
                    type="text"
                    value={formData.shareholding}
                    onChange={(e) => handleInputChange('shareholding', e.target.value)}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                    placeholder="Shareholding %"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Partner</label>
                  <input
                    type="text"
                    value={formData.partner}
                    onChange={(e) => handleInputChange('partner', e.target.value)}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                    placeholder="Partner name"
                  />
                </div>
              </div>
            </div>

            {/* Form Actions */}
            <div className="flex justify-between items-center pt-6 border-t border-gray-200">
              <div className="flex items-center space-x-4">
                <button
                  type="button"
                  onClick={handleOpenReport}
                  className="flex items-center px-4 py-2 text-gray-700 bg-gray-100 rounded-lg hover:bg-gray-200"
                >
                  <Search className="w-4 h-4 mr-1" />
                  View Records
                </button>
                {mode === 'edit' && (
                  <button
                    type="button"
                    onClick={handleCancelEdit}
                    className="flex items-center px-4 py-2 text-gray-700 bg-gray-100 rounded-lg hover:bg-gray-200"
                  >
                    <XCircle className="w-4 h-4 mr-1" />
                    Cancel Edit
                  </button>
                )}
              </div>
              
              <div className="flex items-center space-x-4">
                <button
                  type="button"
                  onClick={handleReset}
                  className="px-6 py-2 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50"
                >
                  Reset
                </button>
                <button
                  type="submit"
                  disabled={loading}
                  className="px-6 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 focus:ring-2 focus:ring-blue-500 focus:ring-offset-2 disabled:opacity-50 disabled:cursor-not-allowed flex items-center"
                >
                  {loading ? (
                    <>
                      <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white mr-2"></div>
                      {mode === 'edit' ? 'Updating...' : 'Submitting...'}
                    </>
                  ) : (
                    <>
                      {mode === 'edit' ? <Save className="w-4 h-4 mr-1" /> : <Plus className="w-4 h-4 mr-1" />}
                      {mode === 'edit' ? 'Update' : 'Submit'}
                    </>
                  )}
                </button>
              </div>
            </div>
          </form>
        )}
      </div>
    </div>
  );
};

export default WorkPanelForm;