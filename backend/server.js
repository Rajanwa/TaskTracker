// In back/server.js, update the import section:
import express from 'express';
import mysql from 'mysql2/promise';
import { initializeDatabase } from './utils/databaseInitializer.js';
import cors from 'cors';
import path from 'path';
import { fileURLToPath } from 'url';
import fs from 'fs';
import dotenv from 'dotenv';

// Load environment variables
dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

import userRoutes from './routes/users.js';
import authRoutes from './routes/auth.js';
import apiRoutes from './routes/api.js';
import companyRoutes from './routes/company.js';
import simpleExpenseRoutes from './routes/simpleExpenses.js';
import expenseRoutes from './routes/expenses.js';
import documentRoutes from './routes/documents.js';
import invitationRoutes from './routes/invitations.js';
const standalonePasswordResetRoutes = (await import('./routes/standalone-password-reset.js')).default;
import invitationRegisterRoutes from './routes/invitation-register.js';
import workPanelRoutes from './routes/workPanel.js';
import taskReassignmentRoutes from './routes/taskReassignment.js';
import userActivityRoutes from './routes/userActivity.js';
import simpleActivityRoutes from './routes/simpleActivity.js';
import notesRoutes from './routes/notes.js';
import { taskScheduler } from './services/taskScheduler.js';


// Initialize express app
const app = express();
const PORT = process.env.PORT || 3001;

// Network storage configuration
const NETWORK_BASE_PATH = 'R:\\TaskTracker\\back\\uploads';
const UPLOADS_BASE_URL = '/uploads';

// Enhanced CORS configuration for production
const allowedOrigins = [
  'http://tasktracker.claud',
  'http://localhost:5173',
  'http://localhost:5174',
  'http://localhost:3002'
];

app.use(cors({
  origin: function (origin, callback) {
    // Allow requests with no origin (like mobile apps or curl requests)
    if (!origin) return callback(null, true);

    if (allowedOrigins.indexOf(origin) === -1) {
      const msg = `The CORS policy for this site does not allow access from the specified Origin: ${origin}`;
      return callback(new Error(msg), false);
    }
    return callback(null, true);
  },
  credentials: true,
  methods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS', 'PATCH'],
  allowedHeaders: [
    'Content-Type', 
    'Authorization', 
    'X-Company-Database', 
    'X-Company-Token', 
    'X-Company-ID',
    'X-Requested-With'
  ]
}));

app.use(express.json({ limit: '50mb' }));
app.use(express.urlencoded({ extended: true, limit: '50mb' }));

// Create network upload directories if they don't exist
const createNetworkDirectories = () => {
  const directories = [
    NETWORK_BASE_PATH,
    `${NETWORK_BASE_PATH}\\documents`,
    `${NETWORK_BASE_PATH}\\work-panel`,
    `${NETWORK_BASE_PATH}\\profile-photos`,
    `${NETWORK_BASE_PATH}\\reports`,
    `${NETWORK_BASE_PATH}\\expense-receipts`,
    `${NETWORK_BASE_PATH}\\image-processing`,
    `${NETWORK_BASE_PATH}\\image-processing\\temp`,
    `${NETWORK_BASE_PATH}\\image-processing\\processed`,
    `${NETWORK_BASE_PATH}\\image-processing\\shaped-images`
  ];

  directories.forEach(dir => {
    if (!fs.existsSync(dir)) {
      try {
        fs.mkdirSync(dir, { recursive: true });
        console.log(`✅ Created network directory: ${dir}`);
      } catch (error) {
        console.error(`❌ Failed to create network directory ${dir}:`, error.message);

        // Fallback to local directories
        const localDir = dir.replace(NETWORK_BASE_PATH, './uploads');
        if (!fs.existsSync(localDir)) {
          fs.mkdirSync(localDir, { recursive: true });
          console.log(`✅ Created local directory as fallback: ${localDir}`);
        }
      }
    }
  });
};

// Create directories on server start
createNetworkDirectories();

