const bcrypt = require('bcryptjs');
const prisma = require('../prisma/client');
const AppError = require('../utils/AppError');

const SALT_ROUNDS = 12;

class UserService {
  /**
   * Get all users with pagination.
   * @param {{ page: number, limit: number }} options
   * @returns {Promise<{ users: object[], total: number, page: number, totalPages: number }>}
   */
  async getAllUsers({ page = 1, limit = 10 } = {}) {
    const skip = (page - 1) * limit;

    const [users, total] = await Promise.all([
      prisma.user.findMany({
        skip,
        take: limit,
        select: { id: true, email: true, name: true, role: true, status: true, createdAt: true, updatedAt: true },
        orderBy: { createdAt: 'desc' },
      }),
      prisma.user.count(),
    ]);

    return {
      users,
      total,
      page,
      totalPages: Math.ceil(total / limit),
    };
  }

  /**
   * Create a new user (admin action).
   * @param {{ email: string, password: string, name: string, role?: string }} data
   * @returns {Promise<object>}
   */
  async createUser({ email, password, name, role }) {
    const existing = await prisma.user.findUnique({ where: { email } });
    if (existing) {
      throw new AppError('A user with this email already exists.', 409);
    }

    const hashedPassword = await bcrypt.hash(password, SALT_ROUNDS);

    return prisma.user.create({
      data: { email, password: hashedPassword, name, ...(role && { role }) },
      select: { id: true, email: true, name: true, role: true, status: true, createdAt: true },
    });
  }

  /**
   * Update a user (role, name, status).
   * @param {string} id
   * @param {object} data
   * @returns {Promise<object>}
   */
  async updateUser(id, data) {
    const user = await prisma.user.findUnique({ where: { id } });
    if (!user) {
      throw new AppError('User not found.', 404);
    }

    return prisma.user.update({
      where: { id },
      data,
      select: { id: true, email: true, name: true, role: true, status: true, updatedAt: true },
    });
  }

  /**
   * Delete a user.
   * @param {string} id
   * @returns {Promise<void>}
   */
  async deleteUser(id) {
    const user = await prisma.user.findUnique({ where: { id } });
    if (!user) {
      throw new AppError('User not found.', 404);
    }

    await prisma.user.delete({ where: { id } });
  }
}

module.exports = new UserService();
