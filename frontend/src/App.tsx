import React from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { Login } from './components/auth/Login';
import AdminWorkPanelForm from './components/admin/AdminWorkPanelForm';
import { AcceptInvitation } from './components/auth/AcceptInvitation';
import { AdminDashboard } from './components/admin/AdminDashboard';
import { ForgotPassword } from './pages/ForgotPassword';
import { UserDashboard } from './components/user/UserDashboard';
import { Layout } from './components/Layout';
import MyExpenses from './components/user/MyExpenses';
import ExpenseManagement from './components/admin/Expense/ExpenseManagement';
import ProtectedRoute from './components/ProtectedRoute';
import TaskAssignment from './components/admin/Task_Manage/TaskAssignment';
import AssignedTasks from './components/admin/Task_Manage/AssignedTasks';
import MyTasks from './components/user/MyTasks';
import MISForm from './components/user/MISForm';
import LeaveForm from './components/user/LeaveForm';
import UserManagement from './components/admin/Users/AllUsersSection';
import MISReports from './components/admin/Report/AllReports';
import ExportData from './components/admin/Report/ExportData';
import LeaveManagement from './components/admin/Leave/LeaveManagement';
import LeaveBalance from './components/admin/Leave/LeaveBalance';
import { ResetPassword } from './pages/ResetPassword';
import LeavePolicy from './components/admin/Leave/LeavePolicy';
import AdminMISForm from './components/admin/MIS/MyMISForm';
import SimpleActivityLogs from './components/admin/UserActivity/SimpleActivityLogs';
import FormHistory from './components/admin/MIS/FormHistory';
import EditableTasks from './components/admin/My_Tasks/TaskList';
import TaskProgress from './components/admin/My_Tasks/TaskProgress';
import CompletedTasks from './components/admin/My_Tasks/CompletedTasks';
import DocumentUpload from './components/user/DocumentUpload';
import WorkPanelForm from './components/user/WorkPanelForm';
import CreateNote from './components/admin/Notes/CreateNote';
import AllNotes from './components/admin/Notes/AllNotes';
import NoteCategories from './components/admin/Notes/NoteCategories';
import UserNotes from './components/user/UserNotes';
import ReassignmentHistory from './components/user/ReassignmentHistory';
import UserStatusManagement from './components/admin/Users/UserStatusManagement';
import InvitationManagement from './components/admin/Users/InvitationManagement';

