const prisma = require('../prisma/client');
const AppError = require('../utils/AppError');

class RecordService {
  /**
   * Create a new financial record.
   * @param {object} data
   * @returns {Promise<object>}
   */
  async createRecord(data) {
    // Verify the referenced user exists
    const user = await prisma.user.findUnique({ where: { id: data.userId } });
    if (!user) {
      throw new AppError('Referenced user not found.', 404);
    }

    return prisma.financialRecord.create({
      data: {
        ...data,
        date: new Date(data.date),
      },
      include: {
        user: {
          select: { id: true, name: true, email: true },
        },
      },
    });
  }

  /**
   * Get records with pagination, search, and filtering.
   * @param {object} options
   * @returns {Promise<{ records: object[], total: number, page: number, totalPages: number }>}
   */
  async getRecords({ page = 1, limit = 10, q, type, category, startDate, endDate } = {}) {
    const skip = (page - 1) * limit;

    // Build dynamic where clause
    const where = {};

    // Text search across category and note
    if (q) {
      where.OR = [
        { category: { contains: q, mode: 'insensitive' } },
        { note: { contains: q, mode: 'insensitive' } },
      ];
    }

    // Type filter
    if (type) {
      where.type = type;
    }

    // Category filter
    if (category) {
      where.category = { equals: category, mode: 'insensitive' };
    }

    // Date range filter
    if (startDate || endDate) {
      where.date = {};
      if (startDate) where.date.gte = new Date(startDate);
      if (endDate) where.date.lte = new Date(endDate);
    }

    const [records, total] = await Promise.all([
      prisma.financialRecord.findMany({
        where,
        skip,
        take: limit,
        orderBy: { date: 'desc' },
        include: {
          user: {
            select: { id: true, name: true, email: true },
          },
        },
      }),
      prisma.financialRecord.count({ where }),
    ]);

    return {
      records,
      total,
      page,
      totalPages: Math.ceil(total / limit),
    };
  }

  /**
   * Get a single record by ID.
   * @param {string} id
   * @returns {Promise<object>}
   */
  async getRecordById(id) {
    const record = await prisma.financialRecord.findUnique({
      where: { id },
      include: {
        user: {
          select: { id: true, name: true, email: true },
        },
      },
    });

    if (!record) {
      throw new AppError('Financial record not found.', 404);
    }

    return record;
  }

  /**
   * Update a financial record.
   * @param {string} id
   * @param {object} data
   * @returns {Promise<object>}
   */
  async updateRecord(id, data) {
    const record = await prisma.financialRecord.findUnique({ where: { id } });
    if (!record) {
      throw new AppError('Financial record not found.', 404);
    }

    const updateData = { ...data };
    if (data.date) {
      updateData.date = new Date(data.date);
    }

    return prisma.financialRecord.update({
      where: { id },
      data: updateData,
      include: {
        user: {
          select: { id: true, name: true, email: true },
        },
      },
    });
  }

  /**
   * Delete a financial record.
   * @param {string} id
   * @returns {Promise<void>}
   */
  async deleteRecord(id) {
    const record = await prisma.financialRecord.findUnique({ where: { id } });
    if (!record) {
      throw new AppError('Financial record not found.', 404);
    }

    await prisma.financialRecord.delete({ where: { id } });
  }
}

module.exports = new RecordService();
