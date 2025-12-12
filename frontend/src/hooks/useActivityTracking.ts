// front/src/hooks/useActivityTracking.ts
import { trackUserActivity } from '../utils/api';

export const useActivityTracking = () => {
  const trackActivity = async (
    activityType: string,
    purpose: string,
    description?: string,
    metadata?: any
  ) => {
    try {
      await trackUserActivity({
        activityType,
        purpose,
        description,
        metadata
      });
    } catch (error) {
      console.warn('Failed to track activity:', error);
    }
  };

  return {
    trackTaskView: (taskId: string) => 
      trackActivity('task_view', 'View task details', `Viewed task ${taskId}`, { taskId }),
    
    trackTaskCreate: (taskTitle: string) => 
      trackActivity('task_create', 'Create new task', `Created task: ${taskTitle}`, { taskTitle }),
    
    trackTaskComplete: (taskId: string) => 
      trackActivity('task_complete', 'Complete task', `Completed task ${taskId}`, { taskId }),
    
    trackMISSubmit: () => 
      trackActivity('mis_submit', 'Submit MIS report', 'Submitted daily MIS report'),
    
    trackLeaveApply: (leaveType: string) => 
      trackActivity('leave_apply', 'Apply for leave', `Applied for ${leaveType} leave`, { leaveType }),
    
    trackNoteCreate: (noteType: string) => 
      trackActivity('note_create', 'Create note', `Created ${noteType} note`, { noteType }),
    
    trackDocumentUpload: (documentType: string) => 
      trackActivity('document_upload', 'Upload document', `Uploaded ${documentType}`, { documentType }),
    
    trackReassignment: (taskId: string, fromUser: string, toUser: string) => 
      trackActivity('task_reassign', 'Reassign task', 
        `Reassigned task ${taskId} from ${fromUser} to ${toUser}`,
        { taskId, fromUser, toUser }
      ),
    
    trackAdminAction: (action: string, target: string) => 
      trackActivity('admin_action', action, `Performed ${action} on ${target}`, { action, target }),
    
    trackCustomActivity: trackActivity
  };
};