function App() {
  return (
    <Router>
      <div className="App">
        <Routes>
      

          {/* User auth routes */}
          <Route path="/login" element={<Login />} />
          <Route path="/accept-invitation" element={<AcceptInvitation />} />

          {/* Protected admin routes */}
          <Route path="/admin_d" element={
            <ProtectedRoute requiredRole="admin">
              <Layout>
                <AdminDashboard />
              </Layout>
            </ProtectedRoute>
          } />

          {/* User Management Routes */}
          <Route path="/admin/users" element={
            <ProtectedRoute requiredRole="admin">
              <Layout>
                <UserManagement />
              </Layout>
            </ProtectedRoute>
          } />
          <Route path="/admin/user-status" element={
            <ProtectedRoute requiredRole="admin">
              <Layout>
                <UserStatusManagement />
              </Layout>
            </ProtectedRoute>
          } />
          <Route path="/admin/expenses" element={
            <ProtectedRoute requiredRole="admin">
              <Layout>
                <ExpenseManagement />
              </Layout>
            </ProtectedRoute>
          } />
          <Route path="/admin/user-reset" element={
            <ProtectedRoute requiredRole="admin">
              <Layout>
                <ResetPassword />
              </Layout>
            </ProtectedRoute>
          } />
          <Route path="/admin/task" element={
            <ProtectedRoute requiredRole="admin">
              <Layout>
                <AssignedTasks />
              </Layout>
            </ProtectedRoute>
          } />
          <Route path="/admin/assign-task" element={
            <ProtectedRoute requiredRole="admin">
              <Layout>
                < TaskAssignment />
              </Layout>
            </ProtectedRoute>
          } />
          <Route path="/admin/invitations" element={
            <ProtectedRoute requiredRole="admin">
              <Layout>
                <InvitationManagement />
              </Layout>
            </ProtectedRoute>
          } />

          {/* Other Admin Routes */}
          <Route path="/admin/notes" element={
            <ProtectedRoute requiredRole="admin">
              <Layout>
                <AllNotes />
              </Layout>
            </ProtectedRoute>
          } />
          <Route path="/admin/notes/create-notes" element={
            <ProtectedRoute requiredRole="admin">
              <Layout>
                <CreateNote />
              </Layout>
            </ProtectedRoute>
          } />
          <Route path="/admin/notes/category-notes" element={
            <ProtectedRoute requiredRole="admin">
              <Layout>
                <NoteCategories />
              </Layout>
            </ProtectedRoute>
          } />
          <Route path="/admin/work-panel/:formType" element={
            <ProtectedRoute requiredRole="admin">
              <Layout>
                <AdminWorkPanelForm />
              </Layout>
            </ProtectedRoute>
          } />

          <Route path="/admin/mis-reports" element={
            <ProtectedRoute requiredRole="admin">
              <Layout>
                <MISReports />
              </Layout>
            </ProtectedRoute>
          } />
          <Route path="/admin/export-reports" element={
            <ProtectedRoute requiredRole="admin">
              <Layout>
                <ExportData />
              </Layout>
            </ProtectedRoute>
          } />
          <Route path="/admin/leave-management" element={
            <ProtectedRoute requiredRole="admin">
              <Layout>
                <LeaveManagement />
              </Layout>
            </ProtectedRoute>
          } />
          <Route path="/admin/leave-balance" element={
            <ProtectedRoute requiredRole="admin">
              <Layout>
                <LeaveBalance />
              </Layout>
            </ProtectedRoute>
          } />
          <Route path="/admin/leave-management/policy" element={
            <ProtectedRoute requiredRole="admin">
              <Layout>
                <LeavePolicy />
              </Layout>
            </ProtectedRoute>
          } />
          <Route path="/admin/mis-form" element={
            <ProtectedRoute requiredRole="admin">
              <Layout>
                <AdminMISForm />
              </Layout>
            </ProtectedRoute>
          } />
          <Route path="/admin/activity-logs" element={
            <ProtectedRoute requiredRole="admin">
              <Layout>
                <SimpleActivityLogs />
              </Layout>
            </ProtectedRoute>
          } />
          <Route path="/user/my-expenses" element={
            <ProtectedRoute>
              <Layout>
                <MyExpenses />
              </Layout>
            </ProtectedRoute>
          } />
          <Route path="/admin/mis-form/history" element={
            <ProtectedRoute requiredRole="admin">
              <Layout>
                <FormHistory />
              </Layout>
            </ProtectedRoute>
          } />
          <Route path="/admin/my-tasks" element={
            <ProtectedRoute requiredRole="admin">
              <Layout>
                <EditableTasks />
              </Layout>
            </ProtectedRoute>
          } />
          <Route path="/admin/my-tasks/progress" element={
            <ProtectedRoute requiredRole="admin">
              <Layout>
                <TaskProgress />
              </Layout>
            </ProtectedRoute>
          } />
          <Route path="/admin/my-tasks/completed" element={
            <ProtectedRoute requiredRole="admin">
              <Layout>
                <CompletedTasks />
              </Layout>
            </ProtectedRoute>
          } />
          <Route path="/admin/reassignment-history" element={
            <ProtectedRoute requiredRole="admin">
              <Layout>
                <div className="p-6">
                  <h1 className="text-2xl font-bold text-gray-900 mb-6">Reassignment History</h1>
                  <ReassignmentHistory />
                </div>
              </Layout>
            </ProtectedRoute>
          } />

          {/* Protected user routes */}
          <Route path="/user_d" element={
            <ProtectedRoute>
              <Layout>
                <UserDashboard />
              </Layout>
            </ProtectedRoute>
          } />
          <Route path="/user/tasks" element={
            <ProtectedRoute>
              <Layout>
                <MyTasks />
              </Layout>
            </ProtectedRoute>
          } />
          <Route path="/user/mis-form" element={
            <ProtectedRoute>
              <Layout>
                <MISForm />
              </Layout>
            </ProtectedRoute>
          } />
          <Route path="/user/leave-form" element={
            <ProtectedRoute>
              <Layout>
                <LeaveForm />
              </Layout>
            </ProtectedRoute>
          } />
          <Route path="/user/notes" element={
            <ProtectedRoute>
              <Layout>
                <UserNotes />
              </Layout>
            </ProtectedRoute>
          } />
          <Route path="/user/documents" element={
            <ProtectedRoute>
              <Layout>
                <DocumentUpload />
              </Layout>
            </ProtectedRoute>
          } />
          <Route path="/user/work-panel/:formType" element={
            <ProtectedRoute>
              <Layout>
                <WorkPanelForm />
              </Layout>
            </ProtectedRoute>
          } />
          <Route path="/user/reassignment-history" element={
            <ProtectedRoute>
              <Layout>
                <div className="p-6">
                  <h1 className="text-2xl font-bold text-gray-900 mb-6">My Reassignment History</h1>
                  <ReassignmentHistory />
                </div>
              </Layout>
            </ProtectedRoute>
          } />

          {/* Unauthorized page */}
          <Route path="/unauthorized" element={
            <div className="min-h-screen bg-gray-50 flex items-center justify-center">
              <div className="text-center">
                <h1 className="text-2xl font-bold text-gray-900 mb-4">Access Denied</h1>
                <p className="text-gray-600 mb-4">You don't have permission to access this page.</p>
                <button
                  onClick={() => window.history.back()}
                  className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700"
                >
                  Go Back
                </button>
              </div>
            </div>
          } />

          {/* Default routes */}
          <Route path="/" element={<Navigate to="/login" replace />} />
          <Route path="*" element={<Navigate to="/company-login" replace />} />
          <Route path="/forgot-password" element={<ForgotPassword />} />
          <Route path="/reset-password" element={<ResetPassword />} />
        </Routes>
      </div>
    </Router>
  );
}

export default App;