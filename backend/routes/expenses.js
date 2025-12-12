// back/routes/expenses.js - UPDATED VERSION
import express from 'express';
import { switchCompanyDatabase } from '../middleware/companyAuth.js';
import authenticateToken from '../middleware/auth.js';
import multer from 'multer';
import path from 'path';
import fs from 'fs';

const router = express.Router();

// Apply middleware
router.use(switchCompanyDatabase);
router.use(authenticateToken);

// Network storage for expense receipts
const NETWORK_BASE_PATH = 'R:\\TaskTracker\\back\\uploads';
const EXPENSE_RECEIPTS_PATH = `${NETWORK_BASE_PATH}\\expense-receipts`;

// Ensure directory exists
if (!fs.existsSync(EXPENSE_RECEIPTS_PATH)) {
  try {
    fs.mkdirSync(EXPENSE_RECEIPTS_PATH, { recursive: true });
    console.log(`✅ Created network directory: ${EXPENSE_RECEIPTS_PATH}`);
  } catch (error) {
    console.error(`❌ Failed to create network directory: ${error.message}`);
    
    // Fallback to local directory
    const fallbackPath = './uploads/expense-receipts';
    if (!fs.existsSync(fallbackPath)) {
      fs.mkdirSync(fallbackPath, { recursive: true });
      console.log(`✅ Created local directory as fallback: ${fallbackPath}`);
    }
  }
}

// Configure multer for expense receipt uploads
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    // Use network path if available, otherwise fallback to local
    if (fs.existsSync(EXPENSE_RECEIPTS_PATH)) {
      cb(null, EXPENSE_RECEIPTS_PATH);
    } else {
      cb(null, './uploads/expense-receipts');
    }
  },
  filename: (req, file, cb) => {
    const timestamp = Date.now();
    const randomStr = Math.random().toString(36).substring(2, 8);
    const ext = path.extname(file.originalname).toLowerCase();
    const filename = `expense_${timestamp}_${randomStr}${ext}`;
    cb(null, filename);
  }
});

const fileFilter = (req, file, cb) => {
  const allowedMimes = {
    'image/jpeg': true,
    'image/jpg': true,
    'image/png': true,
    'image/gif': true,
    'application/pdf': true
  };
  
  if (allowedMimes[file.mimetype]) {
    cb(null, true);
  } else {
    cb(new Error('Invalid file type. Only JPEG, PNG, GIF, and PDF files are allowed.'), false);
  }
};

const upload = multer({
  storage: storage,
  fileFilter: fileFilter,
  limits: {
    fileSize: 10 * 1024 * 1024, // 10MB limit
  }
});

// Debug middleware to see what's coming in requests
router.use((req, res, next) => {
  console.log('📨 Incoming request:', {
    method: req.method,
    path: req.path,
    contentType: req.headers['content-type'],
    user: req.user ? req.user.name : 'no user'
  });
  next();
});

