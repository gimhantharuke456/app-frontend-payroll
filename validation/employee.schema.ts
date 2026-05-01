import { z } from 'zod';

const SL_PHONE_REGEX = /^07[0-9]{8}$/;
const NIC_OLD_REGEX = /^[0-9]{9}[VvXx]$/;
const NIC_NEW_REGEX = /^[0-9]{12}$/;

export const employeeSchema = z.object({
  employeeId: z.string().min(1, 'Employee ID is required').trim().toUpperCase(),
  name: z.string().min(1, 'Name is required').trim(),
  email: z.string().email('Valid email is required').trim().toLowerCase(),
  phone: z.string().regex(SL_PHONE_REGEX, 'Phone must be a valid Sri Lanka mobile number (07XXXXXXXX)'),
  nic: z.string().refine((val) => NIC_OLD_REGEX.test(val) || NIC_NEW_REGEX.test(val), {
    message: 'NIC must be 9 digits + V/X (old) or 12 digits (new)',
  }),
  basicSalary: z.preprocess((val) => Number(val), z.number().min(10000, 'Minimum salary is Rs. 10,000')),
  department: z.enum([
    'Production',
    'Processing',
    'Quality Control',
    'Administration',
    'Logistics',
    'Maintenance',
  ], {
    errorMap: () => ({ message: 'Please select a valid department' }),
  }),
  joinDate: z.string().min(1, 'Join date is required').refine((val) => !isNaN(Date.parse(val)), {
    message: 'Invalid date format',
  }),
  status: z.enum(['Active', 'Inactive']).default('Active'),
});

export type EmployeeInput = z.infer<typeof employeeSchema>;
