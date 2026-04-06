const authService = require('../services/auth.service');
const ApiResponse = require('../utils/apiResponse');

class AuthController {
  /**
   * POST /auth/register
   * Register a new user.
   */
  async register(req, res, next) {
    try {
      const { user, token } = await authService.register(req.body);
      return ApiResponse.success(res, {
        statusCode: 201,
        message: 'User registered successfully.',
        data: { user, token },
      });
    } catch (error) {
      next(error);
    }
  }

  /**
   * POST /auth/login
   * Authenticate user and return JWT.
   */
  async login(req, res, next) {
    try {
      const { user, token } = await authService.login(req.body);
      return ApiResponse.success(res, {
        message: 'Login successful.',
        data: { user, token },
      });
    } catch (error) {
      next(error);
    }
  }
}

module.exports = new AuthController();
