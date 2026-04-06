const recordService = require('../services/record.service');
const ApiResponse = require('../utils/apiResponse');

class RecordController {
  /**
   * POST /records
   * Create a new financial record (admin only).
   */
  async create(req, res, next) {
    try {
      const record = await recordService.createRecord(req.body);
      return ApiResponse.success(res, {
        statusCode: 201,
        message: 'Financial record created successfully.',
        data: record,
      });
    } catch (error) {
      next(error);
    }
  }

  /**
   * GET /records
   * List records with pagination, search, and filtering (analyst/admin).
   */
  async getAll(req, res, next) {
    try {
      const { page, limit, q, type, category, startDate, endDate } = req.query;

      const result = await recordService.getRecords({
        page: parseInt(page, 10) || 1,
        limit: parseInt(limit, 10) || 10,
        q,
        type,
        category,
        startDate,
        endDate,
      });

      return ApiResponse.paginated(res, {
        data: result.records,
        total: result.total,
        page: result.page,
        totalPages: result.totalPages,
        message: 'Financial records retrieved successfully.',
      });
    } catch (error) {
      next(error);
    }
  }

  /**
   * GET /records/:id
   * Get a single record (analyst/admin).
   */
  async getById(req, res, next) {
    try {
      const record = await recordService.getRecordById(req.params.id);
      return ApiResponse.success(res, {
        message: 'Financial record retrieved successfully.',
        data: record,
      });
    } catch (error) {
      next(error);
    }
  }

  /**
   * PATCH /records/:id
   * Update a record (admin only).
   */
  async update(req, res, next) {
    try {
      const record = await recordService.updateRecord(req.params.id, req.body);
      return ApiResponse.success(res, {
        message: 'Financial record updated successfully.',
        data: record,
      });
    } catch (error) {
      next(error);
    }
  }

  /**
   * DELETE /records/:id
   * Delete a record (admin only).
   */
  async remove(req, res, next) {
    try {
      await recordService.deleteRecord(req.params.id);
      return ApiResponse.success(res, {
        message: 'Financial record deleted successfully.',
      });
    } catch (error) {
      next(error);
    }
  }
}

module.exports = new RecordController();