// Get expense summary by user (admin view)
router.get('/', async (req, res) => {
  try {
    const { status, startDate, endDate } = req.query;
    
    console.log('🔍 Getting expense summary by user with filters:', { status, startDate, endDate });
    
    let query = `
      SELECT 
        u.id as user_id,
        u.name as user_name,
        u.email as user_email,
        COUNT(e.id) as total_expenses,
        SUM(CASE WHEN e.status = 'pending' THEN e.amount ELSE 0 END) as pending_amount,
        SUM(CASE WHEN e.status = 'paid' THEN e.amount ELSE 0 END) as paid_amount,
        SUM(CASE WHEN e.status = 'rejected' THEN e.amount ELSE 0 END) as rejected_amount,
        SUM(e.amount) as total_amount,
        COUNT(CASE WHEN e.status = 'pending' THEN 1 END) as pending_count,
        COUNT(CASE WHEN e.status = 'paid' THEN 1 END) as paid_count,
        COUNT(CASE WHEN e.status = 'rejected' THEN 1 END) as rejected_count,
        COALESCE(eb.total_allocated, 0) as total_allocated,
        COALESCE(eb.total_spent, 0) as total_spent,
        COALESCE(eb.total_reimbursed, 0) as total_reimbursed,
        COALESCE(eb.current_balance, 0) as current_balance
      FROM users u
      LEFT JOIN expenses e ON u.id = e.user_id
      LEFT JOIN user_expense_balances eb ON u.id = eb.user_id
      WHERE u.status = 'active'
    `;
    
    const queryParams = [];
    
    // Apply date filters to expenses
    if (startDate && startDate.trim() !== '') {
      query += ' AND (e.expense_date IS NULL OR e.expense_date >= ?)';
      queryParams.push(startDate);
    }
    
    if (endDate && endDate.trim() !== '') {
      query += ' AND (e.expense_date IS NULL OR e.expense_date <= ?)';
      queryParams.push(endDate);
    }
    
    // Apply status filter
    if (status && status.trim() !== '' && status !== 'all') {
      query += ' AND e.status = ?';
      queryParams.push(status);
    }
    
    // Group by user
    query += ' GROUP BY u.id, u.name, u.email, eb.total_allocated, eb.total_spent, eb.total_reimbursed, eb.current_balance';
    query += ' ORDER BY total_amount DESC, u.name ASC';
    
    console.log('🔍 User summary query:', query);
    console.log('🔍 Query params:', queryParams);
    
    // Execute the query
    const [userSummaries] = await req.companyPool.execute(query, queryParams);
    
    console.log(`✅ Found ${userSummaries.length} users with expenses`);
    
    res.json({
      success: true,
      userSummaries,
      count: userSummaries.length
    });
    
  } catch (error) {
    console.error('❌ Error fetching expense summaries:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to fetch expense summaries',
      details: error.message,
      sqlMessage: error.sqlMessage
    });
  }
});


// Add this to your back/routes/expenses.js file

// Delete expense (only user can delete their own pending/rejected expenses)
router.delete('/:id', async (req, res) => {
  try {
    const { id } = req.params;
    const currentUser = req.user;
    
    console.log(`🗑️ Deleting expense: ${id}`);
    
    // Get expense details first
    const [expenses] = await req.companyPool.execute(
      'SELECT user_id, status FROM expenses WHERE id = ?',
      [id]
    );
    
    if (expenses.length === 0) {
      return res.status(404).json({
        success: false,
        error: 'Expense not found'
      });
    }
    
    const expense = expenses[0];
    
    // Check if user owns this expense or is admin
    if (currentUser.id !== expense.user_id && currentUser.role !== 'admin') {
      return res.status(403).json({
        success: false,
        error: 'You can only delete your own expenses'
      });
    }
    
    // Check if expense can be deleted (only pending or rejected)
    if (expense.status === 'paid') {
      return res.status(400).json({
        success: false,
        error: 'Paid expenses cannot be deleted'
      });
    }
    
    // Get user ID for balance update
    const userId = expense.user_id;
    
    // Delete the expense
    await req.companyPool.execute(
      'DELETE FROM expenses WHERE id = ?',
      [id]
    );
    
    // Update user expense balance
    await updateUserExpenseBalance(req.companyPool, userId);
    
    console.log(`✅ Expense ${id} deleted successfully`);
    
    res.json({
      success: true,
      message: 'Expense deleted successfully'
    });
    
  } catch (error) {
    console.error('❌ Error deleting expense:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to delete expense',
      details: error.message
    });
  }
});

