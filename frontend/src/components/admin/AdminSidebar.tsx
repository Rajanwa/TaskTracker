// front/src/components/admin/AdminSidebar.tsx
import React, { useState, useEffect, useRef } from 'react';
import { useLocation, Link, useNavigate } from 'react-router-dom';
import {
  LayoutDashboard,
  Users,
  CheckSquare,
  FileText,
  Calendar,
  ClipboardList,
  Edit3,
  Building,
  UserCheck,
  FileDigit,
  CreditCard,
  CalendarDays,
  KeyRound,
  Settings,
  BarChart3,
  StickyNote,
  UserCog,
  Send,
  ChevronDown,
  ChevronRight,
  Plus,
  List,
  TrendingUp,
  BookOpen,
  FormInput,
  Activity,
  DollarSign,
  CreditCard as CreditCardIcon,
  Receipt,
  PieChart,
  Download,
  Wallet,
  TrendingUp as TrendingUpIcon,
  Banknote
} from 'lucide-react';
import { getCurrentUser, getCurrentCompany } from '../../utils/auth';

// Types for better type safety
type MenuItem = {
  name: string;
  href: string;
  icon: React.ComponentType<any>;
  description: string;
};

type WorkPanelItem = {
  name: string;
  icon: React.ComponentType<any>;
  formType: string;
};

type MenuState = {
  user: boolean;
  task: boolean;
  mis: boolean;
  leave: boolean;
  notes: boolean;
  myMis: boolean;
  myTasks: boolean;
  workPanel: boolean;
  finance: boolean; // Added finance menu
};