// Serve static files from network location with fallback
const serveStaticFromNetwork = (networkPath, urlPath, fallbackPath = null) => {
  console.log(`🌐 Serving static files from: ${networkPath} at URL: ${urlPath}`);

  if (fs.existsSync(networkPath)) {
    console.log(`✅ Network path exists: ${networkPath}`);
    return express.static(networkPath);
  } else {
    console.warn(`⚠️ Network path not found: ${networkPath}`);
    if (fallbackPath && fs.existsSync(fallbackPath)) {
      console.log(`🔄 Falling back to: ${fallbackPath}`);
      return express.static(fallbackPath);
    }
    console.error(`❌ No fallback path available for: ${networkPath}`);
    return (req, res, next) => next(); // Skip if no path available
  }
};

// Serve uploads from network location with fallback
app.use('/uploads/documents', serveStaticFromNetwork(
  `${NETWORK_BASE_PATH}\\documents`,
  '/uploads/documents',
  './uploads/documents'
));

app.use('/uploads/work-panel', serveStaticFromNetwork(
  `${NETWORK_BASE_PATH}\\work-panel`,
  '/uploads/work-panel',
  './uploads/work-panel'
));

app.use('/uploads/profile-photos', serveStaticFromNetwork(
  `${NETWORK_BASE_PATH}\\profile-photos`,
  '/uploads/profile-photos',
  './uploads/profile-photos'
));

app.use('/uploads/expense-receipts', serveStaticFromNetwork(
  `${NETWORK_BASE_PATH}\\expense-receipts`,
  '/uploads/expense-receipts',
  './uploads/expense-receipts'
));

app.use('/uploads/image-processing', serveStaticFromNetwork(
  `${NETWORK_BASE_PATH}\\image-processing`,
  '/uploads/image-processing',
  './uploads/image-processing'
));

app.use('/uploads/image-processing/shaped-images', serveStaticFromNetwork(
  `${NETWORK_BASE_PATH}\\image-processing\\shaped-images`,
  '/uploads/image-processing/shaped-images',
  './uploads/image-processing/shaped-images'
));

app.use('/reports', serveStaticFromNetwork(
  `${NETWORK_BASE_PATH}\\reports`,
  '/reports',
  './reports'
));

// Database initialization with production config
initializeDatabase().then(() => {
  console.log('✅ Database initialization completed on server startup');
}).catch(error => {
  console.error('❌ Database initialization failed on startup:', error.message);
});

// Import and use image processing routes

// Routes
// Routes that don't need company database middleware
app.use('/api/standalone-password', standalonePasswordResetRoutes);

// Routes that need company database middleware
app.use('/api/invitation', invitationRegisterRoutes);
app.use('/api/invitations', invitationRoutes);
app.use('/api/documents', documentRoutes);
app.use('/api/auth', authRoutes);
app.use('/api/expenses', expenseRoutes);
app.use('/api/company', companyRoutes);
app.use('/api/work-panel', workPanelRoutes);
app.use('/api', apiRoutes);
app.use('/api/simple-expenses', simpleExpenseRoutes);
app.use('/api/notes', notesRoutes);
app.use('/api/users', userRoutes);
app.use('/api/user-activity', userActivityRoutes);
app.use('/api/simple-activity', simpleActivityRoutes);
app.use('/api/reassignment', taskReassignmentRoutes);


// Add this test endpoint to verify expense routes
app.get('/debug/expense-routes', (req, res) => {
  res.json({
    routes: [
      'GET /api/expenses',
      'GET /api/expenses/summary',
      'POST /api/expenses',
      'GET /api/expenses/:id',
      'PUT /api/expenses/:id/status',
      'PUT /api/expenses/:id/pay',
      'POST /api/expenses/batch-pay',
      'DELETE /api/expenses/:id',
      'GET /api/expenses/categories/list'
    ]
  });
});


