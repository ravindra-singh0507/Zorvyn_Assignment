const prisma = require('../prisma/client');

class DashboardService {
  /**
   * Get financial summary: total income, expenses, and net balance.
   * @returns {Promise<object>}
   */
  async getSummary() {
    const [incomeResult, expenseResult] = await Promise.all([
      prisma.financialRecord.aggregate({
        where: { type: 'INCOME' },
        _sum: { amount: true },
        _count: true,
      }),
      prisma.financialRecord.aggregate({
        where: { type: 'EXPENSE' },
        _sum: { amount: true },
        _count: true,
      }),
    ]);

    const totalIncome = incomeResult._sum.amount || 0;
    const totalExpenses = expenseResult._sum.amount || 0;
    const netBalance = totalIncome - totalExpenses;

    return {
      totalIncome,
      totalExpenses,
      netBalance,
      totalIncomeRecords: incomeResult._count,
      totalExpenseRecords: expenseResult._count,
    };
  }

  /**
   * Get totals grouped by category.
   * @returns {Promise<object[]>}
   */
  async getCategoryBreakdown() {
    const breakdown = await prisma.financialRecord.groupBy({
      by: ['category', 'type'],
      _sum: { amount: true },
      _count: true,
      orderBy: { _sum: { amount: 'desc' } },
    });

    return breakdown.map((item) => ({
      category: item.category,
      type: item.type,
      totalAmount: item._sum.amount || 0,
      count: item._count,
    }));
  }

  /**
   * Get monthly aggregation trends.
   * Uses raw SQL for date-based grouping.
   * @returns {Promise<object[]>}
   */
  async getTrends() {
    const trends = await prisma.$queryRaw`
      SELECT
        TO_CHAR(date, 'YYYY-MM') AS month,
        type,
        SUM(amount) AS "totalAmount",
        COUNT(*)::int AS count
      FROM financial_records
      GROUP BY TO_CHAR(date, 'YYYY-MM'), type
      ORDER BY month DESC, type ASC
    `;

    // Convert BigInt/Decimal values to standard numbers
    return trends.map((row) => ({
      month: row.month,
      type: row.type,
      totalAmount: Number(row.totalAmount),
      count: Number(row.count),
    }));
  }

  /**
   * Get the last 5 financial records.
   * @returns {Promise<object[]>}
   */
  async getRecentRecords() {
    return prisma.financialRecord.findMany({
      take: 5,
      orderBy: { createdAt: 'desc' },
      include: {
        user: {
          select: { id: true, name: true, email: true },
        },
      },
    });
  }
}

module.exports = new DashboardService();