// Create new expense (with or without receipt)
router.post('/', async (req, res, next) => {
  // Check content type to determine if we need multer
  const contentType = req.headers['content-type'] || '';
  
  if (contentType.includes('multipart/form-data')) {
    // Use multer for FormData with file upload
    return upload.single('receipt')(req, res, next);
  } else {
    // For JSON, just continue
    next();
  }
}, async (req, res) => {
  try {
    console.log('📝 Creating expense - Request data:', {
      body: req.body,
      hasFile: !!req.file,
      file: req.file ? req.file.filename : 'no file'
    });
    
    const {
      expense_date,
      category,
      description,
      amount
    } = req.body;
    
    const currentUser = req.user;
    
    console.log('📝 Creating expense for user:', { 
      user: currentUser.name,
      userId: currentUser.id,
      expense_date, 
      category, 
      description, 
      amount 
    });
    
    // Validate required fields
    if (!expense_date || !category || !description || !amount) {
      console.log('❌ Missing fields:', { expense_date, category, description, amount });
      return res.status(400).json({
        success: false,
        error: 'Missing required fields: expense_date, category, description, amount'
      });
    }
    
    // Validate amount
    const amountNum = parseFloat(amount);
    if (isNaN(amountNum) || amountNum <= 0) {
      return res.status(400).json({
        success: false,
        error: 'Amount must be a positive number'
      });
    }
    
    // Handle receipt file
    let receipt_url = null;
    if (req.file) {
      receipt_url = `/uploads/expense-receipts/${req.file.filename}`;
      console.log('📎 Receipt uploaded:', req.file.filename);
    }
    
    // Create expense - AUTOMATICALLY APPROVED (status = 'pending' which means ready for payment)
    const [result] = await req.companyPool.execute(`
      INSERT INTO expenses 
      (user_id, user_name, expense_date, category, description, amount, receipt_url, status)
      VALUES (?, ?, ?, ?, ?, ?, ?, 'pending')
    `, [
      currentUser.id,
      currentUser.name,
      expense_date,
      category,
      description,
      amountNum,
      receipt_url
    ]);
    
    console.log(`✅ Expense created with ID: ${result.insertId} - Auto-approved (pending payment)`);
    
    // Update user balance after creating expense
    await updateUserExpenseBalance(req.companyPool, currentUser.id);
    
    res.status(201).json({
      success: true,
      message: 'Expense submitted and approved automatically',
      expenseId: result.insertId
    });
    
  } catch (error) {
    console.error('❌ Error creating expense:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to create expense',
      details: error.message
    });
  }
});

// Get user's own expenses
router.get('/my-expenses', async (req, res) => {
  try {
    const currentUser = req.user;
    
    console.log(`📋 Fetching expenses for user: ${currentUser.id} - ${currentUser.name}`);
    
    const [expenses] = await req.companyPool.execute(`
      SELECT e.*
      FROM expenses e
      WHERE e.user_id = ?
      ORDER BY e.expense_date DESC, e.created_at DESC
    `, [currentUser.id]);
    
    // Get user balance
    const [balance] = await req.companyPool.execute(
      'SELECT * FROM user_expense_balances WHERE user_id = ?',
      [currentUser.id]
    );
    
    console.log(`✅ Found ${expenses.length} expenses for user`);
    
    res.json({
      success: true,
      expenses,
      balance: balance[0] || null,
      count: expenses.length
    });
    
  } catch (error) {
    console.error('❌ Error fetching user expenses:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to fetch expenses'
    });
  }
});

// Get detailed expenses for a specific user (when admin clicks on a user)
router.get('/user/:userId', async (req, res) => {
  try {
    const { userId } = req.params;
    const { status, startDate, endDate } = req.query;
    
    console.log(`📋 Getting detailed expenses for user: ${userId}`);
    
    let query = `
      SELECT e.*
      FROM expenses e
      WHERE e.user_id = ?
    `;
    
    const queryParams = [userId];
    
    if (status && status.trim() !== '' && status !== 'all') {
      query += ' AND e.status = ?';
      queryParams.push(status);
    }
    
    if (startDate && startDate.trim() !== '') {
      query += ' AND e.expense_date >= ?';
      queryParams.push(startDate);
    }
    
    if (endDate && endDate.trim() !== '') {
      query += ' AND e.expense_date <= ?';
      queryParams.push(endDate);
    }
    
    query += ' ORDER BY e.expense_date DESC, e.created_at DESC';
    
    const [expenses] = await req.companyPool.execute(query, queryParams);
    
    // Get user info
    const [users] = await req.companyPool.execute(
      'SELECT id, name, email FROM users WHERE id = ?',
      [userId]
    );
    
    // Get user balance
    const [balance] = await req.companyPool.execute(
      'SELECT * FROM user_expense_balances WHERE user_id = ?',
      [userId]
    );
    
    console.log(`✅ Found ${expenses.length} expenses for user ${userId}`);
    
    res.json({
      success: true,
      user: users[0] || null,
      expenses,
      balance: balance[0] || null,
      count: expenses.length
    });
    
  } catch (error) {
    console.error('❌ Error fetching user expenses:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to fetch user expenses'
    });
  }
});

