const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const prisma = require('../prisma/client');
const AppError = require('../utils/AppError');

const SALT_ROUNDS = 12;

class AuthService {
  /**
   * Register a new user.
   * @param {{ email: string, password: string, name: string }} data
   * @returns {Promise<{ user: object, token: string }>}
   */
  async register({ email, password, name }) {
    const existing = await prisma.user.findUnique({ where: { email } });
    if (existing) {
      throw new AppError('A user with this email already exists.', 409);
    }

    const hashedPassword = await bcrypt.hash(password, SALT_ROUNDS);

    const user = await prisma.user.create({
      data: { email, password: hashedPassword, name },
      select: { id: true, email: true, name: true, role: true, status: true, createdAt: true },
    });

    const token = this._generateToken(user.id);

    return { user, token };
  }

  /**
   * Authenticate a user and return a JWT.
   * @param {{ email: string, password: string }} data
   * @returns {Promise<{ user: object, token: string }>}
   */
  async login({ email, password }) {
    const user = await prisma.user.findUnique({ where: { email } });

    if (!user) {
      throw new AppError('Invalid email or password.', 401);
    }

    if (user.status === 'INACTIVE') {
      throw new AppError('Account is deactivated. Contact an administrator.', 403);
    }

    const isPasswordValid = await bcrypt.compare(password, user.password);
    if (!isPasswordValid) {
      throw new AppError('Invalid email or password.', 401);
    }

    const token = this._generateToken(user.id);

    const { password: _, ...userWithoutPassword } = user;
    return { user: userWithoutPassword, token };
  }

  /**
   * Generate a signed JWT.
   * @param {string} userId
   * @returns {string}
   */
  _generateToken(userId) {
    return jwt.sign({ userId }, process.env.JWT_SECRET, {
      expiresIn: process.env.JWT_EXPIRES_IN || '24h',
    });
  }
}

module.exports = new AuthService();
