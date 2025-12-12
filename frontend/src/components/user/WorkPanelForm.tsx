// components/user/WorkPanelForm.tsx - COMPLETE CORRECT VERSION
import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import {
  Save,
  Plus,
  Trash2,
  Edit3,
  Eye,
  Download,
  Upload,
  Shield,
  ArrowLeft,
  Search,
  Filter,
  Users,
  FileText, 
  Building,
  UserCheck,
  FileDigit,
  CreditCard,
  CalendarDays,
  Settings,
  Info 
} from 'lucide-react';
import { useFormSubmission } from '../../hooks/useFormSubmission';
import { getWorkPanelEntries, getWorkPanelEntry, deleteWorkPanelEntry, getFamilyGroups } from '../../utils/workPanelApi';
import { getCurrentUser } from '../../utils/auth';


// Add interface
interface ClientEntity {
  id: number;
  name: string;
  type: string;
  form_type: string;
  pan_number?: string;
  created_at: string;
}
// Form types and interfaces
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

interface PartnerDetails {
  name: string;
  pan: string;
  relation: string;
  share: string;
}

interface OtherDocument {
  id: string;
  name: string;
  description: string;
  file?: File;
  fileName?: string;
  fileUrl?: string;
}

interface FormData {
  [key: string]: any;
  documents: { [key: string]: File };
  otherDocuments: OtherDocument[];
  familyGroup?: string;
}


interface WorkPanelFormData {
  [key: string]: any;
  documents: { [key: string]: File };
  otherDocuments: OtherDocument[];
  familyGroup?: string;
}

interface WorkPanelEntry {
  id: number;
  [key: string]: any;
}

interface WorkPanelFormProps {
  isAdminView?: boolean;
}