// Get expense categories
router.get('/categories/list', async (req, res) => {
  try {
    const [categories] = await req.companyPool.execute(`
      SELECT * FROM expense_categories 
      WHERE is_active = TRUE 
      ORDER BY category_name
    `);
    
    console.log(`✅ Found ${categories.length} expense categories`);
    
    res.json({
      success: true,
      categories
    });
    
  } catch (error) {
    console.error('❌ Error fetching categories:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to fetch categories'
    });
  }
});

// Update expense status - CAN CHANGE FROM PAID TO REJECTED
router.put('/:id/status', async (req, res) => {
  try {
    const { id } = req.params;
    const { status, reason } = req.body;
    const currentUser = req.user;
    
    console.log(`🔄 Updating expense ${id} status to: ${status}`);
    
    // Check if user is admin
    if (currentUser.role !== 'admin') {
      return res.status(403).json({
        success: false,
        error: 'Only administrators can update expense status'
      });
    }
    
    // Validate status - only 'paid' or 'rejected' allowed
    const validStatuses = ['paid', 'rejected'];
    if (!validStatuses.includes(status)) {
      return res.status(400).json({
        success: false,
        error: `Invalid status. Must be one of: ${validStatuses.join(', ')}`
      });
    }
    
    // Get expense details first
    const [expenses] = await req.companyPool.execute(
      'SELECT user_id, status, amount FROM expenses WHERE id = ?',
      [id]
    );
    
    if (expenses.length === 0) {
      return res.status(404).json({
        success: false,
        error: 'Expense not found'
      });
    }
    
    const expense = expenses[0];
    const userId = expense.user_id;
    
    // Update expense status
    const updateQuery = `
      UPDATE expenses 
      SET status = ?, 
          reviewed_by = ?,
          reviewed_at = NOW(),
          ${status === 'rejected' && reason ? 'rejection_reason = ?,' : ''}
          ${status === 'paid' ? 'payment_date = CURDATE(),' : ''}
          ${status === 'rejected' && expense.status === 'paid' ? 'payment_date = NULL, payment_reference = NULL,' : ''}
          ${status === 'paid' && expense.status === 'rejected' ? 'rejection_reason = NULL,' : ''}
          updated_at = NOW()
      WHERE id = ?
    `;
    
    const updateParams = [
      status,
      currentUser.id,
      ...(status === 'rejected' && reason ? [reason] : []),
      id
    ];
    
    await req.companyPool.execute(updateQuery, updateParams);
    
    // Update user expense balance
    await updateUserExpenseBalance(req.companyPool, userId);
    
    console.log(`✅ Expense ${id} status updated to ${status}`);
    
    res.json({
      success: true,
      message: `Expense ${status === 'paid' ? 'paid' : 'rejected'} successfully`
    });
    
  } catch (error) {
    console.error('❌ Error updating expense status:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to update expense status'
    });
  }
});

