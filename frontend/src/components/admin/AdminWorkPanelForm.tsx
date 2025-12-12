// components/admin/AdminWorkPanelForm.tsx - COMPLETE CORRECTED VERSION
import React from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { Shield, ArrowLeft } from 'lucide-react';
import WorkPanelForm from '../user/WorkPanelForm';

const AdminWorkPanelForm: React.FC = () => {
  const { formType } = useParams<{ formType: string }>();
  const navigate = useNavigate();

  // Handle undefined formType
  if (!formType) {
    return (
      <div className="p-6">
        <div className="text-center py-8">
          <div className="mb-4">
            <Shield className="h-16 w-16 text-red-500 mx-auto" />
          </div>
          <h1 className="text-2xl font-bold text-gray-900 mb-4">Form Type Not Specified</h1>
          <p className="text-gray-600 mb-6">
            Please select a valid form type from the work panel menu.
          </p>
          <button
            onClick={() => navigate(-1)}
            className="flex items-center px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 mx-auto"
          >
            <ArrowLeft className="h-4 w-4 mr-2" />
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
      {/* <div className="mb-6 p-4 bg-purple-50 border border-purple-200 rounded-lg">
        <div className="flex items-center">
          <Shield className="h-5 w-5 text-purple-600 mr-2" />
          <span className="text-purple-700 font-medium">Admin Mode</span>
        </div>
        <p className="text-purple-600 text-sm mt-1">
          You are viewing all {formType} entries across the organization with full administrative privileges.
        </p>
      </div> */}

      {/* Header in last */}
  




      {/* Admin Statistics */}


      {/* WorkPanelForm with Admin Props */}
      <WorkPanelForm isAdminView={true} />
    </div>
  );
};

export default AdminWorkPanelForm;  








      // {/* Header */}
      // <div className="mb-6">
      //   <div className="flex items-center justify-between">
      //     <div>
      //       <button
      //         onClick={() => navigate(-1)}
      //         className="flex items-center text-blue-600 hover:text-blue-800 mb-2"
      //       >
      //         <ArrowLeft className="h-4 w-4 mr-1" />
      //         Back to Admin Panel
      //       </button>
      //       <h1 className="text-2xl font-bold text-gray-900">
      //         {formTitle} - Admin View
      //       </h1>
      //       <p className="text-gray-600 mt-2">
      //         Administrative view for managing all {formTitle} entries across the organization.
      //       </p>
      //     </div>
          
      //     {/* Admin Actions */}
      //     <div className="flex space-x-3">
      //       <button
      //         onClick={() => {
      //           // Refresh the page or reload data
      //           window.location.reload();
      //         }}
      //         className="px-4 py-2 bg-gray-600 text-white rounded-md hover:bg-gray-700 text-sm"
      //       >
      //         Refresh Data
      //       </button>
      //       <button
      //         onClick={() => {
      //           // Export functionality can be added here
      //           alert('Export functionality will be implemented soon');
      //         }}
      //         className="px-4 py-2 bg-green-600 text-white rounded-md hover:bg-green-700 text-sm"
      //       >
      //         Export Data
      //       </button>
      //     </div>
      //   </div>
      // </div>


      