import { z } from 'zod';

export const registerSchema = z
  .object({
    name: z.string().min(2, 'Name must be at least 2 characters'),
    phone: z
      .string()
      .regex(/^01[3-9]\d{8}$/, 'Invalid Bangladesh phone number (e.g. 01712345678)'),
    nid: z
      .string()
      .regex(/^\d{10}$|^\d{13}$|^\d{17}$/, 'NID must be 10, 13, or 17 digits'),
    address: z.string().min(10, 'Address must be at least 10 characters'),
    email: z
      .string()
      .email('Invalid email address')
      .optional()
      .or(z.literal('')),
    password: z.string().min(8, 'Password must be at least 8 characters'),
    confirmPassword: z.string(),
  })
  .refine((data) => data.password === data.confirmPassword, {
    message: "Passwords don't match",
    path: ['confirmPassword'],
  });

export const loginSchema = z.object({
  email: z.string().min(1, 'Email or Phone is required'),
  password: z.string().min(1, 'Password is required'),
});

export const applicationSchema = z.object({
  purpose: z
    .string()
    .min(10, 'Purpose must be at least 10 characters')
    .max(500, 'Purpose must be at most 500 characters'),
  photoId: z.string().optional(),
});

export const problemReportSchema = z.object({
  category: z.enum([
    'road_damage',
    'water_supply',
    'electricity',
    'sanitation',
    'street_light',
    'garbage',
    'other',
  ]),
  description: z
    .string()
    .min(20, 'Description must be at least 20 characters')
    .max(2000, 'Description must be at most 2000 characters'),
  photos: z.array(z.string()).max(3, 'Maximum 3 photos allowed'),
});

export const appointmentSchema = z.object({
  doctorId: z.string().min(1, 'Please select a doctor'),
  date: z.string().min(1, 'Please select a date'),
  time: z.string().min(1, 'Please select a time'),
  reason: z
    .string()
    .min(10, 'Reason must be at least 10 characters')
    .max(500, 'Reason must be at most 500 characters'),
});

export type RegisterFormData = z.infer<typeof registerSchema>;
export type LoginFormData = z.infer<typeof loginSchema>;
export type ApplicationFormData = z.infer<typeof applicationSchema>;
export type ProblemReportFormData = z.infer<typeof problemReportSchema>;
export type AppointmentFormData = z.infer<typeof appointmentSchema>;