// Allocate funds to user
router.post('/allocate', async (req, res) => {
  try {
    const { user_id, amount, purpose, reference_number, payment_method = 'bank_transfer' } = req.body;
    const currentUser = req.user;
    
    console.log(`💰 Admin allocating funds to user ${user_id}: ₹${amount}`);
    
    // Check if user is admin
    if (currentUser.role !== 'admin') {
      return res.status(403).json({
        success: false,
        error: 'Only administrators can allocate funds'
      });
    }
    
    // Validate inputs
    if (!user_id || !amount) {
      return res.status(400).json({
        success: false,
        error: 'User ID and amount are required'
      });
    }
    
    const amountNum = parseFloat(amount);
    if (isNaN(amountNum) || amountNum <= 0) {
      return res.status(400).json({
        success: false,
        error: 'Amount must be a positive number'
      });
    }
    
    // Get user info
    const [users] = await req.companyPool.execute(
      'SELECT id, name FROM users WHERE id = ? AND status = "active"',
      [user_id]
    );
    
    if (users.length === 0) {
      return res.status(404).json({
        success: false,
        error: 'User not found or inactive'
      });
    }
    
    const user = users[0];
    
    // Create allocation record
    const [allocationResult] = await req.companyPool.execute(`
      INSERT INTO expense_allocations
      (user_id, user_name, allocated_by, allocated_by_name, amount, allocation_date, 
       purpose, reference_number, payment_method, status)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, 'completed')
    `, [
      user_id,
      user.name,
      currentUser.id,
      currentUser.name,
      amountNum,
      new Date().toISOString().split('T')[0],
      purpose || 'Fund allocation',
      reference_number,
      payment_method
    ]);
    
    // Update user expense balance
    await updateUserExpenseBalance(req.companyPool, user_id);
    
    // Get updated balance
    const [balance] = await req.companyPool.execute(
      'SELECT * FROM user_expense_balances WHERE user_id = ?',
      [user_id]
    );
    
    console.log(`✅ ₹${amountNum} allocated to ${user.name}. New balance: ₹${balance[0]?.current_balance || 0}`);
    
    res.json({
      success: true,
      message: `₹${amountNum} allocated to ${user.name} successfully`,
      allocation: {
        id: allocationResult.insertId,
        user_id,
        user_name: user.name,
        amount: amountNum,
        allocation_date: new Date().toISOString().split('T')[0],
        purpose: purpose || 'Fund allocation'
      },
      balance: balance[0] || null
    });
    
  } catch (error) {
    console.error('❌ Error allocating funds:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to allocate funds',
      details: error.message
    });
  }
});

// Pay ALL user expenses - NEW ENDPOINT
router.post('/pay-all-user-expenses', async (req, res) => {
  try {
    const { user_id, payment_date, payment_reference, payment_method = 'bank_transfer', notes } = req.body;
    const currentUser = req.user;
    
    console.log(`💸 Admin paying ALL pending expenses for user ${user_id}`);
    
    // Check if user is admin
    if (currentUser.role !== 'admin') {
      return res.status(403).json({
        success: false,
        error: 'Only administrators can pay expenses'
      });
    }
    
    if (!user_id) {
      return res.status(400).json({
        success: false,
        error: 'User ID is required'
      });
    }
    
    // Get ALL pending expenses for the user
    const [expenses] = await req.companyPool.execute(`
      SELECT id, amount 
      FROM expenses 
      WHERE user_id = ? AND status = 'pending'
      ORDER BY expense_date
    `, [user_id]);
    
    const expenseIds = expenses.map(expense => expense.id);
    const totalAmount = expenses.reduce((sum, expense) => sum + parseFloat(expense.amount), 0);
    
    if (expenseIds.length === 0) {
      return res.status(400).json({
        success: false,
        error: 'No pending expenses found for this user'
      });
    }
    
    // Update ALL pending expenses to paid status
    await req.companyPool.execute(`
      UPDATE expenses 
      SET status = 'paid',
          payment_date = ?,
          payment_reference = ?,
          reviewed_by = ?,
          reviewed_at = NOW()
      WHERE user_id = ? AND status = 'pending'
    `, [
      payment_date || new Date().toISOString().split('T')[0],
      payment_reference,
      currentUser.id,
      user_id
    ]);
    
    // Create reimbursement record
    const [user] = await req.companyPool.execute(
      'SELECT name FROM users WHERE id = ?',
      [user_id]
    );
    
    const [reimbursementResult] = await req.companyPool.execute(`
      INSERT INTO expense_reimbursements
      (user_id, user_name, expense_ids, total_amount, reimbursed_by, reimbursed_by_name, 
       reimbursement_date, payment_method, reference_number, notes)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `, [
      user_id,
      user[0]?.name || 'Unknown',
      JSON.stringify(expenseIds),
      totalAmount,
      currentUser.id,
      currentUser.name,
      payment_date || new Date().toISOString().split('T')[0],
      payment_method,
      payment_reference,
      notes
    ]);
    
    // Update user expense balance
    await updateUserExpenseBalance(req.companyPool, user_id);
    
    console.log(`✅ Paid ₹${totalAmount} to user ${user_id} for ALL ${expenseIds.length} pending expenses`);
    
    res.json({
      success: true,
      message: `Paid ₹${totalAmount} for ALL ${expenseIds.length} pending expenses`,
      reimbursement: {
        id: reimbursementResult.insertId,
        total_amount: totalAmount,
        expense_count: expenseIds.length
      }
    });
    
  } catch (error) {
    console.error('❌ Error paying all user expenses:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to pay expenses',
      details: error.message
    });
  }
});

