import express from 'express';
import bcrypt from 'bcryptjs';
import { switchCompanyDatabase } from '../middleware/companyAuth.js';
import authenticateToken from '../middleware/auth.js';

const router = express.Router();

// Apply middleware to all routes
router.use(switchCompanyDatabase);
router.use(authenticateToken);

// Reset user password (Admin only)
router.put('/:id/reset-password', async (req, res) => {
  try {
    const { id } = req.params;
    const { newPassword } = req.body;
    const currentUser = req.user;

    console.log(`🔐 Password reset request for user ${id} by ${currentUser.name}`);

    // Check if current user is admin
    if (currentUser.role !== 'admin') {
      return res.status(403).json({ 
        error: 'Only administrators can reset passwords' 
      });
    }

    // Validate password
    if (!newPassword || newPassword.length < 6) {
      return res.status(400).json({ 
        error: 'Password must be at least 6 characters long' 
      });
    }

    // Check if user exists
    const [users] = await req.companyPool.execute(
      'SELECT id, name, email FROM users WHERE id = ?',
      [id]
    );

    if (users.length === 0) {
      return res.status(404).json({ error: 'User not found' });
    }

    const targetUser = users[0];

    // Hash the new password
    const saltRounds = 10;
    const hashedPassword = await bcrypt.hash(newPassword, saltRounds);

    // Update password in database
    await req.companyPool.execute(
      'UPDATE users SET password = ?, updatedAt = NOW() WHERE id = ?',
      [hashedPassword, id]
    );

    console.log(`✅ Password reset successfully for user: ${targetUser.name}`);

    res.json({
      success: true,
      message: 'Password reset successfully',
      userId: id,
      userName: targetUser.name,
      userEmail: targetUser.email,
      resetBy: currentUser.name,
      timestamp: new Date().toISOString()
    });

  } catch (error) {
    console.error('❌ Error resetting password:', error);
    res.status(500).json({ 
      success: false,
      error: 'Failed to reset password',
      details: error.message,
      code: error.code
    });
  }
});

// Add this route to back/routes/users.js

// Delete user (Admin only)
router.delete('/:id', async (req, res) => {
  try {
    const { id } = req.params;
    const currentUser = req.user;

    console.log(`🗑️ Delete user request for ${id} by ${currentUser.name}`);

    // Check if current user is admin
    if (currentUser.role !== 'admin') {
      return res.status(403).json({ 
        success: false,
        error: 'Only administrators can delete users' 
      });
    }

    // Prevent self-deletion
    if (id === currentUser.id.toString()) {
      return res.status(400).json({ 
        success: false,
        error: 'Cannot delete your own account' 
      });
    }

    // Check if user exists
    const [users] = await req.companyPool.execute(
      'SELECT id, name FROM users WHERE id = ?',
      [id]
    );

    if (users.length === 0) {
      return res.status(404).json({ 
        success: false,
        error: 'User not found' 
      });
    }

    const targetUser = users[0];

    // Delete user from database
    await req.companyPool.execute('DELETE FROM users WHERE id = ?', [id]);

    console.log(`✅ User deleted: ${targetUser.name} (ID: ${targetUser.id}) by ${currentUser.name}`);

    res.json({
      success: true,
      message: 'User deleted successfully',
      deletedUserId: id,
      deletedUserName: targetUser.name,
      deletedBy: currentUser.name,
      timestamp: new Date().toISOString()
    });

  } catch (error) {
    console.error('❌ Error deleting user:', error);
    res.status(500).json({ 
      success: false,
      error: 'Failed to delete user',
      details: error.message,
      code: error.code
    });
  }
});


// Update user status (Admin only)
router.put('/:id/status', async (req, res) => {
  try {
    const { id } = req.params;
    const { status } = req.body;
    const currentUser = req.user;

    console.log(`🔄 Status update request for user ${id} by ${currentUser.name}`);

    // Check if current user is admin
    if (currentUser.role !== 'admin') {
      return res.status(403).json({ 
        success: false,
        error: 'Only administrators can update user status' 
      });
    }

    // Validate status
    if (!status || !['active', 'inactive'].includes(status)) {
      return res.status(400).json({ 
        success: false,
        error: 'Invalid status value. Must be "active" or "inactive"' 
      });
    }

    // Prevent self-status change
    if (id === currentUser.id.toString()) {
      return res.status(400).json({ 
        success: false,
        error: 'Cannot change your own status' 
      });
    }

    // Check if user exists
    const [users] = await req.companyPool.execute(
      'SELECT id, name FROM users WHERE id = ?',
      [id]
    );

    if (users.length === 0) {
      return res.status(404).json({ 
        success: false,
        error: 'User not found' 
      });
    }

    const targetUser = users[0];

    // Update user status
    await req.companyPool.execute(
      'UPDATE users SET status = ?, updatedAt = NOW() WHERE id = ?',
      [status, id]
    );

    console.log(`✅ User status updated: ${targetUser.name} -> ${status}`);

    res.json({
      success: true,
      message: 'User status updated successfully',
      userId: id,
      userName: targetUser.name,
      newStatus: status,
      updatedBy: currentUser.name,
      timestamp: new Date().toISOString()
    });

  } catch (error) {
    console.error('❌ Error updating user status:', error);
    res.status(500).json({ 
      success: false,
      error: 'Failed to update user status',
      details: error.message
    });
  }
});

// Update user role (Admin only)
router.put('/:id/role', async (req, res) => {
  try {
    const { id } = req.params;
    const { role } = req.body;
    const currentUser = req.user;

    console.log(`👑 Role update request for user ${id} by ${currentUser.name}`);

    // Check if current user is admin
    if (currentUser.role !== 'admin') {
      return res.status(403).json({ 
        success: false,
        error: 'Only administrators can update user roles' 
      });
    }

    // Validate role
    if (!role || !['admin', 'user'].includes(role)) {
      return res.status(400).json({ 
        success: false,
        error: 'Invalid role value. Must be "admin" or "user"' 
      });
    }

    // Prevent self-role change
    if (id === currentUser.id.toString()) {
      return res.status(400).json({ 
        success: false,
        error: 'Cannot change your own role' 
      });
    }

    // Check if user exists
    const [users] = await req.companyPool.execute(
      'SELECT id, name FROM users WHERE id = ?',
      [id]
    );

    if (users.length === 0) {
      return res.status(404).json({ 
        success: false,
        error: 'User not found' 
      });
    }

    const targetUser = users[0];

    // Update user role
    await req.companyPool.execute(
      'UPDATE users SET role = ?, updatedAt = NOW() WHERE id = ?',
      [role, id]
    );

    console.log(`✅ User role updated: ${targetUser.name} -> ${role}`);

    res.json({
      success: true,
      message: 'User role updated successfully',
      userId: id,
      userName: targetUser.name,
      newRole: role,
      updatedBy: currentUser.name,
      timestamp: new Date().toISOString()
    });

  } catch (error) {
    console.error('❌ Error updating user role:', error);
    res.status(500).json({ 
      success: false,
      error: 'Failed to update user role',
      details: error.message
    });
  }
});

export default router;