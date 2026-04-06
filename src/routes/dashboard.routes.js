const { Router } = require('express');
const dashboardController = require('../controllers/dashboard.controller');
const authenticate = require('../middleware/authenticate');
const authorize = require('../middleware/authorize');
const { ROLES } = require('../utils/constants');

const router = Router();

// All dashboard routes require authentication - accessible to all roles
router.use(authenticate, authorize(ROLES.VIEWER, ROLES.ANALYST, ROLES.ADMIN));

/**
 * @swagger
 * tags:
 *   name: Dashboard
 *   description: Dashboard analytics endpoints
 */

/**
 * @swagger
 * /dashboard/summary:
 *   get:
 *     summary: Get financial summary (total income, expenses, net balance)
 *     tags: [Dashboard]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: Summary retrieved successfully
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success:
 *                   type: boolean
 *                 data:
 *                   type: object
 *                   properties:
 *                     totalIncome:
 *                       type: number
 *                       example: 50000
 *                     totalExpenses:
 *                       type: number
 *                       example: 30000
 *                     netBalance:
 *                       type: number
 *                       example: 20000
 *                     totalIncomeRecords:
 *                       type: integer
 *                     totalExpenseRecords:
 *                       type: integer
 */
router.get('/summary', dashboardController.getSummary);

/**
 * @swagger
 * /dashboard/category-breakdown:
 *   get:
 *     summary: Get totals grouped by category
 *     tags: [Dashboard]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: Category breakdown retrieved
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success:
 *                   type: boolean
 *                 data:
 *                   type: array
 *                   items:
 *                     type: object
 *                     properties:
 *                       category:
 *                         type: string
 *                       type:
 *                         type: string
 *                         enum: [INCOME, EXPENSE]
 *                       totalAmount:
 *                         type: number
 *                       count:
 *                         type: integer
 */
router.get('/category-breakdown', dashboardController.getCategoryBreakdown);

/**
 * @swagger
 * /dashboard/trends:
 *   get:
 *     summary: Get monthly aggregation trends
 *     tags: [Dashboard]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: Trends data retrieved
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success:
 *                   type: boolean
 *                 data:
 *                   type: array
 *                   items:
 *                     type: object
 *                     properties:
 *                       month:
 *                         type: string
 *                         example: "2024-01"
 *                       type:
 *                         type: string
 *                       totalAmount:
 *                         type: number
 *                       count:
 *                         type: integer
 */
router.get('/trends', dashboardController.getTrends);

/**
 * @swagger
 * /dashboard/recent:
 *   get:
 *     summary: Get last 5 financial records
 *     tags: [Dashboard]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: Recent records retrieved
 */
router.get('/recent', dashboardController.getRecent);

module.exports = router;
