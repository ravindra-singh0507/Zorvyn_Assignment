const dashboardService = require('../services/dashboard.service');
const ApiResponse = require('../utils/apiResponse');

class DashboardController {
  /**
   * GET /dashboard/summary
   * Financial summary: income, expenses, net balance.
   */
  async getSummary(_req, res, next) {
    try {
      const summary = await dashboardService.getSummary();
      return ApiResponse.success(res, {
        message: 'Dashboard summary retrieved successfully.',
        data: summary,
      });
    } catch (error) {
      next(error);
    }
  }

  /**
   * GET /dashboard/category-breakdown
   * Totals grouped by category.
   */
  async getCategoryBreakdown(_req, res, next) {
    try {
      const breakdown = await dashboardService.getCategoryBreakdown();
      return ApiResponse.success(res, {
        message: 'Category breakdown retrieved successfully.',
        data: breakdown,
      });
    } catch (error) {
      next(error);
    }
  }

  /**
   * GET /dashboard/trends
   * Monthly aggregation.
   */
  async getTrends(_req, res, next) {
    try {
      const trends = await dashboardService.getTrends();
      return ApiResponse.success(res, {
        message: 'Trends retrieved successfully.',
        data: trends,
      });
    } catch (error) {
      next(error);
    }
  }

  /**
   * GET /dashboard/recent
   * Last 5 records.
   */
  async getRecent(_req, res, next) {
    try {
      const records = await dashboardService.getRecentRecords();
      return ApiResponse.success(res, {
        message: 'Recent records retrieved successfully.',
        data: records,
      });
    } catch (error) {
      next(error);
    }
  }
}

module.exports = new DashboardController();