// Add this debug endpoint to server.js
app.post('/debug/test-password-reset', async (req, res) => {
  try {
    console.log('🔍 Debug - Request body:', req.body);
    console.log('🔍 Debug - Request headers:', req.headers);
    
    const { email, companyDatabase } = req.body;
    
    // Test database connection
    const mysql = require('mysql2/promise');
    const pool = mysql.createPool({
      host: process.env.DB_HOST || 'localhost',
      user: process.env.DB_USER || 'root',
      password: process.env.DB_PASSWORD || '123',
      database: companyDatabase,
      connectionLimit: 5,
    });
    
    // Test connection
    const [test] = await pool.execute('SELECT 1 as test');
    console.log('✅ Database connection test successful:', test);
    
    // Check if users table exists
    const [tables] = await pool.execute(
      `SELECT TABLE_NAME FROM INFORMATION_SCHEMA.TABLES 
       WHERE TABLE_SCHEMA = ? AND TABLE_NAME = 'users'`,
      [companyDatabase]
    );
    console.log('📊 Users table exists:', tables.length > 0);
    
    // Check if user exists
    const [users] = await pool.execute(
      'SELECT id, name, email FROM users WHERE email = ?',
      [email]
    );
    console.log('👤 User found:', users.length > 0);
    
    await pool.end();
    
    res.json({
      success: true,
      database: companyDatabase,
      connection: 'success',
      usersTable: tables.length > 0,
      userExists: users.length > 0,
      user: users[0] || null,
      requestBody: req.body
    });
    
  } catch (error) {
    console.error('❌ Debug error:', error);
    res.status(500).json({
      success: false,
      error: error.message,
      stack: error.stack
    });
  }
});
// Health check endpoint
app.get('/health', (req, res) => {
  const storageStats = {
    network_base: NETWORK_BASE_PATH,
    directories: {
      documents: fs.existsSync(`${NETWORK_BASE_PATH}\\documents`),
      image_processing: fs.existsSync(`${NETWORK_BASE_PATH}\\image-processing`),
      shaped_images: fs.existsSync(`${NETWORK_BASE_PATH}\\image-processing\\shaped-images`),
      work_panel: fs.existsSync(`${NETWORK_BASE_PATH}\\work-panel`),
      profile_photos: fs.existsSync(`${NETWORK_BASE_PATH}\\profile-photos`),
      reports: fs.existsSync(`${NETWORK_BASE_PATH}\\reports`)
    }
  };
  
  res.json({
    status: 'OK',
    timestamp: new Date().toISOString(),
    service: 'TaskMaster Backend',
    version: '1.0.0',
    environment: process.env.NODE_ENV || 'development',
    database: {
      host: process.env.DB_HOST,
      connected: true
    },
    storage: storageStats,
    image_processing: {
      available: true,
      endpoints: [
        '/api/image-processing/health',
        '/api/image-processing/test-sharp',
        '/api/image-processing/test-shape-simple',
        '/api/image-processing/test-upload',
        '/api/image-processing/process-with-shape',
        '/api/image-processing/test-all-shapes'
      ]
    }
  });
});

// Network storage utility endpoints
app.get('/storage/info', (req, res) => {
  try {
    const info = {
      network_base_path: NETWORK_BASE_PATH,
      base_url: UPLOADS_BASE_URL,
      directories: {
        documents: {
          path: `${NETWORK_BASE_PATH}\\documents`,
          url: `${UPLOADS_BASE_URL}/documents`,
          exists: fs.existsSync(`${NETWORK_BASE_PATH}\\documents`),
          stats: fs.existsSync(`${NETWORK_BASE_PATH}\\documents`) ?
            fs.statSync(`${NETWORK_BASE_PATH}\\documents`) : null
        },
        image_processing: {
          path: `${NETWORK_BASE_PATH}\\image-processing`,
          url: `${UPLOADS_BASE_URL}/image-processing`,
          exists: fs.existsSync(`${NETWORK_BASE_PATH}\\image-processing`),
          stats: fs.existsSync(`${NETWORK_BASE_PATH}\\image-processing`) ?
            fs.statSync(`${NETWORK_BASE_PATH}\\image-processing`) : null
        },
        shaped_images: {
          path: `${NETWORK_BASE_PATH}\\image-processing\\shaped-images`,
          url: `${UPLOADS_BASE_URL}/image-processing/shaped-images`,
          exists: fs.existsSync(`${NETWORK_BASE_PATH}\\image-processing\\shaped-images`),
          stats: fs.existsSync(`${NETWORK_BASE_PATH}\\image-processing\\shaped-images`) ?
            fs.statSync(`${NETWORK_BASE_PATH}\\image-processing\\shaped-images`) : null
        },
        work_panel: {
          path: `${NETWORK_BASE_PATH}\\work-panel`,
          url: `${UPLOADS_BASE_URL}/work-panel`,
          exists: fs.existsSync(`${NETWORK_BASE_PATH}\\work-panel`),
          stats: fs.existsSync(`${NETWORK_BASE_PATH}\\work-panel`) ?
            fs.statSync(`${NETWORK_BASE_PATH}\\work-panel`) : null
        },
        profile_photos: {
          path: `${NETWORK_BASE_PATH}\\profile-photos`,
          url: `${UPLOADS_BASE_URL}/profile-photos`,
          exists: fs.existsSync(`${NETWORK_BASE_PATH}\\profile-photos`),
          stats: fs.existsSync(`${NETWORK_BASE_PATH}\\profile-photos`) ?
            fs.statSync(`${NETWORK_BASE_PATH}\\profile-photos`) : null
        },
        reports: {
          path: `${NETWORK_BASE_PATH}\\reports`,
          url: '/reports',
          exists: fs.existsSync(`${NETWORK_BASE_PATH}\\reports`),
          stats: fs.existsSync(`${NETWORK_BASE_PATH}\\reports`) ?
            fs.statSync(`${NETWORK_BASE_PATH}\\reports`) : null
        }
      }
    };

    res.json({
      success: true,
      storage: info,
      timestamp: new Date().toISOString()
    });
  } catch (error) {
    console.error('❌ Error getting storage info:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to get storage info',
      details: error.message
    });
  }
});