// Pay selected user expenses - BULK PAYMENT
router.post('/pay-user', async (req, res) => {
  try {
    const { user_id, expense_ids, payment_date, payment_reference, payment_method = 'bank_transfer', notes } = req.body;
    const currentUser = req.user;
    
    console.log(`💸 Admin paying selected expenses for user ${user_id}:`, expense_ids);
    
    // Check if user is admin
    if (currentUser.role !== 'admin') {
      return res.status(403).json({
        success: false,
        error: 'Only administrators can pay expenses'
      });
    }
    
    if (!user_id || !expense_ids || !Array.isArray(expense_ids) || expense_ids.length === 0) {
      return res.status(400).json({
        success: false,
        error: 'User ID and expense IDs are required'
      });
    }
    
    // Get total amount of selected expenses (only pending expenses can be paid)
    const placeholders = expense_ids.map(() => '?').join(',');
    const [expenses] = await req.companyPool.execute(`
      SELECT SUM(amount) as total_amount 
      FROM expenses 
      WHERE id IN (${placeholders}) AND status = 'pending' AND user_id = ?
    `, [...expense_ids, user_id]);
    
    const totalAmount = expenses[0]?.total_amount || 0;
    
    if (totalAmount === 0) {
      return res.status(400).json({
        success: false,
        error: 'No pending expenses found to pay'
      });
    }
    
    // Update selected expenses to paid status
    await req.companyPool.execute(`
      UPDATE expenses 
      SET status = 'paid',
          payment_date = ?,
          payment_reference = ?,
          reviewed_by = ?,
          reviewed_at = NOW()
      WHERE id IN (${placeholders})
    `, [
      payment_date || new Date().toISOString().split('T')[0],
      payment_reference,
      currentUser.id,
      ...expense_ids
    ]);
    
    // Create reimbursement record
    const [user] = await req.companyPool.execute(
      'SELECT name FROM users WHERE id = ?',
      [user_id]
    );
    
    const [reimbursementResult] = await req.companyPool.execute(`
      INSERT INTO expense_reimbursements
      (user_id, user_name, expense_ids, total_amount, reimbursed_by, reimbursed_by_name, 
       reimbursement_date, payment_method, reference_number, notes)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `, [
      user_id,
      user[0]?.name || 'Unknown',
      JSON.stringify(expense_ids),
      totalAmount,
      currentUser.id,
      currentUser.name,
      payment_date || new Date().toISOString().split('T')[0],
      payment_method,
      payment_reference,
      notes
    ]);
    
    // Update user expense balance
    await updateUserExpenseBalance(req.companyPool, user_id);
    
    console.log(`✅ Paid ₹${totalAmount} to user ${user_id} for ${expense_ids.length} expenses`);
    
    res.json({
      success: true,
      message: `₹${totalAmount} paid for ${expense_ids.length} expenses`,
      reimbursement: {
        id: reimbursementResult.insertId,
        total_amount: totalAmount,
        expense_count: expense_ids.length
      }
    });
    
  } catch (error) {
    console.error('❌ Error paying user expenses:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to pay expenses',
      details: error.message
    });
  }
});

