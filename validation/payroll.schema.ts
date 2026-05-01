import { z } from 'zod';

export const payrollSchema = z.object({
  employeeId: z.string().min(1, 'Employee is required'),
  month: z.preprocess((val) => Number(val), z.number().int().min(1).max(12, 'Month must be 1-12')),
  year: z.preprocess((val) => Number(val), z.number().int().min(2020, 'Year must be 2020 or later')),
  overtimeHours: z.preprocess((val) => Number(val || 0), z.number().min(0).max(200).default(0)),
  bonus: z.preprocess((val) => Number(val || 0), z.number().min(0).default(0)),
  deductions: z.preprocess((val) => Number(val || 0), z.number().min(0).default(0)),
  paymentStatus: z.enum(['Pending', 'Processing', 'Paid']).default('Pending'),
});

export type PayrollInput = z.infer<typeof payrollSchema>;
