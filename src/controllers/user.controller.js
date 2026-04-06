const userService = require('../services/user.service');
const ApiResponse = require('../utils/apiResponse');

class UserController {
  /**
   * GET /users
   * List all users (admin only).
   */
  async getAll(req, res, next) {
    try {
      const page = parseInt(req.query.page, 10) || 1;
      const limit = parseInt(req.query.limit, 10) || 10;

      const result = await userService.getAllUsers({ page, limit });
      return ApiResponse.paginated(res, {
        data: result.users,
        total: result.total,
        page: result.page,
        totalPages: result.totalPages,
        message: 'Users retrieved successfully.',
      });
    } catch (error) {
      next(error);
    }
  }

  /**
   * POST /users
   * Create a new user (admin only).
   */
  async create(req, res, next) {
    try {
      const user = await userService.createUser(req.body);
      return ApiResponse.success(res, {
        statusCode: 201,
        message: 'User created successfully.',
        data: user,
      });
    } catch (error) {
      next(error);
    }
  }

  /**
   * PATCH /users/:id
   * Update user details (admin only).
   */
  async update(req, res, next) {
    try {
      const user = await userService.updateUser(req.params.id, req.body);
      return ApiResponse.success(res, {
        message: 'User updated successfully.',
        data: user,
      });
    } catch (error) {
      next(error);
    }
  }

  /**
   * DELETE /users/:id
   * Delete a user (admin only).
   */
  async remove(req, res, next) {
    try {
      await userService.deleteUser(req.params.id);
      return ApiResponse.success(res, {
        message: 'User deleted successfully.',
      });
    } catch (error) {
      next(error);
    }
  }
}

module.exports = new UserController();