// Add this endpoint to get all parties from ALL sources
app.get('/api/all-parties', async (req, res) => {
  try {
    const companyDatabase = req.headers['x-company-database'];

    if (!companyDatabase) {
      return res.status(400).json({ error: 'Company database not specified' });
    }

    const testPool = mysql.createPool({
      host: 'localhost',
      user: 'root',
      password: '123',
      database: companyDatabase,
      connectionLimit: 5
    });

    // Get parties from multiple sources
    const [notesParties] = await testPool.execute(`
        SELECT DISTINCT party_name as name, 'note' as source
        FROM notes 
        WHERE party_name IS NOT NULL AND party_name != ''
      `);

    const [taskParties] = await testPool.execute(`
        SELECT DISTINCT party_name as name, 'task' as source
        FROM tasks 
        WHERE party_name IS NOT NULL AND party_name != ''
      `);

    // Get from work panel tables
    const [wpParties] = await testPool.execute(`
        SELECT DISTINCT client_name as name, 'proprietorship' as source
        FROM \`proprietorship\`
        WHERE client_name IS NOT NULL AND client_name != ''
        
        UNION ALL
        
        SELECT DISTINCT entity_name as name, 'proprietorship_entity' as source
        FROM \`proprietorship\`
        WHERE entity_name IS NOT NULL AND entity_name != ''
        
        UNION ALL
        
        SELECT DISTINCT name, 'firm' as source
        FROM \`firm\`
        WHERE name IS NOT NULL AND name != ''
        
        UNION ALL
        
        SELECT DISTINCT name, 'company' as source
        FROM \`company\`
        WHERE name IS NOT NULL AND name != ''
        
        UNION ALL
        
        SELECT DISTINCT name, 'individual' as source
        FROM \`individual\`
        WHERE name IS NOT NULL AND name != ''
        
        UNION ALL
        
        SELECT DISTINCT name, 'huf' as source
        FROM \`huf\`
        WHERE name IS NOT NULL AND name != ''
      `);

    await testPool.end();

    // Combine all parties
    const allParties = [...notesParties, ...taskParties, ...wpParties];
    const uniqueParties = [...new Set(allParties.map(p => p.name))].sort();

    res.json({
      success: true,
      parties: uniqueParties,
      sources: {
        notes: notesParties.length,
        tasks: taskParties.length,
        workPanel: wpParties.length,
        total: uniqueParties.length
      },
      count: uniqueParties.length
    });

  } catch (error) {
    console.error('❌ Error fetching all parties:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to fetch parties',
      details: error.message
    });
  }
});

// Test network storage endpoint
app.post('/storage/test', (req, res) => {
  try {
    const { filename, content } = req.body;
    const testFilePath = `${NETWORK_BASE_PATH}\\image-processing\\test_${Date.now()}.txt`;

    // Ensure directory exists
    const dir = path.dirname(testFilePath);
    if (!fs.existsSync(dir)) {
      fs.mkdirSync(dir, { recursive: true });
    }

    fs.writeFileSync(testFilePath, content || 'Test file content');

    const exists = fs.existsSync(testFilePath);
    let stats = null;
    if (exists) {
      stats = fs.statSync(testFilePath);
      fs.unlinkSync(testFilePath);
    }

    res.json({
      success: true,
      test_file: {
        path: testFilePath,
        created: exists,
        deleted: true,
        stats: stats
      },
      message: 'Network storage test completed successfully'
    });
  } catch (error) {
    console.error('❌ Network storage test failed:', error);
    res.status(500).json({
      success: false,
      error: 'Network storage test failed',
      details: error.message
    });
  }
});