const AdminSidebar: React.FC = () => {
  const location = useLocation();
  const navigate = useNavigate();

  // Consolidated menu state
  const [menuState, setMenuState] = useState<MenuState>({
    user: false,
    task: false,
    mis: false,
    leave: false,
    notes: false,
    myMis: false,
    myTasks: false,
    workPanel: false,
    finance: false,
  });

  // Refs for all dropdown containers
  const menuRefs = {
    user: useRef<HTMLDivElement>(null),
    task: useRef<HTMLDivElement>(null),
    mis: useRef<HTMLDivElement>(null),
    leave: useRef<HTMLDivElement>(null),
    notes: useRef<HTMLDivElement>(null),
    myMis: useRef<HTMLDivElement>(null),
    myTasks: useRef<HTMLDivElement>(null),
    workPanel: useRef<HTMLDivElement>(null),
    finance: useRef<HTMLDivElement>(null),
  };

  // Get current user and company
  const currentUser = getCurrentUser();
  const currentCompany = getCurrentCompany();

  // Menu data
  const dashboardItem = {
    name: 'Dashboard',
    href: '/admin_d',
    icon: LayoutDashboard
  };

  // Finance Management Items
  const financeManagementItems: MenuItem[] = [
    {
      name: 'Expense Tracking',
      href: '/admin/expenses',
      icon: DollarSign,
      description: 'Track and manage employee expenses'
    }
  ];

  const misReportsItems: MenuItem[] = [
    {
      name: 'Daily Reports',
      href: '/admin/mis-reports',
      icon: BarChart3,
      description: 'View Daily MIS reports and analytics'
    },
    {
      name: 'Export Data',
      href: '/admin/export-reports',
      icon: BookOpen,
      description: 'Export all reports data in various formats'
    }
  ];

  const leaveManagementItems: MenuItem[] = [
    {
      name: 'Leave Requests',
      href: '/admin/leave-management',
      icon: Calendar,
      description: 'Approve or reject leave requests'
    },
    {
      name: 'Leave Balance',
      href: '/admin/leave-balance',
      icon: CalendarDays,
      description: 'View and manage employee leave balances'
    },
    {
      name: 'Leave Policy',
      href: '/admin/leave-management/policy',
      icon: Settings,
      description: 'Configure leave policies and settings'
    }
  ];

  const notesManagementItems: MenuItem[] = [
    {
      name: 'All Notes',
      href: '/admin/notes',
      icon: StickyNote,
      description: 'View and manage all notes'
    },
    {
      name: 'Create Note',
      href: '/admin/notes/create-notes',
      icon: Plus,
      description: 'Create new notes and reminders'
    },
  ];

  const myMisFormItems: MenuItem[] = [
    {
      name: 'My Forms',
      href: '/admin/mis-form',
      icon: ClipboardList,
      description: 'View and manage your MIS forms'
    },
    {
      name: 'Form History',
      href: '/admin/mis-form/history',
      icon: FileText,
      description: 'View form submission history'
    }
  ];

  const taskManagementItems: MenuItem[] = [
    {
      name: 'All Tasks',
      href: '/admin/task',
      icon: List,
      description: 'View and manage all assigned tasks'
    },
    {
      name: 'Assign Tasks',
      href: '/admin/assign-task',
      icon: Plus,
      description: 'Create and assign new tasks'
    }
  ];

  const myTasksItems: MenuItem[] = [
    {
      name: 'Task List',
      href: '/admin/my-tasks',
      icon: Edit3,
      description: 'View your assigned tasks'
    },
    {
      name: 'Task Progress',
      href: '/admin/my-tasks/progress',
      icon: TrendingUp,
      description: 'Track your task completion progress'
    },
    {
      name: 'Completed Tasks',
      href: '/admin/my-tasks/completed',
      icon: CheckSquare,
      description: 'View your completed tasks history'
    }
  ];

  const userManagementItems: MenuItem[] = [
    {
      name: 'All Users',
      href: '/admin/users',
      icon: Users,
      description: 'Manage all users with tabs'
    },
    {
      name: 'User Status',
      href: '/admin/user-status',
      icon: UserCog,
      description: 'Activate/deactivate users'
    },
    {
      name: 'Send Invitations',
      href: '/admin/invitations',
      icon: Send,
      description: 'Invite new users'
    },
    {
      name: 'Passwords Manage',
      href: '/admin/user-reset',
      icon: KeyRound,
      description: 'Reset the Passwords'
    }
    // {
    //   name: 'Activity Logs',
    //   href: '/admin/activity-logs',
    //   icon: Activity,
    //   description: 'View user login/logout activities and session tracking'
    // }
  ];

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

  // Active state checkers
  const isFinanceManagementActive = financeManagementItems.some(item =>
    location.pathname === item.href
  );
  const isMisReportsActive = misReportsItems.some(item =>
    location.pathname === item.href
  );
  const isLeaveManagementActive = leaveManagementItems.some(item =>
    location.pathname === item.href
  );
  const isNotesManagementActive = notesManagementItems.some(item =>
    location.pathname === item.href
  );
  const isMyMisFormActive = myMisFormItems.some(item =>
    location.pathname === item.href
  );
  const isTaskManagementActive = taskManagementItems.some(item =>
    location.pathname === item.href
  );
  const isMyTasksActive = myTasksItems.some(item =>
    location.pathname === item.href
  );
  const isUserManagementActive = userManagementItems.some(item =>
    location.pathname === item.href
  );

  // Improved menu toggle handler
  const toggleMenu = (menu: keyof MenuState) => {
    setMenuState(prev => {
      const newState = { ...prev };

      // Close all other menus except the one being toggled
      Object.keys(newState).forEach(key => {
        if (key !== menu) {
          newState[key as keyof MenuState] = false;
        }
      });

      // Toggle the target menu
      newState[menu] = !prev[menu];

      return newState;
    });
  };

  // Close all menus
  const closeAllMenus = () => {
    setMenuState({
      user: false,
      task: false,
      mis: false,
      leave: false,
      notes: false,
      myMis: false,
      myTasks: false,
      workPanel: false,
      finance: false,
    });
  };

  // Handle work panel item click
  const handleWorkPanelItemClick = (formType: string) => {
    navigate(`/admin/work-panel/${formType}`);
    closeAllMenus();
  };

  // Handle sub-item click (prevents event bubbling)
  const handleSubItemClick = (e: React.MouseEvent) => {
    e.stopPropagation();
  };

  // Close dropdowns when clicking outside
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      let clickedOutsideAll = true;

      // Check if click was inside any menu
      Object.values(menuRefs).forEach(ref => {
        if (ref.current && ref.current.contains(event.target as Node)) {
          clickedOutsideAll = false;
        }
      });

      if (clickedOutsideAll) {
        closeAllMenus();
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, []);

  // Auto-close menus when route changes
  useEffect(() => {
    closeAllMenus();
  }, [location.pathname]);

  // Render dropdown section function
  const renderDropdownSection = (
    ref: React.RefObject<HTMLDivElement>,
    isOpen: boolean,
    isActive: boolean,
    menuKey: keyof MenuState,
    icon: React.ComponentType<any>,
    title: string,
    items: MenuItem[]
  ) => (
    <div ref={ref} className="mt-2">
      <button
        onClick={() => toggleMenu(menuKey)}
        className={`
          w-full flex items-center justify-between px-2 py-2 text-sm font-medium rounded-md transition-colors
          border border-transparent
          ${isActive || isOpen
            ? 'bg-blue-100 text-blue-900 border-r-2 border-blue-700'
            : 'text-gray-600 hover:bg-gray-50 hover:text-gray-900'
          }
          ${isOpen ? 'bg-gray-50' : ''}
        `}
      >
        <div className="flex items-center">
          {React.createElement(icon, { className: "mr-3 h-5 w-5" })}
          <span>{title}</span>
        </div>
        {isOpen ? (
          <ChevronDown className="h-4 w-4" />
        ) : (
          <ChevronRight className="h-4 w-4" />
        )}
      </button>

      {isOpen && (
        <div
          className="ml-6 mt-1 space-y-1 border-l-2 border-gray-200 pl-3 animate-in fade-in duration-200"
          onClick={handleSubItemClick}
        >
          {items.map((item) => {
            const isActive = location.pathname === item.href;
            return (
              <Link
                key={item.name}
                to={item.href}
                className={`
                  group flex items-center px-2 py-2 text-sm rounded-md transition-colors
                  ${isActive
                    ? 'bg-blue-50 text-blue-700 border-r-2 border-blue-500'
                    : 'text-gray-600 hover:bg-gray-50 hover:text-gray-900'
                  }
                `}
                onClick={closeAllMenus}
              >
                {React.createElement(item.icon, {
                  className: `mr-3 h-4 w-4 ${isActive ? 'text-blue-500' : 'text-gray-400'}`
                })}
                <div className="flex flex-col">
                  <span className="font-medium">{item.name}</span>
                  <span className="text-xs text-gray-500">
                    {item.description}
                  </span>
                </div>
              </Link>
            );
          })}
        </div>
      )}
    </div>
  );

  return (
    <div className="flex flex-col h-full">
      <div className="flex-1 p-4 space-y-2">
        <nav className="space-y-1">
          {/* Dashboard (standalone) */}
          <Link
            to={dashboardItem.href}
            className={`
              group flex items-center px-2 py-2 text-sm font-medium rounded-md transition-colors
              ${location.pathname === dashboardItem.href
                ? 'bg-blue-100 text-blue-900 border-r-2 border-blue-700'
                : 'text-gray-600 hover:bg-gray-50 hover:text-gray-900'
              }
            `}
            onClick={closeAllMenus}
          >
            <dashboardItem.icon
              className={`
                mr-3 h-5 w-5 transition-colors
                ${location.pathname === dashboardItem.href
                  ? 'text-blue-500'
                  : 'text-gray-400 group-hover:text-gray-500'
                }
              `}
              aria-hidden="true"
            />
            {dashboardItem.name}
          </Link>

          {/* Finance Management Dropdown */}
          {currentUser?.role === 'admin' && renderDropdownSection(
            menuRefs.finance,
            menuState.finance,
            isFinanceManagementActive,
            'finance',
            DollarSign,
            'Finance Management',
            financeManagementItems
          )}

          {/* MIS Reports Dropdown */}
          {renderDropdownSection(
            menuRefs.mis,
            menuState.mis,
            isMisReportsActive,
            'mis',
            BarChart3,
            'MIS Reports',
            misReportsItems
          )}

          {/* Leave Management Dropdown */}
          {renderDropdownSection(
            menuRefs.leave,
            menuState.leave,
            isLeaveManagementActive,
            'leave',
            Calendar,
            'Leave Management',
            leaveManagementItems
          )}

          {/* Notes Management Dropdown */}
          {renderDropdownSection(
            menuRefs.notes,
            menuState.notes,
            isNotesManagementActive,
            'notes',
            StickyNote,
            'Notes Management',
            notesManagementItems
          )}

          {/* My MIS Form Dropdown */}
          {renderDropdownSection(
            menuRefs.myMis,
            menuState.myMis,
            isMyMisFormActive,
            'myMis',
            ClipboardList,
            'My MIS Form',
            myMisFormItems
          )}

          {/* Task Management Dropdown */}
          {renderDropdownSection(
            menuRefs.task,
            menuState.task,
            isTaskManagementActive,
            'task',
            CheckSquare,
            'Task Management',
            taskManagementItems
          )}

          {/* My Tasks Dropdown */}
          {renderDropdownSection(
            menuRefs.myTasks,
            menuState.myTasks,
            isMyTasksActive,
            'myTasks',
            Edit3,
            'My Tasks',
            myTasksItems
          )}

          {/* User Management Dropdown */}
          {currentUser?.role === 'admin' && renderDropdownSection(
            menuRefs.user,
            menuState.user,
            isUserManagementActive,
            'user',
            Users,
            'User Management',
            userManagementItems
          )}
        </nav>

        {/* Work Panel Section */}
        <div ref={menuRefs.workPanel} className="mt-6 pt-4 border-t border-gray-200">
          <button
            onClick={() => toggleMenu('workPanel')}
            className={`
              w-full flex items-center justify-between px-3 py-2 rounded-lg transition-colors
              ${menuState.workPanel
                ? 'bg-purple-100 text-purple-800'
                : 'bg-purple-50 text-purple-700 hover:bg-purple-100'
              }
            `}
          >
            <span className="text-sm font-medium">Work Panel (Admin)</span>
            {menuState.workPanel ? (
              <ChevronDown className="h-4 w-4" />
            ) : (
              <ChevronRight className="h-4 w-4" />
            )}
          </button>

          {menuState.workPanel && (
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
      </div>

      {/* Footer Section */}
      <div className="p-4 border-t border-gray-200">
        <div className="text-xs text-gray-500 text-center">
          {currentCompany?.name && (
            <div className="mb-1">Company: {currentCompany.name}</div>
          )}
          <div>TaskTracker v1.0</div>
        </div>
      </div>
    </div>
  );
};

export default AdminSidebar;