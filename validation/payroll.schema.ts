import { z } from 'zod';

export const payrollSchema = z.object({
  employeeId: z.string().min(1, 'Employee is required'),
  month: z.number().int().min(1).max(12, 'Month must be 1-12'),
  year: z.number().int().min(2020, 'Year must be 2020 or later'),
  overtimeHours: z.number().min(0).max(200),
  bonus: z.number().min(0),
  deductions: z.number().min(0),
  paymentStatus: z.enum(['Pending', 'Processing', 'Paid']),
});

export type PayrollInput = z.infer<typeof payrollSchema>;
