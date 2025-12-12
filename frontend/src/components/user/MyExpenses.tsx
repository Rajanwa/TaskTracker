// front/src/components/user/MyExpenses.tsx - UPDATED VERSION
import React, { useState, useEffect } from 'react';
import {
    Plus, Search, Filter, Calendar, Tag, Receipt,
    CheckCircle, XCircle, Clock, CreditCard, Download,
    TrendingUp, Wallet, AlertCircle, Eye, Trash2, Info
} from 'lucide-react';
import {
    getMyExpenses,
    createExpense,
    deleteExpense,
    getExpenseCategories
} from '../../utils/api';
import { getCurrentUser } from '../../utils/auth';

interface Expense {
    id: string;
    user_id: string;
    user_name: string;
    expense_date: string;
    category: string;
    description: string;
    amount: number;
    receipt_url: string | null;
    status: 'pending' | 'paid' | 'rejected';
    reviewed_by: string | null;
    reviewed_at: string | null;
    payment_date: string | null;
    payment_reference: string | null;
    rejection_reason: string | null;
    created_at: string;
}

interface Balance {
    id: string;
    user_id: string;
    user_name: string;
    total_allocated: number;
    total_spent: number;
    total_reimbursed: number;
    current_balance: number;
}

const MyExpenses: React.FC = () => {
    const [expenses, setExpenses] = useState<Expense[]>([]);
    const [balance, setBalance] = useState<Balance | null>(null);
    const [categories, setCategories] = useState<string[]>([]);
    const [loading, setLoading] = useState(true);
    const [showAddModal, setShowAddModal] = useState(false);
    const [showRejectionModal, setShowRejectionModal] = useState(false);
    const [selectedExpense, setSelectedExpense] = useState<Expense | null>(null);
    const [filters, setFilters] = useState({
        status: '',
        startDate: '',
        endDate: '',
        category: '',
        search: ''
    });

    const [newExpense, setNewExpense] = useState({
        expense_date: new Date().toISOString().split('T')[0],
        category: '',
        description: '',
        amount: '',
        receipt: null as File | null
    });
    const [uploading, setUploading] = useState(false);

    const currentUser = getCurrentUser();

    useEffect(() => {
        fetchData();
    }, [filters]);

    const fetchData = async () => {
        setLoading(true);
        try {
            // Fetch user's expenses
            const expensesData = await getMyExpenses(filters);
            console.log('📋 User expenses data:', expensesData);
            setExpenses(expensesData.expenses || []);
            setBalance(expensesData.balance);

            // Fetch categories
            const categoriesData = await getExpenseCategories();
            setCategories(categoriesData.categories?.map((c: any) => c.category_name) || []);

        } catch (error) {
            console.error('Error fetching data:', error);
        } finally {
            setLoading(false);
        }
    };

    const handleSubmitExpense = async () => {
        if (!newExpense.expense_date || !newExpense.category ||
            !newExpense.description || !newExpense.amount) {
            alert('Please fill all required fields');
            return;
        }

        setUploading(true);
        try {
            // Create FormData for file upload
            const formData = new FormData();
            formData.append('expense_date', newExpense.expense_date);
            formData.append('category', newExpense.category);
            formData.append('description', newExpense.description);
            formData.append('amount', newExpense.amount);

            if (newExpense.receipt) {
                formData.append('receipt', newExpense.receipt);
            }

            console.log('📤 Submitting expense data:', {
                expense_date: newExpense.expense_date,
                category: newExpense.category,
                description: newExpense.description,
                amount: newExpense.amount,
                hasReceipt: !!newExpense.receipt
            });

            const token = localStorage.getItem('token');
            const company = JSON.parse(localStorage.getItem('selectedCompany') || '{}');
            const companyToken = localStorage.getItem('companyToken');

            const headers: HeadersInit = {
                'X-Company-Database': company.databaseName,
                ...(companyToken && { 'X-Company-Token': companyToken }),
                ...(token && { 'Authorization': `Bearer ${token}` }),
            };

            const response = await fetch('http://tasktracker.claud/api/expenses', {
                method: 'POST',
                headers,
                body: formData,
            });

            if (!response.ok) {
                const errorData = await response.json();
                throw new Error(errorData.error || 'Failed to create expense');
            }

            const result = await response.json();

            alert('Expense submitted successfully! (Auto-approved for payment)');
            setShowAddModal(false);
            setNewExpense({
                expense_date: new Date().toISOString().split('T')[0],
                category: '',
                description: '',
                amount: '',
                receipt: null
            });
            fetchData();

        } catch (error) {
            console.error('Error submitting expense:', error);
            alert(`Failed to submit expense: ${error instanceof Error ? error.message : 'Unknown error'}`);
        } finally {
            setUploading(false);
        }
    };

    const handleDeleteExpense = async (expenseId: string) => {
        if (!confirm('Are you sure you want to delete this expense?')) return;

        try {
            await deleteExpense(expenseId);
            alert('Expense deleted successfully!');
            fetchData();
        } catch (error) {
            console.error('Error deleting expense:', error);
            alert('Failed to delete expense');
        }
    };

    const handleViewRejectionReason = (expense: Expense) => {
        setSelectedExpense(expense);
        setShowRejectionModal(true);
    };

    const getStatusColor = (status: string) => {
        switch (status) {
            case 'pending': return 'bg-yellow-100 text-yellow-800';
            case 'paid': return 'bg-green-100 text-green-800';
            case 'rejected': return 'bg-red-100 text-red-800';
            default: return 'bg-gray-100 text-gray-800';
        }
    };

    const getStatusIcon = (status: string) => {
        switch (status) {
            case 'pending': return <Clock className="h-4 w-4" />;
            case 'paid': return <CheckCircle className="h-4 w-4" />;
            case 'rejected': return <XCircle className="h-4 w-4" />;
            default: return null;
        }
    };

    const formatCurrency = (amount: number) => {
        return new Intl.NumberFormat('en-IN', {
            style: 'currency',
            currency: 'INR',
            minimumFractionDigits: 0,
            maximumFractionDigits: 0
        }).format(amount);
    };

    const formatDate = (dateString: string | null) => {
        if (!dateString) return 'N/A';
        return new Date(dateString).toLocaleDateString('en-IN', {
            day: '2-digit',
            month: 'short',
            year: 'numeric'
        });
    };

    if (loading) {
        return (
            <div className="flex items-center justify-center h-64">
                <div className="text-gray-500">Loading expenses...</div>
            </div>
        );
    }

    return (
        <div className="p-6">
            {/* Header */}
            <div className="mb-8">
                <h1 className="text-2xl font-bold text-gray-900 mb-2">My Expenses</h1>
                <p className="text-gray-600">Submit and track your expenses</p>
                <p className="text-sm text-gray-500 mt-1">
                    <span className="font-medium">Note:</span> All expenses are auto-approved and ready for payment.
                </p>
            </div>

            {/* Balance Card */}
            {balance && (
                <div className="bg-gradient-to-r from-blue-500 to-blue-600 text-white rounded-lg p-6 mb-8">
                    <div className="flex items-center justify-between">
                        <div>
                    
                            <div className="flex items-center gap-6 mt-4">
                                <div>
                                    <p className="text-sm opacity-90">Total Allocated</p>
                                    <p className="text-lg font-medium">{formatCurrency(balance.total_allocated)}</p>
                                </div>
                                <div>
                                    <p className="text-sm opacity-90">Total Spent</p>
                                    <p className="text-lg font-medium">{formatCurrency(balance.total_spent)}</p>
                                </div>
                                <div>
                                    <p className="text-sm opacity-90">Reimbursed</p>
                                    <p className="text-lg font-medium">{formatCurrency(balance.total_reimbursed)}</p>
                                </div>
                            </div>
                        </div>
                        <div className="p-4 bg-white bg-opacity-20 rounded-full">
                            <Wallet className="h-8 w-8" />
                        </div>
                    </div>

                  
                </div>
            )}

            {/* Filters and Actions */}
            <div className="bg-white p-4 rounded-lg shadow border mb-6">
                <div className="flex flex-col md:flex-row gap-4">
                    
                    <button
                        onClick={() => setShowAddModal(true)}
                        className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 flex items-center"
                    >
                        <Plus className="h-4 w-4 mr-2" />
                        New Expense
                    </button>
                </div>
            </div>

            {/* Expenses Table */}
            <div className="bg-white rounded-lg shadow border overflow-hidden">
                {expenses.length === 0 ? (
                    <div className="text-center py-12">
                        <Receipt className="h-12 w-12 text-gray-400 mx-auto mb-4" />
                        <p className="text-gray-500">No expenses found</p>
                        <button
                            onClick={() => setShowAddModal(true)}
                            className="mt-4 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700"
                        >
                            Submit Your First Expense
                        </button>
                    </div>
                ) : (
                    <div className="overflow-x-auto">
                        <table className="min-w-full divide-y divide-gray-200">
                            <thead className="bg-gray-50">
                                <tr>
                                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                                        Date
                                    </th>
                                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                                        Category
                                    </th>
                                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                                        Description
                                    </th>
                                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                                        Amount
                                    </th>
                                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                                        Status
                                    </th>
                                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                                        Details
                                    </th>
                                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                                        Receipt
                                    </th>
                                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                                        Actions
                                    </th>
                                </tr>
                            </thead>
                            <tbody className="bg-white divide-y divide-gray-200">
                                {expenses.map((expense) => (
                                    <tr key={expense.id} className="hover:bg-gray-50">
                                        <td className="px-6 py-4 whitespace-nowrap">
                                            <p className="text-gray-900">
                                                {new Date(expense.expense_date).toLocaleDateString()}
                                            </p>
                                        </td>
                                        <td className="px-6 py-4 whitespace-nowrap">
                                            <div className="flex items-center">
                                                <Tag className="h-4 w-4 text-gray-400 mr-2" />
                                                <span className="text-gray-900">{expense.category}</span>
                                            </div>
                                        </td>
                                        <td className="px-6 py-4">
                                            <p className="text-gray-900">{expense.description}</p>
                                        </td>
                                        <td className="px-6 py-4 whitespace-nowrap">
                                            <p className="font-medium text-gray-900">
                                                {formatCurrency(expense.amount)}
                                            </p>
                                        </td>
                                        <td className="px-6 py-4 whitespace-nowrap">
                                            <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${getStatusColor(expense.status)}`}>
                                                {getStatusIcon(expense.status)}
                                                <span className="ml-1">
                                                    {expense.status === 'pending' ? 'PENDING PAYMENT' : expense.status.toUpperCase()}
                                                </span>
                                            </span>
                                            {expense.status === 'paid' && expense.payment_date && (
                                                <p className="text-xs text-gray-500 mt-1">
                                                    Paid on: {formatDate(expense.payment_date)}
                                                </p>
                                            )}
                                        </td>
                                        <td className="px-6 py-4">
                                            {expense.status === 'rejected' && expense.rejection_reason ? (
                                                <button
                                                    onClick={() => handleViewRejectionReason(expense)}
                                                    className="text-red-600 hover:text-red-900 flex items-center text-sm"
                                                >
                                                    <Info className="h-4 w-4 mr-1" />
                                                    View Reason
                                                </button>
                                            ) : expense.status === 'paid' && expense.payment_reference ? (
                                                <span className="text-xs text-gray-600">
                                                    Ref: {expense.payment_reference}
                                                </span>
                                            ) : (
                                                <span className="text-gray-400 text-sm">-</span>
                                            )}
                                        </td>
                                        <td className="px-6 py-4 whitespace-nowrap">
                                            {expense.receipt_url ? (
                                                <a
                                                    href={`http://tasktracker.claud${expense.receipt_url}`}
                                                    target="_blank"
                                                    rel="noopener noreferrer"
                                                    className="text-blue-600 hover:text-blue-900 flex items-center"
                                                >
                                                    <Receipt className="h-4 w-4 mr-1" />
                                                    View
                                                </a>
                                            ) : (
                                                <span className="text-gray-400">No receipt</span>
                                            )}
                                        </td>
                                        <td className="px-6 py-4 whitespace-nowrap text-sm font-medium">
                                            {expense.status === 'pending' && (
                                                <button
                                                    onClick={() => handleDeleteExpense(expense.id)}
                                                    className="text-red-600 hover:text-red-900 flex items-center"
                                                    title="Delete"
                                                >
                                                    <Trash2 className="h-4 w-4 mr-1" />
                                                    Delete
                                                </button>
                                            )}
                                            {expense.status === 'rejected' && (
                                                <button
                                                    onClick={() => handleDeleteExpense(expense.id)}
                                                    className="text-red-600 hover:text-red-900 flex items-center"
                                                    title="Delete"
                                                >
                                                    <Trash2 className="h-4 w-4 mr-1" />
                                                    Delete
                                                </button>
                                            )}
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                )}
            </div>

            {/* Add Expense Modal */}
            {showAddModal && (
                <div className="fixed inset-0 bg-gray-600 bg-opacity-50 overflow-y-auto h-full w-full z-50">
                    <div className="relative top-20 mx-auto p-5 border w-96 shadow-lg rounded-md bg-white">
                        <div className="mt-3">                   

                            <div className="space-y-4">
                                <div>
                                    <label className="block text-sm font-medium text-gray-700 mb-1">
                                        Expense Date *
                                    </label>
                                    <input
                                        type="date"
                                        className="w-full px-3 py-2 border rounded-lg"
                                        value={newExpense.expense_date}
                                        onChange={(e) => setNewExpense({ ...newExpense, expense_date: e.target.value })}
                                        required
                                    />
                                </div>

                                <div>
                                    <label className="block text-sm font-medium text-gray-700 mb-1">
                                        Category *
                                    </label>
                                    <select
                                        className="w-full px-3 py-2 border rounded-lg"
                                        value={newExpense.category}
                                        onChange={(e) => setNewExpense({ ...newExpense, category: e.target.value })}
                                        required
                                    >
                                        <option value="">Select category</option>
                                        {categories.map(category => (
                                            <option key={category} value={category}>{category}</option>
                                        ))}
                                    </select>
                                </div>

                                <div>
                                    <label className="block text-sm font-medium text-gray-700 mb-1">
                                        Description *
                                    </label>
                                    <textarea
                                        className="w-full px-3 py-2 border rounded-lg"
                                        value={newExpense.description}
                                        onChange={(e) => setNewExpense({ ...newExpense, description: e.target.value })}
                                        placeholder="Describe the expense..."
                                        rows={3}
                                        required
                                    />
                                </div>

                                <div>
                                    <label className="block text-sm font-medium text-gray-700 mb-1">
                                        Amount (₹) *
                                    </label>
                                    <input
                                        type="number"
                                        className="w-full px-3 py-2 border rounded-lg"
                                        value={newExpense.amount}
                                        onChange={(e) => setNewExpense({ ...newExpense, amount: e.target.value })}
                                        placeholder="0.00"
                                        min="0"
                                        step="0.01"
                                        required
                                    />
                                </div>

                                <div>
                                    <label className="block text-sm font-medium text-gray-700 mb-1">
                                        Receipt (Optional)
                                    </label>
                                    <input
                                        type="file"
                                        className="w-full px-3 py-2 border rounded-lg"
                                        accept="image/*,.pdf"
                                        onChange={(e) => setNewExpense({
                                            ...newExpense,
                                            receipt: e.target.files?.[0] || null
                                        })}
                                    />
                                    <p className="text-xs text-gray-500 mt-1">
                                        Upload receipt image or PDF (Max 10MB)
                                    </p>
                                </div>

                                <div className="flex justify-end space-x-3 mt-6">
                                    <button
                                        onClick={() => setShowAddModal(false)}
                                        className="px-4 py-2 border rounded-lg hover:bg-gray-50"
                                        disabled={uploading}
                                    >
                                        Cancel
                                    </button>

                                    <button
                                        onClick={handleSubmitExpense}
                                        disabled={uploading}
                                        className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:opacity-50"
                                    >
                                        {uploading ? 'Submitting...' : 'Submit Expense'}
                                    </button>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            )}

            {/* Rejection Reason Modal */}
            {showRejectionModal && selectedExpense && (
                <div className="fixed inset-0 bg-gray-600 bg-opacity-50 overflow-y-auto h-full w-full z-50">
                    <div className="relative top-20 mx-auto p-5 border w-96 shadow-lg rounded-md bg-white">
                        <div className="mt-3">
                            <h3 className="text-lg font-medium text-gray-900 mb-4">Expense Rejection Details</h3>
                            
                            <div className="space-y-4">
                                <div className="bg-red-50 p-3 rounded-lg">
                                    <p className="text-sm font-medium text-red-800">This expense has been rejected</p>
                                </div>
                                
                                <div>
                                    <p className="text-sm text-gray-600 mb-2">Expense Details:</p>
                                    <div className="bg-gray-50 p-3 rounded-lg">
                                        <p className="font-medium">{selectedExpense.description}</p>
                                        <div className="flex justify-between mt-2">
                                            <span className="text-sm text-gray-600">
                                                Date: {formatDate(selectedExpense.expense_date)}
                                            </span>
                                            <span className="font-medium">
                                                {formatCurrency(selectedExpense.amount)}
                                            </span>
                                        </div>
                                        <p className="text-sm text-gray-600 mt-1">
                                            Category: {selectedExpense.category}
                                        </p>
                                    </div>
                                </div>
                                
                                <div>
                                    <label className="block text-sm font-medium text-gray-700 mb-1">
                                        Rejection Reason
                                    </label>
                                    <div className="bg-gray-50 p-3 rounded-lg border">
                                        <p className="text-gray-800">
                                            {selectedExpense.rejection_reason || 'No reason provided'}
                                        </p>
                                    </div>
                                    <p className="text-xs text-gray-500 mt-1">
                                        You can delete this expense and submit a new one with corrections.
                                    </p>
                                </div>
                                
                                <div className="flex justify-end space-x-3 mt-6">
                                    <button
                                        onClick={() => {
                                            setShowRejectionModal(false);
                                            setSelectedExpense(null);
                                        }}
                                        className="px-4 py-2 border rounded-lg hover:bg-gray-50"
                                    >
                                        Close
                                    </button>
                                    <button
                                        onClick={() => {
                                            setShowRejectionModal(false);
                                            handleDeleteExpense(selectedExpense.id);
                                            setSelectedExpense(null);
                                        }}
                                        className="px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700"
                                    >
                                        Delete Expense
                                    </button>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
};

export default MyExpenses;