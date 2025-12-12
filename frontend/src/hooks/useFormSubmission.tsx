// hooks/useFormSubmission.ts - COMPLETE CORRECTED VERSION
import { useState } from 'react';
import { submitWorkPanelForm, updateWorkPanelEntry } from '../utils/workPanelApi';

interface FormSubmissionResult {
  message: string;
  id: number;
  formType: string;
  timestamp: string;
}

interface FormDocuments {
  [key: string]: File;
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
  documents: FormDocuments;
  otherDocuments: OtherDocument[];
  familyGroup?: string;
}

interface ApiError {
  error: string;
  details?: string;
  sqlMessage?: string;
  code?: string;
  errno?: number;
}


// In front/src/hooks/useFormSubmission.tsx - ENHANCED ERROR HANDLING
export const useFormSubmission = () => {
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const submitForm = async (
    formType: string,
    formData: any,
    action: 'add' | 'edit' = 'add',
    id: string | null = null
  ): Promise<any> => {
    setIsSubmitting(true);
    setError(null);

    try {
      let result;
      
      if (formData instanceof FormData) {
        // Handle FormData submission (with files)
        if (action === 'edit' && id) {
          console.log(`🔄 Updating ${formType} entry ${id}`);
          result = await updateWorkPanelEntry(formType, parseInt(id), formData);
        } else {
          console.log(`🆕 Creating new ${formType} entry`);
          result = await submitWorkPanelForm(formData);
        }
      } else {
        // Handle regular object submission (no files)
        if (action === 'edit' && id) {
          console.log(`🔄 Updating ${formType} entry ${id}`);
          result = await updateWorkPanelEntry(formType, parseInt(id), formData);
        } else {
          console.log(`🆕 Creating new ${formType} entry`);
          result = await submitWorkPanelForm(formData);
        }
      }

      setIsSubmitting(false);
      return result;
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Submission failed';
      setError(errorMessage);
      setIsSubmitting(false);
      
      // Re-throw the error so the component can handle it
      throw err;
    }
  };

  return {
    submitForm,
    isSubmitting,
    error
  };
};