const WorkPanelForm: React.FC<WorkPanelFormProps> = ({ isAdminView = false }) => {
  const { formType } = useParams<{ formType: string }>();
  const navigate = useNavigate();
  const { submitForm, isSubmitting, error } = useFormSubmission();
  const [currentUser] = useState(getCurrentUser());
  const [clientEntities, setClientEntities] = useState<ClientEntity[]>([]);
  // State management
  const [entries, setEntries] = useState<WorkPanelEntry[]>([]);
  const [loading, setLoading] = useState(false);
  const [editingEntry, setEditingEntry] = useState<WorkPanelEntry | null>(null);
  const [viewingEntry, setViewingEntry] = useState<WorkPanelEntry | null>(null);
  const [familyGroups, setFamilyGroups] = useState<any[]>([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedFamilyGroup, setSelectedFamilyGroup] = useState('');

  // Form state - dynamic based on formType
  const [formData, setFormData] = useState<WorkPanelFormData>({
    documents: {},
    otherDocuments: []
  });

  // Initialize form based on type
  useEffect(() => {
    initializeForm();
    loadFamilyGroups();
    fetchEntries();
  }, [formType]);

  const initializeForm = () => {
    if (!formType) return;

    const baseFormData: any = {
      documents: {},
      otherDocuments: []
    };

    // Set default fields based on form type
    switch (formType) {
      case 'proprietorship':
        baseFormData.name = '';
        baseFormData.pan = '';
        baseFormData.mobile = '';
        baseFormData.email = '';
        baseFormData.address = '';
        baseFormData.entityName = '';
        baseFormData.businessDescription = '';
        baseFormData.businessType = '';
        baseFormData.gstin = '';
        baseFormData.msme = '';
        baseFormData.iec = '';
        baseFormData.businessAddress = '';
        baseFormData.din = '';
        baseFormData.shareholdingData = [];
        baseFormData.partnerData = [];
        baseFormData.familyGroup = '';
        break;

      case 'firm':
        baseFormData.name = '';
        baseFormData.pan = '';
        baseFormData.businessDescription = '';
        baseFormData.businessType = '';
        baseFormData.gstin = '';
        baseFormData.msme = '';
        baseFormData.iec = '';
        baseFormData.businessAddress = '';
        baseFormData.dateOfIncorporation = '';
        baseFormData.numberOfPartners = '';
        baseFormData.authorizedSignatory = '';
        baseFormData.familyGroup = '';
        break;

      case 'company':
        baseFormData.name = '';
        baseFormData.pan = '';
        baseFormData.businessDescription = '';
        baseFormData.businessType = '';
        baseFormData.cin = '';
        baseFormData.gstin = '';
        baseFormData.msme = '';
        baseFormData.iec = '';
        baseFormData.startupRegNo = '';
        baseFormData.businessAddress = '';
        baseFormData.incorporationDate = '';
        baseFormData.website = '';
        baseFormData.companyEmail = '';
        baseFormData.numberOfDirectors = '';
        baseFormData.numberOfShareholders = '';
        baseFormData.authorizedSignatory = '';
        baseFormData.authorizedSharesCount = '';
        baseFormData.authorizedSharesFaceValue = '';
        baseFormData.paidupSharesCount = '';
        baseFormData.paidupSharesFaceValue = '';
        baseFormData.shareholdingData = [];
        baseFormData.partnerData = [];
        baseFormData.familyGroup = '';
        break;

      case 'individual':
        baseFormData.name = '';
        baseFormData.pan = '';
        baseFormData.mobile = '';
        baseFormData.email = '';
        baseFormData.address = '';
        baseFormData.aadhaar = '';
        baseFormData.familyGroup = '';
        break;

      case 'huf':
        baseFormData.name = '';
        baseFormData.pan = '';
        baseFormData.mobile = '';
        baseFormData.email = '';
        baseFormData.address = '';
        baseFormData.aadhaar = '';
        baseFormData.entityName = '';
        baseFormData.businessDescription = '';
        baseFormData.businessType = '';
        baseFormData.gstin = '';
        baseFormData.msme = '';
        baseFormData.iec = '';
        baseFormData.businessAddress = '';
        baseFormData.partnerDetails = [];
        baseFormData.familyGroup = '';
        break;

      case 'audit':
        baseFormData.pan = '';
        baseFormData.name = '';
        baseFormData.firmName = '';
        baseFormData.financialYear = '';
        baseFormData.familyGroup = '';
        break;

      case 'itr':
        baseFormData.pan = '';
        baseFormData.name = '';
        baseFormData.financialYear = '';
        baseFormData.familyGroup = '';
        break;

      case 'due_dates':
        baseFormData.name = '';
        baseFormData.type = '';
        baseFormData.description = '';
        baseFormData.pan = '';
        baseFormData.issueDate = '';
        baseFormData.expiryDate = '';
        baseFormData.remainingDays = '';
        baseFormData.familyGroup = '';
        break;

      case 'visiting_cards':
        baseFormData.companyName = '';
        baseFormData.contactPerson = '';
        baseFormData.mobile = '';
        baseFormData.email = '';
        baseFormData.businessDescription = '';
        baseFormData.address = '';
        baseFormData.city = '';
        baseFormData.state = '';
        baseFormData.pincode = '';
        baseFormData.website = '';
        baseFormData.familyGroup = '';
        break;

      case 'family_groups':
        baseFormData.groupName = '';
        baseFormData.description = '';
        break;

      case 'operations':
        baseFormData.operationType = '';
        baseFormData.description = '';
        baseFormData.details = {};
        baseFormData.status = 'pending';
        baseFormData.familyGroup = '';
        break;

      default:
        baseFormData.name = '';
        baseFormData.familyGroup = '';
    }

    setFormData(baseFormData);
  };

  const loadFamilyGroups = async () => {
    try {
      const groups = await getFamilyGroups();
      setFamilyGroups(groups);
    } catch (error) {
      console.error('Error loading family groups:', error);
    }
  };

  // Update the fetchEntries function
  const fetchEntries = async () => {
    if (!formType) {
      console.error('❌ Cannot fetch entries: formType is undefined');
      return;
    }

    setLoading(true);
    try {
      console.log(`📋 Fetching entries for form type: ${formType}`);
      const data = await getWorkPanelEntries(formType);

      console.log('✅ Entries fetched successfully:', {
        count: data.length,
        data: data
      });

      setEntries(data);

    } catch (error) {
      console.error('❌ Error fetching entries:', error);
      alert('Failed to load entries. Please check console for details.');
    } finally {
      setLoading(false);
    }
  };

  const handleInputChange = (field: string, value: any) => {
    setFormData(prev => ({
      ...prev,
      [field]: value
    }));
  };

  const handleDocumentUpload = (field: string, file: File) => {
    setFormData(prev => ({
      ...prev,
      documents: {
        ...prev.documents,
        [field]: file
      }
    }));
  };

  const handleArrayFieldChange = (field: string, index: number, subField: string, value: any) => {
    setFormData(prev => {
      const newArray = [...(prev[field] || [])];
      if (!newArray[index]) newArray[index] = {};
      newArray[index][subField] = value;
      return { ...prev, [field]: newArray };
    });
  };

  const addArrayField = (field: string, template: any) => {
    setFormData(prev => ({
      ...prev,
      [field]: [...(prev[field] || []), template]
    }));
  };

  const removeArrayField = (field: string, index: number) => {
    setFormData(prev => ({
      ...prev,
      [field]: (prev[field] || []).filter((_: any, i: number) => i !== index)
    }));
  };

  const handleOtherDocumentAdd = () => {
    const newDoc: OtherDocument = {
      id: Date.now().toString(),
      name: '',
      description: '',
      file: undefined
    };

    setFormData(prev => ({
      ...prev,
      otherDocuments: [...prev.otherDocuments, newDoc]
    }));
  };

  const handleOtherDocumentChange = (index: number, field: string, value: string) => {
    setFormData(prev => {
      const newDocs = [...prev.otherDocuments];
      newDocs[index] = { ...newDocs[index], [field]: value };
      return { ...prev, otherDocuments: newDocs };
    });
  };

  const handleOtherDocumentFileChange = (index: number, file: File) => {
    setFormData(prev => {
      const newDocs = [...prev.otherDocuments];
      newDocs[index] = {
        ...newDocs[index],
        file,
        fileName: file.name
      };
      return { ...prev, otherDocuments: newDocs };
    });
  };

  const removeOtherDocument = (index: number) => {
    setFormData(prev => ({
      ...prev,
      otherDocuments: prev.otherDocuments.filter((_, i) => i !== index)
    }));
  };

  // Update the handleSubmit function
// In components/user/WorkPanelForm.tsx - Update handleSubmit
// In front/src/components/user/WorkPanelForm.tsx - FIXED handleSubmit function
const handleSubmit = async (e: React.FormEvent) => {
  e.preventDefault();

  if (!formType) return;

  try {
    const submissionData = new FormData();
    
    // Add basic form data
    submissionData.append('formType', formType);
    
    // Add family group if selected
    if (formData.familyGroup && formData.familyGroup !== '') {
      submissionData.append('familyGroup', formData.familyGroup.toString());
    }

    // Add all form fields (convert empty strings to null)
    Object.keys(formData).forEach(key => {
      if (key !== 'documents' && key !== 'otherDocuments' && key !== 'familyGroup') {
        let value = formData[key];
        
        // Convert empty strings to null for better database handling
        if (value === '' || value === null || value === undefined) {
          value = null;
        }
        
        if (value !== null) {
          if (Array.isArray(value) || typeof value === 'object') {
            submissionData.append(key, JSON.stringify(value));
          } else {
            submissionData.append(key, value.toString());
          }
        }
      }
    });

    // Add other documents data as JSON - ensure proper formatting
    if (formData.otherDocuments && formData.otherDocuments.length > 0) {
      const otherDocsData = formData.otherDocuments.map(doc => ({
        id: doc.id,
        name: doc.name || '',
        description: doc.description || null, // Convert empty to null
        fileName: doc.fileName || null,
        fileSize: doc.file?.size || null,
        fileType: doc.file?.type || null,
        uploaded: !!doc.file
      }));
      submissionData.append('otherDocuments', JSON.stringify(otherDocsData));
    }

    // Add main document files
    Object.keys(formData.documents).forEach(key => {
      if (formData.documents[key]) {
        submissionData.append(key, formData.documents[key]);
      }
    });

    // Add other document files
    formData.otherDocuments.forEach((doc) => {
      if (doc.file) {
        submissionData.append('otherDocuments', doc.file);
      }
    });

    console.log(`📤 Submitting ${formType} form:`, {
      isEdit: !!editingEntry,
      entryId: editingEntry?.id,
      familyGroup: formData.familyGroup,
      otherDocumentsCount: formData.otherDocuments.length
    });

    const result = await submitForm(
      formType,
      submissionData,
      editingEntry ? 'edit' : 'add',
      editingEntry ? editingEntry.id.toString() : null
    );

    if (result) {
      console.log(`✅ ${editingEntry ? 'Update' : 'Creation'} successful:`, result);
      setEditingEntry(null);
      initializeForm();
      fetchEntries();
      alert(editingEntry ? 'Entry updated successfully!' : 'Entry created successfully!');
    }
  } catch (error) {
    console.error('❌ Form submission error:', error);
    
    // Handle specific error for duplicate family group
    if (error instanceof Error && error.message.includes('already exists')) {
      alert(`Error: ${error.message}`);
    } else {
      alert(`Error: ${error instanceof Error ? error.message : 'Unknown error'}`);
    }
  }
};

  // In components/user/WorkPanelForm.tsx - Fix handleEdit function
// In front/src/components/user/WorkPanelForm.tsx - FIXED handleEdit function
// front/src/components/user/WorkPanelForm.tsx - ENHANCED FORM HANDLING
const handleEdit = async (entry: WorkPanelEntry) => {
  try {
    console.log(`✏️ Starting edit for ${formType} entry:`, entry.id);
    
    const fullEntry = await getWorkPanelEntry(formType!, entry.id);
    
    console.log(`📥 Full entry data loaded for editing:`, {
      entryId: entry.id,
      formType: formType,
      loadedData: fullEntry
    });

    setEditingEntry(fullEntry);

    // Parse JSON fields safely
    const parsedEntry: any = { ...fullEntry };

    // Parse JSON fields and ensure they are arrays
    const jsonFields = ['other_documents', 'shareholding_data', 'partner_data', 'partner_details'];
    jsonFields.forEach(field => {
      if (parsedEntry[field]) {
        try {
          parsedEntry[field] = typeof parsedEntry[field] === 'string'
            ? JSON.parse(parsedEntry[field])
            : parsedEntry[field];
        } catch (error) {
          console.error(`Error parsing ${field}:`, error);
          parsedEntry[field] = [];
        }
      } else {
        parsedEntry[field] = [];
      }
      
      // Ensure it's always an array
      if (!Array.isArray(parsedEntry[field])) {
        parsedEntry[field] = [];
      }
    });

    // Map database fields to form fields - ENHANCED MAPPING
    const formDataMapping: any = {
      // Family groups mapping
      group_name: 'groupName',
      description: 'description',

      // Proprietorship mapping
      client_name: 'name',
      pan_number: 'pan',
      mobile_number: 'mobile',
      entity_name: 'entityName',
      business_description: 'businessDescription',
      business_type: 'businessType',
      msme_udhyam: 'msme',
      iec_code: 'iec',
      business_address: 'businessAddress',
      din_number: 'din',
      shareholding_data: 'shareholdingData',
      partner_data: 'partnerData',

      // Individual mapping
      aadhaar_number: 'aadhaar',

      // Company mapping
      cin: 'cin',
      startup_reg_no: 'startupRegNo',
      incorporation_date: 'incorporationDate',
      company_email: 'companyEmail',
      number_of_directors: 'numberOfDirectors',
      number_of_shareholders: 'numberOfShareholders',
      authorized_signatory: 'authorizedSignatory',
      authorized_shares_count: 'authorizedSharesCount',
      authorized_shares_face_value: 'authorizedSharesFaceValue',
      paidup_shares_count: 'paidupSharesCount',
      paidup_shares_face_value: 'paidupSharesFaceValue',

      // Firm mapping
      date_of_incorporation: 'dateOfIncorporation',
      number_of_partners: 'numberOfPartners',

      // HUF mapping
      partner_details: 'partnerDetails',

      // Audit/ITR mapping
      firm_name: 'firmName',
      financial_year: 'financialYear',

      // Due dates mapping
      type: 'type',
      issue_date: 'issueDate',
      expiry_date: 'expiryDate',
      remaining_days: 'remainingDays',

      // Visiting cards mapping
      company_name: 'companyName',
      contact_person: 'contactPerson',

      // Operations mapping
      operation_type: 'operationType'
    };

    // Create form data by mapping database fields to form fields
    const formData: WorkPanelFormData = {
      documents: {},
      otherDocuments: parsedEntry.other_documents || []
    };

    // Map all fields from database to form data
    Object.keys(parsedEntry).forEach(key => {
      const formField = formDataMapping[key] || key;
      
      // Ensure array fields are properly handled
      if (['shareholdingData', 'partnerData', 'partnerDetails', 'other_documents'].includes(formField)) {
        formData[formField] = Array.isArray(parsedEntry[key]) ? parsedEntry[key] : [];
      } else {
        formData[formField] = parsedEntry[key];
      }
    });

    // Set family group - Handle both database field and form field
    formData.familyGroup = parsedEntry.family_group || parsedEntry.familyGroup;

    console.log('✅ Mapped form data for editing:', {
      originalEntry: parsedEntry,
      mappedFormData: formData,
      familyGroup: formData.familyGroup,
      isFamilyGroupsForm: formType === 'family_groups'
    });

    setFormData(formData);

    // Scroll to form
    window.scrollTo({ top: 0, behavior: 'smooth' });
    
    console.log(`✅ Edit mode activated for ${formType} entry ${entry.id}`);
  } catch (error) {
    console.error('❌ Error loading entry for edit:', error);
    alert('Error loading entry for editing. Please check console for details.');
  }
};

  const handleView = async (entry: WorkPanelEntry) => {
    try {
      const fullEntry = await getWorkPanelEntry(formType!, entry.id);
      setViewingEntry(fullEntry);
    } catch (error) {
      console.error('Error loading entry for view:', error);
    }
  };

  // Update the handleDelete function with better confirmation
  const handleDelete = async (id: number) => {
    if (!formType) return;

    const entryToDelete = entries.find(entry => entry.id === id);
    const entryName = entryToDelete?.name || entryToDelete?.client_name || entryToDelete?.company_name || `Entry #${id}`;

    // if (!confirm(`Are you sure you want to delete "${entryName}"? This action cannot be undone.`)) return;

    try {
      await deleteWorkPanelEntry(formType, id);
      fetchEntries();
      // alert(`"${entryName}" has been deleted successfully!`);
    } catch (error) {
      console.error('Error deleting entry:', error);
      alert(`Error deleting "${entryName}". Please try again.`);
    }
  };



  // Add this function to fetch client/entity names
const fetchClientEntities = async () => {
  try {
    const company = JSON.parse(localStorage.getItem('selectedCompany') || '{}');
    const token = localStorage.getItem('token');
    
    const response = await fetch('http://tasktracker.claud/api/work-panel/clients/all', {
      headers: {
        'Authorization': `Bearer ${token}`,
        'X-Company-Database': company.databaseName,
        'Content-Type': 'application/json'
      }
    });
    
    if (response.ok) {
      const result = await response.json();
      if (result.success) {
        // Store client entities for dropdown
        setClientEntities(result.data || []);
        console.log(`✅ Loaded ${result.data.length} client/entity names`);
      }
    }
  } catch (error) {
    console.error('Error fetching client entities:', error);
  }
};

// Call this in useEffect
useEffect(() => {
  initializeForm();
  loadFamilyGroups();
  fetchEntries();
  fetchClientEntities(); // Add this line
}, [formType]);

  const handleDownloadDocuments = async (entry: WorkPanelEntry) => {
    if (!formType) return;

    try {
      const company = JSON.parse(localStorage.getItem('selectedCompany') || '{}');
      const token = localStorage.getItem('token');

      const response = await fetch(`http://tasktracker.claud/api/work-panel/download/${formType}/${entry.id}`, {
        headers: {
          'Authorization': `Bearer ${token}`,
          'X-Company-Database': company.databaseName
        }
      });

      if (!response.ok) {
        throw new Error('Download failed');
      }

      const blob = await response.blob();
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `${formType}_${entry.id}_documents.zip`;
      document.body.appendChild(a);
      a.click();
      window.URL.revokeObjectURL(url);
      document.body.removeChild(a);
    } catch (error) {
      console.error('Error downloading documents:', error);
      alert('Error downloading documents');
    }
  };

  const cancelEdit = () => {
    setEditingEntry(null);
    initializeForm();
  };

  // Filter entries based on search and family group
  const filteredEntries = entries.filter(entry => {
    const matchesSearch = Object.values(entry).some(value =>
      value?.toString().toLowerCase().includes(searchTerm.toLowerCase())
    );

    const matchesFamilyGroup = !selectedFamilyGroup || entry.family_group === selectedFamilyGroup;

    return matchesSearch && matchesFamilyGroup;
  });

  // Render form fields based on form type
  const renderFormFields = () => {
    if (!formType) return null;

    const commonFields = (
      <>
        {/* Family Group Selection */}
        {formType !== 'family_groups' && (
          <div className="mb-6">
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Family Group
            </label>
            <select
              value={formData.familyGroup || ''}
              onChange={(e) => handleInputChange('familyGroup', e.target.value)}
              className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
            >
              <option value="">Select Family Group</option>
              {familyGroups.map(group => (
                <option key={group.id} value={group.group_name}>
                  {group.group_name}
                </option>
              ))}
            </select>
          </div>
        )}
      </>
    );

    switch (formType) {
      case 'proprietorship':
        return (
          <>
            {commonFields}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-6">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Client Name *</label>
                <input
                  type="text"
                  value={formData.name || ''}
                  onChange={(e) => handleInputChange('name', e.target.value)}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                  required
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">PAN Number *</label>
                <input
                  type="text"
                  value={formData.pan || ''}
                  onChange={(e) => handleInputChange('pan', e.target.value)}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                  required
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Mobile Number</label>
                <input
                  type="tel"
                  value={formData.mobile || ''}
                  onChange={(e) => handleInputChange('mobile', e.target.value)}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Email</label>
                <input
                  type="email"
                  value={formData.email || ''}
                  onChange={(e) => handleInputChange('email', e.target.value)}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>
            </div>

            <div className="mb-6">
              <label className="block text-sm font-medium text-gray-700 mb-2">Address</label>
              <textarea
                value={formData.address || ''}
                onChange={(e) => handleInputChange('address', e.target.value)}
                rows={3}
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>

            {/* Business Details */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-6">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Entity Name</label>
                <input
                  type="text"
                  value={formData.entityName || ''}
                  onChange={(e) => handleInputChange('entityName', e.target.value)}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Business Type</label>
                <input
                  type="text"
                  value={formData.businessType || ''}
                  onChange={(e) => handleInputChange('businessType', e.target.value)}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>
            </div>

            <div className="mb-6">
              <label className="block text-sm font-medium text-gray-700 mb-2">Business Description</label>
              <textarea
                value={formData.businessDescription || ''}
                onChange={(e) => handleInputChange('businessDescription', e.target.value)}
                rows={3}
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>

            <div className="mb-6">
              <label className="block text-sm font-medium text-gray-700 mb-2">Business Address</label>
              <textarea
                value={formData.businessAddress || ''}
                onChange={(e) => handleInputChange('businessAddress', e.target.value)}
                rows={3}
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>

            {/* Registration Numbers */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">GSTIN</label>
                <input
                  type="text"
                  value={formData.gstin || ''}
                  onChange={(e) => handleInputChange('gstin', e.target.value)}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">MSME</label>
                <input
                  type="text"
                  value={formData.msme || ''}
                  onChange={(e) => handleInputChange('msme', e.target.value)}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">IEC Code</label>
                <input
                  type="text"
                  value={formData.iec || ''}
                  onChange={(e) => handleInputChange('iec', e.target.value)}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">DIN Number</label>
                <input
                  type="text"
                  value={formData.din || ''}
                  onChange={(e) => handleInputChange('din', e.target.value)}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>
            </div>

            {/* Shareholding Data */}
            <div className="mb-6">
              <div className="flex justify-between items-center mb-4">
                <h3 className="text-lg font-medium text-gray-900">Shareholding Data</h3>
                <button
                  type="button"
                  onClick={() => addArrayField('shareholdingData', { name: '', pan: '', shares: '', faceValue: '' })}
                  className="flex items-center px-3 py-1 bg-green-600 text-white rounded-md hover:bg-green-700"
                >
                  <Plus className="h-4 w-4 mr-1" />
                  Add Shareholder
                </button>
              </div>

              {(formData.shareholdingData || []).map((shareholder: ShareholdingData, index: number) => (
                <div key={index} className="border rounded-md p-4 mb-4">
                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mb-4">
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">Name</label>
                      <input
                        type="text"
                        value={shareholder.name}
                        onChange={(e) => handleArrayFieldChange('shareholdingData', index, 'name', e.target.value)}
                        className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">PAN</label>
                      <input
                        type="text"
                        value={shareholder.pan}
                        onChange={(e) => handleArrayFieldChange('shareholdingData', index, 'pan', e.target.value)}
                        className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">Shares</label>
                      <input
                        type="text"
                        value={shareholder.shares}
                        onChange={(e) => handleArrayFieldChange('shareholdingData', index, 'shares', e.target.value)}
                        className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">Face Value</label>
                      <input
                        type="text"
                        value={shareholder.faceValue}
                        onChange={(e) => handleArrayFieldChange('shareholdingData', index, 'faceValue', e.target.value)}
                        className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                      />
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => removeArrayField('shareholdingData', index)}
                    className="flex items-center px-3 py-1 bg-red-600 text-white rounded-md hover:bg-red-700"
                  >
                    <Trash2 className="h-4 w-4 mr-1" />
                    Remove
                  </button>
                </div>
              ))}
            </div>

            {/* Document Uploads */}
            <div className="mb-6">
              <h3 className="text-lg font-medium text-gray-900 mb-4">Document Uploads</h3>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">PAN Document</label>
                  <input
                    type="file"
                    onChange={(e) => e.target.files && handleDocumentUpload('pan', e.target.files[0])}
                    className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                    accept=".pdf,.jpg,.jpeg,.png"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Aadhaar Document</label>
                  <input
                    type="file"
                    onChange={(e) => e.target.files && handleDocumentUpload('aadhaar', e.target.files[0])}
                    className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                    accept=".pdf,.jpg,.jpeg,.png"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">GSTIN Document</label>
                  <input
                    type="file"
                    onChange={(e) => e.target.files && handleDocumentUpload('gstin', e.target.files[0])}
                    className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                    accept=".pdf,.jpg,.jpeg,.png"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Client Photo</label>
                  <input
                    type="file"
                    onChange={(e) => e.target.files && handleDocumentUpload('clientPhoto', e.target.files[0])}
                    className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                    accept=".jpg,.jpeg,.png"
                  />
                </div>
              </div>
            </div>
          </>
        );

      case 'individual':
        return (
          <>
            {commonFields}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-6">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Name *</label>
                <input
                  type="text"
                  value={formData.name || ''}
                  onChange={(e) => handleInputChange('name', e.target.value)}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                  required
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">PAN Number *</label>
                <input
                  type="text"
                  value={formData.pan || ''}
                  onChange={(e) => handleInputChange('pan', e.target.value)}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                  required
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Mobile Number</label>
                <input
                  type="tel"
                  value={formData.mobile || ''}
                  onChange={(e) => handleInputChange('mobile', e.target.value)}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Email</label>
                <input
                  type="email"
                  value={formData.email || ''}
                  onChange={(e) => handleInputChange('email', e.target.value)}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Aadhaar Number</label>
                <input
                  type="text"
                  value={formData.aadhaar || ''}
                  onChange={(e) => handleInputChange('aadhaar', e.target.value)}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>
            </div>

            <div className="mb-6">
              <label className="block text-sm font-medium text-gray-700 mb-2">Address</label>
              <textarea
                value={formData.address || ''}
                onChange={(e) => handleInputChange('address', e.target.value)}
                rows={3}
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>

            {/* Document Uploads */}
            <div className="mb-6">
              <h3 className="text-lg font-medium text-gray-900 mb-4">Document Uploads</h3>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">PAN Document</label>
                  <input
                    type="file"
                    onChange={(e) => e.target.files && handleDocumentUpload('pan', e.target.files[0])}
                    className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                    accept=".pdf,.jpg,.jpeg,.png"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Aadhaar Document</label>
                  <input
                    type="file"
                    onChange={(e) => e.target.files && handleDocumentUpload('aadhaar', e.target.files[0])}
                    className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                    accept=".pdf,.jpg,.jpeg,.png"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Client Photo</label>
                  <input
                    type="file"
                    onChange={(e) => e.target.files && handleDocumentUpload('clientPhoto', e.target.files[0])}
                    className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                    accept=".jpg,.jpeg,.png"
                  />
                </div>
              </div>
            </div>
          </>
        );

      case 'family_groups':
        return (
          <>
            <div className="grid grid-cols-1 gap-4 mb-6">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Group Name *</label>
                <input
                  type="text"
                  value={formData.groupName || ''}
                  onChange={(e) => handleInputChange('groupName', e.target.value)}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                  required
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Description</label>
                <textarea
                  value={formData.description || ''}
                  onChange={(e) => handleInputChange('description', e.target.value)}
                  rows={3}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>
            </div>
          </>
        );

      case 'firm':
        return (
          <>
            {commonFields}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-6">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Firm Name *</label>
                <input
                  type="text"
                  value={formData.name || ''}
                  onChange={(e) => handleInputChange('name', e.target.value)}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                  required
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">PAN Number *</label>
                <input
                  type="text"
                  value={formData.pan || ''}
                  onChange={(e) => handleInputChange('pan', e.target.value)}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                  required
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Business Type</label>
                <input
                  type="text"
                  value={formData.businessType || ''}
                  onChange={(e) => handleInputChange('businessType', e.target.value)}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Date of Incorporation</label>
                <input
                  type="date"
                  value={formData.dateOfIncorporation || ''}
                  onChange={(e) => handleInputChange('dateOfIncorporation', e.target.value)}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>
            </div>

            <div className="mb-6">
              <label className="block text-sm font-medium text-gray-700 mb-2">Business Description</label>
              <textarea
                value={formData.businessDescription || ''}
                onChange={(e) => handleInputChange('businessDescription', e.target.value)}
                rows={3}
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>

            <div className="mb-6">
              <label className="block text-sm font-medium text-gray-700 mb-2">Business Address</label>
              <textarea
                value={formData.businessAddress || ''}
                onChange={(e) => handleInputChange('businessAddress', e.target.value)}
                rows={3}
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>

            {/* Registration Numbers */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 mb-6">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">GSTIN</label>
                <input
                  type="text"
                  value={formData.gstin || ''}
                  onChange={(e) => handleInputChange('gstin', e.target.value)}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">MSME</label>
                <input
                  type="text"
                  value={formData.msme || ''}
                  onChange={(e) => handleInputChange('msme', e.target.value)}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">IEC Code</label>
                <input
                  type="text"
                  value={formData.iec || ''}
                  onChange={(e) => handleInputChange('iec', e.target.value)}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>
            </div>

            {/* Partner Information */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-6">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Number of Partners</label>
                <input
                  type="number"
                  value={formData.numberOfPartners || ''}
                  onChange={(e) => handleInputChange('numberOfPartners', e.target.value)}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Authorized Signatory</label>
                <input
                  type="text"
                  value={formData.authorizedSignatory || ''}
                  onChange={(e) => handleInputChange('authorizedSignatory', e.target.value)}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>
            </div>
          </>
        );
      
      case 'company':
        return (
          <>
            {commonFields}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-6">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Company Name *</label>
                <input
                  type="text"
                  value={formData.name || ''}
                  onChange={(e) => handleInputChange('name', e.target.value)}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                  required
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">PAN Number *</label>
                <input
                  type="text"
                  value={formData.pan || ''}
                  onChange={(e) => handleInputChange('pan', e.target.value)}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                  required
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">CIN Number</label>
                <input
                  type="text"
                  value={formData.cin || ''}
                  onChange={(e) => handleInputChange('cin', e.target.value)}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Business Type</label>
                <input
                  type="text"
                  value={formData.businessType || ''}
                  onChange={(e) => handleInputChange('businessType', e.target.value)}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>
            </div>

            <div className="mb-6">
              <label className="block text-sm font-medium text-gray-700 mb-2">Business Description</label>
              <textarea
                value={formData.businessDescription || ''}
                onChange={(e) => handleInputChange('businessDescription', e.target.value)}
                rows={3}
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>

            <div className="mb-6">
              <label className="block text-sm font-medium text-gray-700 mb-2">Business Address</label>
              <textarea
                value={formData.businessAddress || ''}
                onChange={(e) => handleInputChange('businessAddress', e.target.value)}
                rows={3}
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>

            {/* Registration Numbers */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">GSTIN</label>
                <input
                  type="text"
                  value={formData.gstin || ''}
                  onChange={(e) => handleInputChange('gstin', e.target.value)}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">MSME</label>
                <input
                  type="text"
                  value={formData.msme || ''}
                  onChange={(e) => handleInputChange('msme', e.target.value)}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">IEC Code</label>
                <input
                  type="text"
                  value={formData.iec || ''}
                  onChange={(e) => handleInputChange('iec', e.target.value)}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Startup Reg No</label>
                <input
                  type="text"
                  value={formData.startupRegNo || ''}
                  onChange={(e) => handleInputChange('startupRegNo', e.target.value)}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>
            </div>

            {/* Company Details */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-6">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Incorporation Date</label>
                <input
                  type="date"
                  value={formData.incorporationDate || ''}
                  onChange={(e) => handleInputChange('incorporationDate', e.target.value)}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Website</label>
                <input
                  type="url"
                  value={formData.website || ''}
                  onChange={(e) => handleInputChange('website', e.target.value)}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Company Email</label>
                <input
                  type="email"
                  value={formData.companyEmail || ''}
                  onChange={(e) => handleInputChange('companyEmail', e.target.value)}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Authorized Signatory</label>
                <input
                  type="text"
                  value={formData.authorizedSignatory || ''}
                  onChange={(e) => handleInputChange('authorizedSignatory', e.target.value)}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>
            </div>

            {/* Directors and Shareholders */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-6">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Number of Directors</label>
                <input
                  type="number"
                  value={formData.numberOfDirectors || ''}
                  onChange={(e) => handleInputChange('numberOfDirectors', e.target.value)}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Number of Shareholders</label>
                <input
                  type="number"
                  value={formData.numberOfShareholders || ''}
                  onChange={(e) => handleInputChange('numberOfShareholders', e.target.value)}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>
            </div>

            {/* Share Capital */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Authorized Shares Count</label>
                <input
                  type="number"
                  value={formData.authorizedSharesCount || ''}
                  onChange={(e) => handleInputChange('authorizedSharesCount', e.target.value)}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Authorized Face Value</label>
                <input
                  type="number"
                  step="0.01"
                  value={formData.authorizedSharesFaceValue || ''}
                  onChange={(e) => handleInputChange('authorizedSharesFaceValue', e.target.value)}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Paidup Shares Count</label>
                <input
                  type="number"
                  value={formData.paidupSharesCount || ''}
                  onChange={(e) => handleInputChange('paidupSharesCount', e.target.value)}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Paidup Face Value</label>
                <input
                  type="number"
                  step="0.01"
                  value={formData.paidupSharesFaceValue || ''}
                  onChange={(e) => handleInputChange('paidupSharesFaceValue', e.target.value)}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>
            </div>

            {/* Shareholding Data */}
            <div className="mb-6">
              <div className="flex justify-between items-center mb-4">
                <h3 className="text-lg font-medium text-gray-900">Shareholding Data</h3>
                <button
                  type="button"
                  onClick={() => addArrayField('shareholdingData', { name: '', pan: '', shares: '', faceValue: '' })}
                  className="flex items-center px-3 py-1 bg-green-600 text-white rounded-md hover:bg-green-700"
                >
                  <Plus className="h-4 w-4 mr-1" />
                  Add Shareholder
                </button>
              </div>

              {(formData.shareholdingData || []).map((shareholder: ShareholdingData, index: number) => (
                <div key={index} className="border rounded-md p-4 mb-4">
                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mb-4">
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">Name</label>
                      <input
                        type="text"
                        value={shareholder.name}
                        onChange={(e) => handleArrayFieldChange('shareholdingData', index, 'name', e.target.value)}
                        className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">PAN</label>
                      <input
                        type="text"
                        value={shareholder.pan}
                        onChange={(e) => handleArrayFieldChange('shareholdingData', index, 'pan', e.target.value)}
                        className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">Shares</label>
                      <input
                        type="text"
                        value={shareholder.shares}
                        onChange={(e) => handleArrayFieldChange('shareholdingData', index, 'shares', e.target.value)}
                        className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">Face Value</label>
                      <input
                        type="text"
                        value={shareholder.faceValue}
                        onChange={(e) => handleArrayFieldChange('shareholdingData', index, 'faceValue', e.target.value)}
                        className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                      />
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => removeArrayField('shareholdingData', index)}
                    className="flex items-center px-3 py-1 bg-red-600 text-white rounded-md hover:bg-red-700"
                  >
                    <Trash2 className="h-4 w-4 mr-1" />
                    Remove
                  </button>
                </div>
              ))}
            </div>

            {/* Document Uploads */}
            <div className="mb-6">
              <h3 className="text-lg font-medium text-gray-900 mb-4">Document Uploads</h3>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">PAN Document</label>
                  <input
                    type="file"
                    onChange={(e) => e.target.files && handleDocumentUpload('pan', e.target.files[0])}
                    className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                    accept=".pdf,.jpg,.jpeg,.png"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">MOA Document</label>
                  <input
                    type="file"
                    onChange={(e) => e.target.files && handleDocumentUpload('moa', e.target.files[0])}
                    className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                    accept=".pdf,.jpg,.jpeg,.png"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">GSTIN Document</label>
                  <input
                    type="file"
                    onChange={(e) => e.target.files && handleDocumentUpload('gstin', e.target.files[0])}
                    className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                    accept=".pdf,.jpg,.jpeg,.png"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Authorization Letter</label>
                  <input
                    type="file"
                    onChange={(e) => e.target.files && handleDocumentUpload('authLetter', e.target.files[0])}
                    className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                    accept=".pdf,.jpg,.jpeg,.png"
                  />
                </div>
              </div>
            </div>
          </>
        );

      case 'huf':
        return (
          <>
            {commonFields}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-6">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">HUF Name *</label>
                <input
                  type="text"
                  value={formData.name || ''}
                  onChange={(e) => handleInputChange('name', e.target.value)}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                  required
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">PAN Number *</label>
                <input
                  type="text"
                  value={formData.pan || ''}
                  onChange={(e) => handleInputChange('pan', e.target.value)}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                  required
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Mobile Number</label>
                <input
                  type="tel"
                  value={formData.mobile || ''}
                  onChange={(e) => handleInputChange('mobile', e.target.value)}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Email</label>
                <input
                  type="email"
                  value={formData.email || ''}
                  onChange={(e) => handleInputChange('email', e.target.value)}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Aadhaar Number</label>
                <input
                  type="text"
                  value={formData.aadhaar || ''}
                  onChange={(e) => handleInputChange('aadhaar', e.target.value)}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Entity Name</label>
                <input
                  type="text"
                  value={formData.entityName || ''}
                  onChange={(e) => handleInputChange('entityName', e.target.value)}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>
            </div>

            <div className="mb-6">
              <label className="block text-sm font-medium text-gray-700 mb-2">Address</label>
              <textarea
                value={formData.address || ''}
                onChange={(e) => handleInputChange('address', e.target.value)}
                rows={3}
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>

            <div className="mb-6">
              <label className="block text-sm font-medium text-gray-700 mb-2">Business Description</label>
              <textarea
                value={formData.businessDescription || ''}
                onChange={(e) => handleInputChange('businessDescription', e.target.value)}
                rows={3}
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>

            <div className="mb-6">
              <label className="block text-sm font-medium text-gray-700 mb-2">Business Address</label>
              <textarea
                value={formData.businessAddress || ''}
                onChange={(e) => handleInputChange('businessAddress', e.target.value)}
                rows={3}
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>

            {/* Registration Numbers */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 mb-6">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Business Type</label>
                <input
                  type="text"
                  value={formData.businessType || ''}
                  onChange={(e) => handleInputChange('businessType', e.target.value)}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">GSTIN</label>
                <input
                  type="text"
                  value={formData.gstin || ''}
                  onChange={(e) => handleInputChange('gstin', e.target.value)}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">MSME</label>
                <input
                  type="text"
                  value={formData.msme || ''}
                  onChange={(e) => handleInputChange('msme', e.target.value)}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>
            </div>

            {/* Partner Details */}
            <div className="mb-6">
              <div className="flex justify-between items-center mb-4">
                <h3 className="text-lg font-medium text-gray-900">Family Member Details</h3>
                <button
                  type="button"
                  onClick={() => addArrayField('partnerDetails', { name: '', pan: '', relation: '', share: '' })}
                  className="flex items-center px-3 py-1 bg-green-600 text-white rounded-md hover:bg-green-700"
                >
                  <Plus className="h-4 w-4 mr-1" />
                  Add Member
                </button>
              </div>

              {(formData.partnerDetails || []).map((partner: PartnerDetails, index: number) => (
                <div key={index} className="border rounded-md p-4 mb-4">
                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mb-4">
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">Name</label>
                      <input
                        type="text"
                        value={partner.name}
                        onChange={(e) => handleArrayFieldChange('partnerDetails', index, 'name', e.target.value)}
                        className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">PAN</label>
                      <input
                        type="text"
                        value={partner.pan}
                        onChange={(e) => handleArrayFieldChange('partnerDetails', index, 'pan', e.target.value)}
                        className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">Relation</label>
                      <input
                        type="text"
                        value={partner.relation}
                        onChange={(e) => handleArrayFieldChange('partnerDetails', index, 'relation', e.target.value)}
                        className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">Share (%)</label>
                      <input
                        type="text"
                        value={partner.share}
                        onChange={(e) => handleArrayFieldChange('partnerDetails', index, 'share', e.target.value)}
                        className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                      />
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => removeArrayField('partnerDetails', index)}
                    className="flex items-center px-3 py-1 bg-red-600 text-white rounded-md hover:bg-red-700"
                  >
                    <Trash2 className="h-4 w-4 mr-1" />
                    Remove
                  </button>
                </div>
              ))}
            </div>

            {/* Document Uploads */}
            <div className="mb-6">
              <h3 className="text-lg font-medium text-gray-900 mb-4">Document Uploads</h3>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">HUF Deed</label>
                  <input
                    type="file"
                    onChange={(e) => e.target.files && handleDocumentUpload('hufDeed', e.target.files[0])}
                    className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                    accept=".pdf,.jpg,.jpeg,.png"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">PAN Document</label>
                  <input
                    type="file"
                    onChange={(e) => e.target.files && handleDocumentUpload('pan', e.target.files[0])}
                    className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                    accept=".pdf,.jpg,.jpeg,.png"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Rent Agreement</label>
                  <input
                    type="file"
                    onChange={(e) => e.target.files && handleDocumentUpload('rentAgreement', e.target.files[0])}
                    className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                    accept=".pdf,.jpg,.jpeg,.png"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Electricity Bill</label>
                  <input
                    type="file"
                    onChange={(e) => e.target.files && handleDocumentUpload('electricityBill', e.target.files[0])}
                    className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                    accept=".pdf,.jpg,.jpeg,.png"
                  />
                </div>
              </div>
            </div>
          </>
        );

      case 'audit':
        return (
          <>
            {commonFields}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-6">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">PAN Number *</label>
                <input
                  type="text"
                  value={formData.pan || ''}
                  onChange={(e) => handleInputChange('pan', e.target.value)}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                  required
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Name *</label>
                <input
                  type="text"
                  value={formData.name || ''}
                  onChange={(e) => handleInputChange('name', e.target.value)}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                  required
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Firm Name</label>
                <input
                  type="text"
                  value={formData.firmName || ''}
                  onChange={(e) => handleInputChange('firmName', e.target.value)}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Financial Year *</label>
                <input
                  type="text"
                  value={formData.financialYear || ''}
                  onChange={(e) => handleInputChange('financialYear', e.target.value)}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                  placeholder="2023-24"
                  
                />
              </div>
            </div>

            {/* Document Uploads */}
            <div className="mb-6">
              <h3 className="text-lg font-medium text-gray-900 mb-4">Audit Documents</h3>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Tax Audit Report</label>
                  <input
                    type="file"
                    onChange={(e) => e.target.files && handleDocumentUpload('taxAuditReport', e.target.files[0])}
                    className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                    accept=".pdf,.jpg,.jpeg,.png"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Balance Sheet</label>
                  <input
                    type="file"
                    onChange={(e) => e.target.files && handleDocumentUpload('balanceSheet', e.target.files[0])}
                    className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                    accept=".pdf,.jpg,.jpeg,.png"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">ITR-V</label>
                  <input
                    type="file"
                    onChange={(e) => e.target.files && handleDocumentUpload('itrV', e.target.files[0])}
                    className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                    accept=".pdf,.jpg,.jpeg,.png"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Computation Chart</label>
                  <input
                    type="file"
                    onChange={(e) => e.target.files && handleDocumentUpload('computationChart', e.target.files[0])}
                    className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                    accept=".pdf,.jpg,.jpeg,.png"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Form 26AS</label>
                  <input
                    type="file"
                    onChange={(e) => e.target.files && handleDocumentUpload('form26as', e.target.files[0])}
                    className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                    accept=".pdf,.jpg,.jpeg,.png"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Engagement Letter</label>
                  <input
                    type="file"
                    onChange={(e) => e.target.files && handleDocumentUpload('engagementLetter', e.target.files[0])}
                    className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                    accept=".pdf,.jpg,.jpeg,.png"
                  />
                </div>
              </div>
            </div>
          </>
        );

      case 'itr':
        return (
          <>
            {commonFields}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-6">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">PAN Number *</label>
                <input
                  type="text"
                  value={formData.pan || ''}
                  onChange={(e) => handleInputChange('pan', e.target.value)}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                  required
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Name *</label>
                <input
                  type="text"
                  value={formData.name || ''}
                  onChange={(e) => handleInputChange('name', e.target.value)}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                  required
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Financial Year *</label>
                <input
                  type="text"
                  value={formData.financialYear || ''}
                  onChange={(e) => handleInputChange('financialYear', e.target.value)}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                  placeholder="2023-24"
                 
                />
              </div>
            </div>

            {/* Document Uploads */}
            <div className="mb-6">
              <h3 className="text-lg font-medium text-gray-900 mb-4">ITR Documents</h3>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">ITR Form</label>
                  <input
                    type="file"
                    onChange={(e) => e.target.files && handleDocumentUpload('itrForm', e.target.files[0])}
                    className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                    accept=".pdf,.jpg,.jpeg,.png"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Form 26AS</label>
                  <input
                    type="file"
                    onChange={(e) => e.target.files && handleDocumentUpload('form26as', e.target.files[0])}
                    className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                    accept=".pdf,.jpg,.jpeg,.png"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">ITR-V</label>
                  <input
                    type="file"
                    onChange={(e) => e.target.files && handleDocumentUpload('itrV', e.target.files[0])}
                    className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                    accept=".pdf,.jpg,.jpeg,.png"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Computation Chart</label>
                  <input
                    type="file"
                    onChange={(e) => e.target.files && handleDocumentUpload('computationChart', e.target.files[0])}
                    className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                    accept=".pdf,.jpg,.jpeg,.png"
                  />
                </div>
              </div>
            </div>
          </>
        );

      case 'due_dates':
        return (
          <>
            {commonFields}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-6">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Name *</label>
                <input
                  type="text"
                  value={formData.name || ''}
                  onChange={(e) => handleInputChange('name', e.target.value)}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                  required
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Type *</label>
                <select
                  value={formData.type || ''}
                  onChange={(e) => handleInputChange('type', e.target.value)}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                  required
                >
                  <option value="">Select Type</option>
                  <option value="tax">Tax Filing</option>
                  <option value="audit">Audit</option>
                  <option value="gst">GST</option>
                  <option value="compliance">Compliance</option>
                  <option value="other">Other</option>
                </select>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">PAN Number</label>
                <input
                  type="text"
                  value={formData.pan || ''}
                  onChange={(e) => handleInputChange('pan', e.target.value)}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Issue Date</label>
                <input
                  type="date"
                  value={formData.issueDate || ''}
                  onChange={(e) => handleInputChange('issueDate', e.target.value)}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Expiry Date *</label>
                <input
                  type="date"
                  value={formData.expiryDate || ''}
                  onChange={(e) => handleInputChange('expiryDate', e.target.value)}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                  required
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Remaining Days</label>
                <input
                  type="number"
                  value={formData.remainingDays || ''}
                  onChange={(e) => handleInputChange('remainingDays', e.target.value)}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                  readOnly
                />
              </div>
            </div>

            <div className="mb-6">
              <label className="block text-sm font-medium text-gray-700 mb-2">Description</label>
              <textarea
                value={formData.description || ''}
                onChange={(e) => handleInputChange('description', e.target.value)}
                rows={3}
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>
          </>
        );

      case 'visiting_cards':
        return (
          <>
            {commonFields}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-6">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Company Name *</label>
                <input
                  type="text"
                  value={formData.companyName || ''}
                  onChange={(e) => handleInputChange('companyName', e.target.value)}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                  required
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Contact Person</label>
                <input
                  type="text"
                  value={formData.contactPerson || ''}
                  onChange={(e) => handleInputChange('contactPerson', e.target.value)}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Mobile Number</label>
                <input
                  type="tel"
                  value={formData.mobile || ''}
                  onChange={(e) => handleInputChange('mobile', e.target.value)}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Email</label>
                <input
                  type="email"
                  value={formData.email || ''}
                  onChange={(e) => handleInputChange('email', e.target.value)}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">City</label>
                <input
                  type="text"
                  value={formData.city || ''}
                  onChange={(e) => handleInputChange('city', e.target.value)}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">State</label>
                <input
                  type="text"
                  value={formData.state || ''}
                  onChange={(e) => handleInputChange('state', e.target.value)}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Pincode</label>
                <input
                  type="text"
                  value={formData.pincode || ''}
                  onChange={(e) => handleInputChange('pincode', e.target.value)}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Website</label>
                <input
                  type="url"
                  value={formData.website || ''}
                  onChange={(e) => handleInputChange('website', e.target.value)}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>
            </div>

            <div className="mb-6">
              <label className="block text-sm font-medium text-gray-700 mb-2">Business Description</label>
              <textarea
                value={formData.businessDescription || ''}
                onChange={(e) => handleInputChange('businessDescription', e.target.value)}
                rows={3}
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>

            <div className="mb-6">
              <label className="block text-sm font-medium text-gray-700 mb-2">Address</label>
              <textarea
                value={formData.address || ''}
                onChange={(e) => handleInputChange('address', e.target.value)}
                rows={3}
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>

            {/* Document Uploads */}
            <div className="mb-6">
              <h3 className="text-lg font-medium text-gray-900 mb-4">Visiting Card</h3>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Visiting Card Image</label>
                <input
                  type="file"
                  onChange={(e) => e.target.files && handleDocumentUpload('visitingCard', e.target.files[0])}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                  accept=".jpg,.jpeg,.png,.pdf"
                />
              </div>
            </div>
          </>
        );

      case 'operations':
        return (
          <>
            {commonFields}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-6">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Operation Type *</label>
                <select
                  value={formData.operationType || ''}
                  onChange={(e) => handleInputChange('operationType', e.target.value)}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                  required
                >
                  <option value="">Select Operation Type</option>
                  <option value="data_entry">Data Entry</option>
                  <option value="document_processing">Document Processing</option>
                  <option value="client_communication">Client Communication</option>
                  <option value="compliance_check">Compliance Check</option>
                  <option value="report_generation">Report Generation</option>
                  <option value="other">Other</option>
                </select>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Status</label>
                <select
                  value={formData.status || 'pending'}
                  onChange={(e) => handleInputChange('status', e.target.value)}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                >
                  <option value="pending">Pending</option>
                  <option value="in_progress">In Progress</option>
                  <option value="completed">Completed</option>
                  <option value="on_hold">On Hold</option>
                </select>
              </div>
            </div>

            <div className="mb-6">
              <label className="block text-sm font-medium text-gray-700 mb-2">Description *</label>
              <textarea
                value={formData.description || ''}
                onChange={(e) => handleInputChange('description', e.target.value)}
                rows={4}
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                required
              />
            </div>

            {/* Operation Details */}
            <div className="mb-6">
              <h3 className="text-lg font-medium text-gray-900 mb-4">Operation Details</h3>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Start Date</label>
                  <input
                    type="datetime-local"
                    value={formData.startDate || ''}
                    onChange={(e) => handleInputChange('startDate', e.target.value)}
                    className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">End Date</label>
                  <input
                    type="datetime-local"
                    value={formData.endDate || ''}
                    onChange={(e) => handleInputChange('endDate', e.target.value)}
                    className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Priority</label>
                  <select
                    value={formData.priority || 'medium'}
                    onChange={(e) => handleInputChange('priority', e.target.value)}
                    className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                  >
                    <option value="low">Low</option>
                    <option value="medium">Medium</option>
                    <option value="high">High</option>
                    <option value="urgent">Urgent</option>
                  </select>
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Assigned To</label>
                  <input
                    type="text"
                    value={formData.assignedTo || ''}
                    onChange={(e) => handleInputChange('assignedTo', e.target.value)}
                    className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                  />
                </div>
              </div>
            </div>
          </>
        );



      default:
        return (
          <div className="text-center py-8">
            <p className="text-gray-500">Form type "{formType}" is not yet implemented.</p>
          </div>
        );
    }
  };

  // Render entry list

  // Enhanced hasDocuments function
  const hasDocuments = (entry: WorkPanelEntry): boolean => {
    if (!entry) return false;

    // Check all possible document fields across different form types
    const documentFields = [
      // Common document fields
      'pan_document_url', 'aadhaar_document_url', 'gstin_document_url',
      'msme_document_url', 'iec_document_url', 'client_photo_url',

      // Proprietorship/Firm/Company documents
      'sales_bills_url', 'purchase_bills_url', 'rent_agreement_url',
      'electricity_bill_url', 'partnership_pan_url', 'partnership_deed_url',
      'authorized_letter_url', 'moa_url', 'auth_letter_url', 'huf_deed_url',

      // Audit documents
      'tax_audit_report_url', 'balance_sheet_url', 'itr_v_url',
      'computation_chart_url', 'form_26as_url', 'engagement_letter_url',
      'appointment_letter_url',

      // ITR documents
      'itr_form_url',

      // Visiting cards
      'visiting_card_url'
    ];

    return documentFields.some(field => entry[field] && entry[field] !== null && entry[field] !== '');
  };
  // In WorkPanelForm.tsx - Update the renderEntryList function
  // In WorkPanelForm.tsx - Update the renderEntryList function for full access
  // In WorkPanelForm.tsx - Add debugging to the renderEntryList function
  // In WorkPanelForm.tsx - Fix the duplicate property names in console.log
  const renderEntryList = () => {
    if (loading) {
      return (
        <div className="text-center py-8">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto"></div>
          <p className="mt-4 text-gray-600">Loading entries...</p>
        </div>
      );
    }

    console.log('🔍 DEBUG - Entries data:', {
      totalEntriesCount: entries.length,
      filteredEntriesCount: filteredEntries.length,
      entriesData: entries,
      filteredEntriesData: filteredEntries,
      currentUserData: currentUser,
      isAdminView: isAdminView,
      formType: formType
    });

    if (filteredEntries.length === 0) {
      return (
        <div className="text-center py-8">
          <Users className="mx-auto h-12 w-12 text-gray-400" />
          <h3 className="mt-2 text-sm font-medium text-gray-900">No entries found</h3>
          <p className="mt-1 text-sm text-gray-500">
            {entries.length === 0
              ? `No ${formType} entries found. Create your first entry.`
              : 'No entries match your search criteria.'
            }
          </p>
          {entries.length > 0 && (
            <button
              onClick={() => {
                setSearchTerm('');
                setSelectedFamilyGroup('');
              }}
              className="mt-4 px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 text-sm"
            >
              Clear Filters
            </button>
          )}
        </div>
      );
    }

    return (
      <div className="bg-white shadow overflow-hidden sm:rounded-md">
        <ul className="divide-y divide-gray-200">
          {filteredEntries.map((entry, index) => {
            console.log(`🔍 DEBUG - Rendering entry ${index}:`, {
              entryId: entry.id,
              entryName: entry.name || entry.client_name || entry.company_name || entry.group_name,
              entryData: entry
            });
            return (
              <li key={entry.id}>
                <div className="px-4 py-4 flex items-center justify-between hover:bg-gray-50">
                  <div className="flex-1">
                    <div className="flex items-center justify-between">
                      <p className="text-sm font-medium text-blue-600 truncate">
                        {entry.name || entry.client_name || entry.company_name || entry.group_name || `Entry #${entry.id}`}
                      </p>
                      <div className="flex items-center space-x-2">
                        {entry.family_group && (
                          <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-green-100 text-green-800">
                            {entry.family_group}
                          </span>
                        )}
                        {entry.created_by_name && (
                          <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-purple-100 text-purple-800">
                            By: {entry.created_by_name}
                          </span>
                        )}
                      </div>
                    </div>

                    <div className="mt-2 flex justify-between items-center">
                      <div className="flex items-center text-[14px] leading-[20px] text-gray-500">

                        <span> Created: {new Date(entry.created_at).toLocaleDateString()}</span>
                        
                      </div>

                      {/* ACTION BUTTONS */}
                      <div className="flex space-x-2">
                        {/* View Button */}
                        <button
                          onClick={() => handleView(entry)}
                          className="flex items-center px-3 py-2 bg-blue-50 text-blue-700 rounded-md hover:bg-blue-100 transition-colors border border-blue-200"
                          title="View Details"
                        >
                          <Eye className="h-4 w-4 mr-1" />
                          View
                        </button>

                        {/* Edit Button */}
                        <button
                          onClick={() => handleEdit(entry)}
                          className="flex items-center px-3 py-2 bg-green-50 text-green-700 rounded-md hover:bg-green-100 transition-colors border border-green-200"
                          title="Edit Entry"
                        >
                          <Edit3 className="h-4 w-4 mr-1" />
                          Edit
                        </button>

                        {/* Download Button */}
                        <button
                          onClick={() => handleDownloadDocuments(entry)}
                          className={`flex items-center px-3 py-2 rounded-md transition-colors border ${hasDocuments(entry)
                            ? 'bg-purple-50 text-purple-700 hover:bg-purple-100 border-purple-200'
                            : 'bg-gray-100 text-gray-400 border-gray-200 cursor-not-allowed'
                            }`}
                          title={hasDocuments(entry) ? "Download Documents" : "No documents available"}
                          disabled={!hasDocuments(entry)}
                        >
                          <Download className="h-4 w-4 mr-1" />
                          Download
                        </button>

                        {/* Delete Button */}
                        <button
                          onClick={() => handleDelete(entry.id)}
                          className="flex items-center px-3 py-2 bg-red-50 text-red-700 rounded-md hover:bg-red-100 transition-colors border border-red-200"
                          title="Delete Entry"
                        >
                          <Trash2 className="h-4 w-4 mr-1" />
                          Delete
                        </button>
                      </div>
                    </div>

                    {/* Additional Entry Info */}
                    <div className="mt-2 flex items-center space-x-2">
                      {entry.status && (
                        <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${entry.status === 'active' ? 'bg-green-100 text-green-800' :
                          entry.status === 'pending' ? 'bg-yellow-100 text-yellow-800' :
                            entry.status === 'completed' ? 'bg-blue-100 text-blue-800' :
                              'bg-gray-100 text-gray-800'
                          }`}>
                          {entry.status}
                        </span>
                      )}

                      {hasDocuments(entry) && (
                        <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-indigo-100 text-indigo-800">
                          <FileText className="h-3 w-3 mr-1" />
                          Has Documents
                        </span>
                      )}

                      {/* Entry Type Badge */}
                      <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-gray-100 text-gray-800">
                        {formType}
                      </span>
                    </div>
                  </div>
                </div>
              </li>
            );
          })}
        </ul>
      </div>
    );
  };
  // Render view modal
  // Enhanced renderViewModal function
  // In components/user/WorkPanelForm.tsx - Update the renderViewModal function
const renderViewModal = () => {
  if (!viewingEntry) return null;

  const formatValue = (value: any): string => {
    if (value === null || value === undefined || value === '') return 'Not set';
    if (typeof value === 'object') return JSON.stringify(value, null, 2);
    return value.toString();
  };

  // FIXED: Properly handle other_documents display
  const otherDocuments = viewingEntry.other_documents || [];

  return (
    <div className="fixed inset-0 bg-gray-600 bg-opacity-50 overflow-y-auto h-full w-full z-50">
      <div className="relative top-20 mx-auto p-5 border w-11/12 md:w-3/4 lg:w-2/3 shadow-lg rounded-md bg-white">
        <div className="mt-3">
          <div className="flex justify-between items-center mb-4">
            <div>
              <h3 className="text-lg font-medium text-gray-900">
                {viewingEntry.name || viewingEntry.client_name || viewingEntry.company_name || `Entry #${viewingEntry.id}`}
              </h3>
              <p className="text-sm text-gray-600">
                ID: {viewingEntry.id} • Created: {new Date(viewingEntry.created_at).toLocaleString()}
                {viewingEntry.created_by_name && ` • By: ${viewingEntry.created_by_name}`}
              </p>
            </div>
            <div className="flex space-x-2">
              <button
                onClick={() => handleEdit(viewingEntry)}
                className="flex items-center px-3 py-1 bg-green-600 text-white rounded-md hover:bg-green-700 text-sm"
              >
                <Edit3 className="h-4 w-4 mr-1" />
                Edit
              </button>
              <button
                onClick={() => setViewingEntry(null)}
                className="px-3 py-1 bg-gray-300 text-gray-700 rounded-md hover:bg-gray-400 text-sm"
              >
                Close
              </button>
            </div>
          </div>

          <div className="mt-2 max-h-96 overflow-y-auto border rounded-md p-4">
            {/* Other Documents Section */}
            {otherDocuments.length > 0 && (
              <div className="mb-6">
                <h4 className="text-md font-medium text-gray-900 mb-3">Other Documents</h4>
                <div className="space-y-2">
                  {otherDocuments.map((doc: any, index: number) => (
                    <div key={doc.id || index} className="border rounded-md p-3 bg-gray-50">
                      <div className="flex justify-between items-start">
                        <div>
                          <p className="font-medium text-gray-800">{doc.name || `Document ${index + 1}`}</p>
                          {doc.description && (
                            <p className="text-sm text-gray-600 mt-1">{doc.description}</p>
                          )}
                          {doc.fileUrl && (
                            <p className="text-sm text-blue-600 mt-1">
                              File: {doc.fileName || 'Download'}
                            </p>
                          )}
                        </div>
                        {doc.fileUrl && (
                          <span className="inline-flex items-center px-2 py-1 rounded-full text-xs font-medium bg-green-100 text-green-800">
                            Available
                          </span>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Other Fields */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {Object.entries(viewingEntry)
                .filter(([key]) => !['id', 'created_at', 'updated_at', 'other_documents'].includes(key))
                .map(([key, value]) => (
                  <div key={key} className="border-b pb-2">
                    <div className="flex justify-between">
                      <span className="text-sm font-medium text-gray-700 capitalize">
                        {key.replace(/_/g, ' ')}:
                      </span>
                      <span className="text-sm text-gray-900 text-right">
                        {formatValue(value)}
                      </span>
                    </div>
                  </div>
                ))
              }
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

  if (!formType) {
    return (
      <div className="p-6">
        <div className="text-center py-8">
          <h1 className="text-2xl font-bold text-gray-900 mb-4">Form Type Not Specified</h1>
          <p className="text-gray-600 mb-6">
            Please select a valid form type from the work panel menu.
          </p>
          <button
            onClick={() => navigate(-1)}
            className="px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700"
          >
            Go Back
          </button>
        </div>
      </div>
    );
  }


  const formTitle = formType.charAt(0).toUpperCase() + formType.slice(1).replace(/_/g, ' ');

  return (
    <div className="p-6">
      {/* Admin Mode Banner */}

      {/* Header */}
      <div className="mb-6">
        <div className="flex items-center justify-between">
          <div>
            <button
              onClick={() => navigate(-1)}
              className="flex items-center text-blue-600 hover:text-blue-800 mb-2"
            >
              <ArrowLeft className="h-4 w-4 mr-1" />
              Back
            </button>
            <h1 className="text-2xl font-bold text-gray-900">
              {formTitle} {editingEntry ? ' - Edit' : ' - New Entry'}
            </h1>
            <p className="text-gray-600 mt-2">
              {editingEntry
                ? `Editing ${formTitle} entry`
                : `Create a new ${formTitle} entry`
              }
            </p>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        {/* Form Section */}
        <div>
          <form onSubmit={handleSubmit} className="bg-white shadow-sm rounded-lg p-6 border">
            {renderFormFields()}

            {/* Other Documents Section */}
            {formType !== 'family_groups' && (
              <div className="mb-6">
                <div className="flex justify-between items-center mb-4">
                  <h3 className="text-lg font-medium text-gray-900">Other Documents</h3>
                  <button
                    type="button"
                    onClick={handleOtherDocumentAdd}
                    className="flex items-center px-3 py-1 bg-blue-600 text-white rounded-md hover:bg-blue-700"
                  >
                    <Plus className="h-4 w-4 mr-1" />
                    Add Document
                  </button>
                </div>

                {formData.otherDocuments.map((doc, index) => (
                  <div key={doc.id} className="border rounded-md p-4 mb-4">
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-2">Document Name</label>
                        <input
                          type="text"
                          value={doc.name}
                          onChange={(e) => handleOtherDocumentChange(index, 'name', e.target.value)}
                          className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                          placeholder="e.g., Bank Statement, License, etc."
                        />
                      </div>
                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-2">Document File</label>
                        <input
                          type="file"
                          onChange={(e) => e.target.files && handleOtherDocumentFileChange(index, e.target.files[0])}
                          className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                          accept=".pdf,.jpg,.jpeg,.png,.doc,.docx"
                        />
                      </div>
                    </div>
                    <div className="mb-4">
                      <label className="block text-sm font-medium text-gray-700 mb-2">Description</label>
                      <textarea
                        value={doc.description}
                        onChange={(e) => handleOtherDocumentChange(index, 'description', e.target.value)}
                        rows={2}
                        className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                        placeholder="Document description..."
                      />
                    </div>
                    <button
                      type="button"
                      onClick={() => removeOtherDocument(index)}
                      className="flex items-center px-3 py-1 bg-red-600 text-white rounded-md hover:bg-red-700"
                    >
                      <Trash2 className="h-4 w-4 mr-1" />
                      Remove
                    </button>
                  </div>
                ))}
              </div>
            )}

            {/* Form Actions */}
            <div className="flex justify-end space-x-3 pt-6 border-t">
              {editingEntry && (
                <button
                  type="button"
                  onClick={cancelEdit}
                  className="px-4 py-2 border border-gray-300 rounded-md text-gray-700 hover:bg-gray-50"
                >
                  Cancel
                </button>
              )}
              <button
                type="submit"
                disabled={isSubmitting}
                className="flex items-center px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed"
              >
                <Save className="h-4 w-4 mr-2" />
                {isSubmitting ? 'Saving...' : editingEntry ? 'Update Entry' : 'Create Entry'}
              </button>
            </div>

            {error && (
              <div className="mt-4 p-3 bg-red-50 border border-red-200 rounded-md">
                <p className="text-red-700 text-sm">{error}</p>
              </div>
            )}
          </form>
        </div>

        {/* Entries List Section */}
        <div>



          <div className="bg-white shadow-sm rounded-lg p-6 border">
            <div className="flex justify-between items-center mb-6">
              <div>
                <h2 className="text-lg font-medium text-gray-900">
                  {isAdminView ? 'All Organization Entries' : 'All Entries'}
                  <span className="ml-2 bg-blue-100 text-blue-800 px-2 py-1 rounded-full text-sm">
                    {filteredEntries.length} entries
                  </span>
                </h2>

              </div>

              <div className="flex items-center space-x-3">
                {/* Debug Button */}
                {/*             
                <button
                  onClick={() => {
                    console.log('🐛 DEBUG INFO:', {
                      entriesData: entries,
                      filteredEntriesData: filteredEntries,
                      formType: formType,
                      currentUserData: currentUser,
                      searchTerm: searchTerm,
                      selectedFamilyGroup: selectedFamilyGroup
                    });
                    alert('Check console for debug informa  tion');
                  }}
                  className="flex items-center px-3 py-2 bg-yellow-500 text-white rounded-md hover:bg-yellow-600 text-sm"
                  title="Debug Information"
                >
                  <FileText className="h-4 w-4 mr-1" />
                  Debug
                </button>
 */}



                {/* <button
                  onClick={() => {
                    window.scrollTo({ top: 0, behavior: 'smooth' });
                  }}
                  className="flex items-center px-3 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 text-sm"
                >
                  <Plus className="h-4 w-4 mr-1" />
                  New Entry
                </button> */}
              </div>
            </div>

            {/* Full Access Info */}
            {/* <div className="mb-4 p-3 bg-green-50 border border-green-200 rounded-md">
              <div className="flex items-center">
                <Info className="h-4 w-4 text-green-600 mr-2" />
                <span className="text-sm text-green-700">
                  <strong>Full Access:</strong> You can view, edit, download, and delete all entries in the system.
                </span>
              </div>
            </div> */}




            {/* Search and Filter */}
            <div className="mb-4 space-y-3">
              <div className="relative">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 h-4 w-4" />
                <input
                  type="text"
                  placeholder="Search entries by name, PAN, description..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="w-full pl-10 pr-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>

              {formType !== 'family_groups' && (
                <div className="flex items-center space-x-2">
                  <Filter className="h-4 w-4 text-gray-400" />
                  <select
                    value={selectedFamilyGroup}
                    onChange={(e) => setSelectedFamilyGroup(e.target.value)}
                    className="flex-1 px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                  >
                    <option value="">All Family Groups</option>
                    {familyGroups.map(group => (
                      <option key={group.id} value={group.group_name}>
                        {group.group_name}
                      </option>
                    ))}
                  </select>

                  {/* Additional Filters */}
                  <select
                    value={formData.status || ''}
                    onChange={(e) => handleInputChange('status', e.target.value)}
                    className="flex-1 px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                  >
                    <option value="">All Status</option>
                    <option value="active">Active</option>
                    <option value="pending">Pending</option>
                    <option value="completed">Completed</option>
                    <option value="inactive">Inactive</option>
                  </select>
                </div>
              )}
            </div>

            {renderEntryList()}
          </div>
        </div>
      </div>

      {renderViewModal()}
    </div>
  );
};

export default WorkPanelForm;