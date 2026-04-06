const express = require('express');
const cors = require('cors');
const swaggerUi = require('swagger-ui-express');
const swaggerSpec = require('./utils/swagger');
const errorHandler = require('./middleware/errorHandler');
const ApiResponse = require('./utils/apiResponse');

// ─── Route Imports ────────────────────────────────────────
const authRoutes = require('./routes/auth.routes');
const userRoutes = require('./routes/user.routes');
const recordRoutes = require('./routes/record.routes');
const dashboardRoutes = require('./routes/dashboard.routes');

const app = express();

// ─── Global Middleware ────────────────────────────────────
app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// ─── Swagger Documentation ───────────────────────────────
app.use('/api-docs', swaggerUi.serve, swaggerUi.setup(swaggerSpec, {
  customCss: '.swagger-ui .topbar { display: none }',
  customSiteTitle: 'Finance Dashboard API Docs',
}));

// ─── Health Check ─────────────────────────────────────────
app.get('/health', (_req, res) => {
  ApiResponse.success(res, {
    message: 'Server is running.',
    data: { status: 'healthy', timestamp: new Date().toISOString() },
  });
});

// ─── API Routes ───────────────────────────────────────────
app.use('/auth', authRoutes);
app.use('/users', userRoutes);
app.use('/records', recordRoutes);
app.use('/dashboard', dashboardRoutes);

// ─── 404 Handler ──────────────────────────────────────────
app.use((_req, res) => {
  ApiResponse.error(res, {
    statusCode: 404,
    message: 'Route not found.',
  });
});

// ─── Global Error Handler ─────────────────────────────────
app.use(errorHandler);

module.exports = app;
