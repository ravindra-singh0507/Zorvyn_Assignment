const { z } = require('zod');

const createRecordSchema = z.object({
  body: z.object({
    userId: z.string().uuid('Invalid user ID format'),
    amount: z
      .number({ required_error: 'Amount is required', invalid_type_error: 'Amount must be a number' })
      .positive('Amount must be positive'),
    type: z.enum(['INCOME', 'EXPENSE'], {
      required_error: 'Type is required',
      invalid_type_error: 'Type must be INCOME or EXPENSE',
    }),
    category: z
      .string({ required_error: 'Category is required' })
      .min(1, 'Category is required')
      .max(100, 'Category must be at most 100 characters'),
    date: z
      .string({ required_error: 'Date is required' })
      .datetime({ message: 'Date must be a valid ISO 8601 date string' }),
    note: z.string().max(500, 'Note must be at most 500 characters').optional().default(''),
  }),
});

const updateRecordSchema = z.object({
  params: z.object({
    id: z.string().uuid('Invalid record ID format'),
  }),
  body: z.object({
    amount: z.number().positive('Amount must be positive').optional(),
    type: z.enum(['INCOME', 'EXPENSE']).optional(),
    category: z.string().min(1).max(100).optional(),
    date: z.string().datetime().optional(),
    note: z.string().max(500).optional(),
  }).refine(data => Object.keys(data).length > 0, {
    message: 'At least one field must be provided for update',
  }),
});

const recordIdParamSchema = z.object({
  params: z.object({
    id: z.string().uuid('Invalid record ID format'),
  }),
});

const recordQuerySchema = z.object({
  query: z.object({
    page: z.coerce.number().int().positive().optional().default(1),
    limit: z.coerce.number().int().positive().max(100).optional().default(10),
    q: z.string().optional(),
    type: z.enum(['INCOME', 'EXPENSE']).optional(),
    category: z.string().optional(),
    startDate: z.string().datetime().optional(),
    endDate: z.string().datetime().optional(),
  }),
});

module.exports = { createRecordSchema, updateRecordSchema, recordIdParamSchema, recordQuerySchema };
