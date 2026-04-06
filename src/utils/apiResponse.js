/**
 * Standardized API response helpers.
 * Ensures consistent response shape across all endpoints.
 */

class ApiResponse {
  /**
   * Send a success response.
   * @param {import('express').Response} res
   * @param {object} options
   */
  static success(res, { statusCode = 200, message = 'Success', data = null } = {}) {
    const response = { success: true, message };
    if (data !== null) response.data = data;
    return res.status(statusCode).json(response);
  }

  /**
   * Send a paginated success response.
   * @param {import('express').Response} res
   * @param {object} options
   */
  static paginated(res, { data, total, page, totalPages, message = 'Success' }) {
    return res.status(200).json({
      success: true,
      message,
      data,
      pagination: { total, page, totalPages },
    });
  }

  /**
   * Send an error response.
   * @param {import('express').Response} res
   * @param {object} options
   */
  static error(res, { statusCode = 500, message = 'Internal Server Error', errors = null } = {}) {
    const response = { success: false, message };
    if (errors) response.errors = errors;
    return res.status(statusCode).json(response);
  }
}

module.exports = ApiResponse;