// Get expense summary dashboard
router.get('/summary', async (req, res) => {
  try {
    const [summary] = await req.companyPool.execute(`
      SELECT 
        COUNT(DISTINCT user_id) as total_users_with_expenses,
        COUNT(*) as total_expenses,
        SUM(amount) as total_amount,
        SUM(CASE WHEN status = 'pending' THEN amount ELSE 0 END) as pending_amount,
        SUM(CASE WHEN status = 'paid' THEN amount ELSE 0 END) as paid_amount,
        SUM(CASE WHEN status = 'rejected' THEN amount ELSE 0 END) as rejected_amount,
        COUNT(CASE WHEN status = 'pending' THEN 1 END) as pending_count,
        COUNT(CASE WHEN status = 'paid' THEN 1 END) as paid_count,
        COUNT(CASE WHEN status = 'rejected' THEN 1 END) as rejected_count,
        COALESCE(SUM(eb.total_allocated), 0) as total_allocated_all_users,
        COALESCE(SUM(eb.total_spent), 0) as total_spent_all_users,
        COALESCE(SUM(eb.total_reimbursed), 0) as total_reimbursed_all_users,
        COALESCE(SUM(eb.current_balance), 0) as total_balance_all_users
      FROM expenses e
      LEFT JOIN user_expense_balances eb ON e.user_id = eb.user_id
    `);
    
    res.json({
      success: true,
      summary: summary[0] || {}
    });
    
  } catch (error) {
    console.error('❌ Error fetching expense summary:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to fetch expense summary',
      details: error.message
    });
  }
});

// Helper function to update user expense balance
async function updateUserExpenseBalance(pool, userId) {
  try {
    // Get total allocated (completed allocations)
    const [allocatedResult] = await pool.execute(`
      SELECT COALESCE(SUM(amount), 0) as total_allocated
      FROM expense_allocations 
      WHERE user_id = ? AND status = 'completed'
    `, [userId]);
    
    const totalAllocated = parseFloat(allocatedResult[0].total_allocated);
    
    // Get total spent (pending + paid expenses) and total reimbursed
    const [spentResult] = await pool.execute(`
      SELECT 
        COALESCE(SUM(CASE WHEN status IN ('pending', 'paid') THEN amount ELSE 0 END), 0) as total_spent,
        COALESCE(SUM(CASE WHEN status = 'paid' THEN amount ELSE 0 END), 0) as total_reimbursed
      FROM expenses 
      WHERE user_id = ?
    `, [userId]);
    
    const totalSpent = parseFloat(spentResult[0].total_spent);
    const totalReimbursed = parseFloat(spentResult[0].total_reimbursed);
    
    // Current balance = Total allocated - Total spent
    const currentBalance = totalAllocated - totalSpent;
    
    // Get user info
    const [users] = await pool.execute(
      'SELECT name FROM users WHERE id = ?',
      [userId]
    );
    
    const userName = users.length > 0 ? users[0].name : 'Unknown';
    
    // Initialize or update user expense balance
    const [existingBalance] = await pool.execute(
      'SELECT id FROM user_expense_balances WHERE user_id = ?',
      [userId]
    );
    
    if (existingBalance.length === 0) {
      // Insert new balance record
      await pool.execute(`
        INSERT INTO user_expense_balances 
        (user_id, user_name, total_allocated, total_spent, total_reimbursed, current_balance, updated_at)
        VALUES (?, ?, ?, ?, ?, ?, NOW())
      `, [userId, userName, totalAllocated, totalSpent, totalReimbursed, currentBalance]);
    } else {
      // Update existing balance record
      await pool.execute(`
        UPDATE user_expense_balances 
        SET total_allocated = ?,
            total_spent = ?,
            total_reimbursed = ?,
            current_balance = ?,
            updated_at = NOW()
        WHERE user_id = ?
      `, [totalAllocated, totalSpent, totalReimbursed, currentBalance, userId]);
    }
    
    console.log(`✅ Updated balance for user ${userId}:`, {
      totalAllocated,
      totalSpent,
      totalReimbursed,
      currentBalance
    });
    
  } catch (error) {
    console.error('❌ Error updating user expense balance:', error);
    throw error;
  }
}

export default router;