// Email configuration test endpoint
app.get('/test-email', async (req, res) => {
  try {
    const { verifyEmailConfig } = await import('./utils/emailService.js');
    const isConfigured = await verifyEmailConfig();

    res.json({
      status: isConfigured ? 'configured' : 'not_configured',
      message: isConfigured ? 'Email service is properly configured' : 'Email service is not configured',
      timestamp: new Date().toISOString()
    });
  } catch (error) {
    res.status(500).json({
      status: 'error',
      message: 'Email service configuration check failed',
      error: error.message
    });
  }
});

// Root route
app.get('/', (req, res) => {
  res.json({
    message: 'TaskMaster Backend Server is running!',
    version: '1.0.0',
    timestamp: new Date().toISOString(),
    storage: {
      base_path: NETWORK_BASE_PATH,
      base_url: UPLOADS_BASE_URL,
      endpoints: {
        storage_info: '/storage/info',
        storage_test: '/storage/test'
      }
    },
    image_processing: {
      endpoints: {
        health: '/api/image-processing/health',
        test_sharp: '/api/image-processing/test-sharp',
        test_upload: '/api/image-processing/test-upload',
        process_shape: '/api/image-processing/process-with-shape',
        test_all_shapes: '/api/image-processing/test-all-shapes'
      }
    },
    endpoints: {
      health: '/health',
      auth: '/api/auth',
      company: '/api/company',
      api: '/api',
      documents: '/api/documents',
      invitations: '/api/invitations',
      work_panel: '/api/work-panel',
      notes: '/api/notes',
      reassignment: '/api/reassignment'
    }
  });
});

// Error handling middleware
app.use((err, req, res, next) => {
  console.error('❌ Server Error:', err.stack);
  res.status(500).json({
    error: 'Internal Server Error',
    message: process.env.NODE_ENV === 'development' ? err.message : 'Something went wrong!',
    ...(process.env.NODE_ENV === 'development' && { stack: err.stack })
  });
});

// 404 handler
app.use('*', (req, res) => {
  res.status(404).json({
    error: 'Endpoint not found',
    message: `The requested endpoint ${req.originalUrl} does not exist.`,
    available_endpoints: [
      '/health',
      '/api/health',
      '/api/image-processing/health',
      '/api/image-processing/test-sharp',
      '/api/auth/login',
      '/api/company/list',
      '/api/expenses',
      '/api/notes'
    ]
  });
});

// Start server
app.listen(PORT, () => {
  console.log(`
🚀 Backend server running on http://localhost:${PORT}
🌐 Network storage configured at: ${NETWORK_BASE_PATH}
🖼️ Image processing available at: /api/image-processing/
📁 Document uploads served from: ${NETWORK_BASE_PATH}\\documents
📁 Image processing uploads: ${NETWORK_BASE_PATH}\\image-processing
📁 Shaped images: ${NETWORK_BASE_PATH}\\image-processing\\shaped-images
📁 Work panel uploads served from: ${NETWORK_BASE_PATH}\\work-panel
📁 Profile photos served from: ${NETWORK_BASE_PATH}\\profile-photos
📊 Reports served from: ${NETWORK_BASE_PATH}\\reports
📧 Email configuration: ${process.env.SMTP_USER ? 'Enabled' : 'Disabled (configure SMTP)'}
🔧 Environment: ${process.env.NODE_ENV || 'development'}
  `);

  // Start the task scheduler (includes MIS reminders and daily reports)
  taskScheduler.start();
});

// Graceful shutdown handlers
process.on('SIGINT', () => {
  console.log('🛑 Shutting down server gracefully...');
  taskScheduler.stop();
  console.log('✅ Task scheduler stopped');
  process.exit(0);
});

process.on('SIGTERM', () => {
  console.log('🛑 Shutting down server gracefully...');
  taskScheduler.stop();
  console.log('✅ Task scheduler stopped');
  process.exit(0);
});

export default app;