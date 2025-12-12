// front/src/components/user/UserSidebar.tsx
import React, { useState, useEffect } from 'react';
import { useLocation, Link, useNavigate } from 'react-router-dom';
import { 
  LayoutDashboard, 
  CheckSquare, 
  FileText, 
  Calendar, 
  LogOut, 
  Ban, 
  RefreshCw, 
  Upload,
  Building,
  Users,
  UserCheck,
  FileDigit,
  CreditCard,
  CalendarDays,
  Settings,
  StickyNote,
  History,
  DollarSign,
  Receipt,
  Wallet,
  TrendingUp,
  CreditCard as CreditCardIcon,
  Clock,
  CheckCircle,
  XCircle
} from 'lucide-react';
import { getCurrentUser, hasPermission, logout, refreshUserData } from '../../utils/auth';

const UserSidebar: React.FC = () => {
  const location = useLocation();
  const navigate = useNavigate();
  const [currentUser, setCurrentUser] = useState<any>(null);
  const [refreshing, setRefreshing] = useState(false);
  const [workPanelOpen, setWorkPanelOpen] = useState(false);

  // Load user data on component mount
  useEffect(() => {
    const user = getCurrentUser();
    setCurrentUser(user);
    console.log('👤 UserSidebar - Current user:', user);
  }, []);

  // Check permissions - FIXED: Use proper permission checking
  const canAccessTasks = hasPermission('canAccessTasks');
  const canAccessMIS = hasPermission('canAccessMIS');
  const canAccessLeave = hasPermission('canAccessLeave');
  const canViewDashboard = hasPermission('canViewDashboard');
  const canSubmitReports = hasPermission('canSubmitReports');
  
  // For expenses, check if permission exists, default to true
  const canSubmitExpenses = currentUser?.permissions?.canSubmitExpenses !== false;
  const canViewExpenses = true; // All users can view their own expenses

  const navigation = [
    {
      name: 'Dashboard',
      href: '/user_d',
      icon: LayoutDashboard,
      visible: canViewDashboard,
      permission: 'canViewDashboard' as const,
      disabled: !canViewDashboard
    },
    {
      name: 'My Tasks',
      href: '/user/tasks',
      icon: CheckSquare,
      visible: canAccessTasks,
      permission: 'canAccessTasks' as const,
      disabled: !canAccessTasks
    },
    {
      name: 'MIS Form',
      href: '/user/mis-form',
      icon: FileText,
      visible: canAccessMIS && canSubmitReports,
      permission: 'canAccessMIS' as const,
      disabled: !canAccessMIS || !canSubmitReports
    },
    {
      name: 'Leave Form',
      href: '/user/leave-form',
      icon: Calendar,
      visible: canAccessLeave,
      permission: 'canAccessLeave' as const,
      disabled: !canAccessLeave
    },
  
    {
      name: 'My Expenses',
      href: '/user/my-expenses',
      icon: Receipt,
      visible: canViewExpenses,
      permission: 'canSubmitExpenses' as const,
      disabled: false
    },
    {
      name: 'My Notes',
      href: '/user/notes',
      icon: StickyNote,
      visible: true,
      permission: 'canSubmitReports' as const,
      disabled: false
    },
    {
      name: 'Reassignment History',
      href: '/user/reassignment-history',
      icon: History,
      visible: canAccessTasks,
      permission: 'canAccessTasks' as const,
      disabled: !canAccessTasks
    },
    {
      name: 'Document Upload',
      href: '/user/documents',
      icon: Upload,
      visible: true,
      permission: 'canSubmitReports' as const,
      disabled: false
    },
  ].filter(item => item.visible);

  // Work Panel Navigation
  const workPanelNavigation = [
    {
      section: 'KYC Section',
      items: [
        { name: 'Proprietorship', icon: Building, formType: 'proprietorship' },
        { name: 'Firm', icon: Users, formType: 'firm' },
        { name: 'Company', icon: Building, formType: 'company' },
        { name: 'Individual', icon: UserCheck, formType: 'individual' },
        { name: 'HUF', icon: Users, formType: 'huf' },
      ]
    },
    {
      section: 'Other Section',
      items: [ 
        { name: 'Audit', icon: FileDigit, formType: 'audit' },
        { name: 'Family Groups', icon: Users, formType: 'family_groups' },
        { name: 'ITR', icon: FileText, formType: 'itr' },
        { name: 'Visiting Cards', icon: CreditCard, formType: 'visiting_cards' },
        { name: 'Due Dates', icon: CalendarDays, formType: 'due_dates' },
        { name: 'Operations', icon: Settings, formType: 'operations' },
      ]
    }
  ];

  const handleLogout = () => {
    logout();
  };

  const handleRefreshPermissions = async () => {
    setRefreshing(true);
    try {
      await refreshUserData();
      const updatedUser = getCurrentUser();
      setCurrentUser(updatedUser);
      console.log('✅ Permissions refreshed:', updatedUser);
    } catch (error) {
      console.error('Error refreshing permissions:', error);
    } finally {
      setRefreshing(false);
    }
  };

  const handleWorkPanelItemClick = (formType: string) => {
    navigate(`/user/work-panel/${formType}`);
  };

  // Helper function to get status icon
  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'pending': return <Clock className="h-3 w-3" />;
      case 'approved': return <CheckCircle className="h-3 w-3" />;
      case 'rejected': return <XCircle className="h-3 w-3" />;
      case 'paid': return <CreditCardIcon className="h-3 w-3" />;
      default: return null;
    }
  };

  // Get status color
  const getStatusColor = (status: string) => {
    switch (status) {
      case 'pending': return 'text-yellow-600';
      case 'approved': return 'text-green-600';
      case 'rejected': return 'text-red-600';
      case 'paid': return 'text-blue-600';
      default: return 'text-gray-600';
    }
  };

  return (
    <div className="flex flex-col h-full">
      <div className="flex-1 p-4 space-y-2">
        {/* Work Panel Section */}
        <div className="mb-4">
          <button
            onClick={() => setWorkPanelOpen(!workPanelOpen)}
            className="w-full flex items-center justify-between px-3 py-2 bg-blue-50 text-blue-700 rounded-lg hover:bg-blue-100 transition-colors"
          >
            <span className="text-sm font-medium">Work Panel</span>
            <svg 
              className={`w-4 h-4 transform transition-transform ${workPanelOpen ? 'rotate-180' : ''}`} 
              fill="none" 
              stroke="currentColor" 
              viewBox="0 0 24 24"
            >
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
            </svg>
          </button>

          {workPanelOpen && (
            <div className="mt-2 space-y-4">
              {workPanelNavigation.map((section) => (
                <div key={section.section}>
                  <h4 className="text-xs font-semibold text-gray-500 uppercase tracking-wider mb-2 px-1">
                    {section.section}
                  </h4>
                  <div className="space-y-1">
                    {section.items.map((item) => (
                      <button
                        key={item.name}
                        onClick={() => handleWorkPanelItemClick(item.formType)}
                        className="w-full flex items-center px-2 py-2 text-sm text-gray-700 rounded-md hover:bg-gray-100 transition-colors"
                      >
                        <item.icon className="mr-3 h-4 w-4 text-gray-400" />
                        {item.name}
                      </button>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Main Navigation */}
        <nav className="space-y-1">
          {navigation.map((item) => {
            const isActive = location.pathname === item.href;

            if (item.disabled) {
              return (
                <div
                  key={item.name}
                  className="group flex items-center px-2 py-2 text-sm font-medium rounded-md text-gray-400 cursor-not-allowed"
                  title="Access disabled by administrator"
                >
                  <Ban className="mr-3 h-5 w-5 text-gray-300" />
                  {item.name}
                  <span className="ml-auto text-xs bg-red-100 text-red-800 px-1 rounded">
                    Disabled
                  </span>
                </div>
              );
            }

            return (
              <Link
                key={item.name}
                to={item.href}
                className={`
                  group flex items-center px-2 py-2 text-sm font-medium rounded-md transition-colors
                  ${isActive
                    ? 'bg-blue-100 text-blue-900 border-r-2 border-blue-700'
                    : 'text-gray-600 hover:bg-gray-50 hover:text-gray-900'
                  }
                `}
              >
                <item.icon
                  className={`
                    mr-3 h-5 w-5 transition-colors
                    ${isActive
                      ? 'text-blue-500'
                      : 'text-gray-400 group-hover:text-gray-500'
                    }
                  `}
                  aria-hidden="true"
                />
                {item.name}
                {item.name === 'Submit Expense' && (
                  <span className="ml-auto">
                    <DollarSign className="h-4 w-4 text-green-500" />
                  </span>
                )}
              </Link>
            );
          })}
        </nav>
      </div>
    </div>
  );
};

export default UserSidebar;