import { z } from 'zod';

export const registerSchema = z.object({
  name: z.string()
    .min(20, 'Name must be at least 20 characters')
    .max(60, 'Name must be at most 60 characters'),
  email: z.string().email('Invalid email format'),
  password: z.string()
    .min(8, 'Password must be at least 8 characters')
    .max(16, 'Password must be at most 16 characters')
    .regex(/[A-Z]/, 'Password must contain at least one uppercase letter')
    .regex(/[!@#$%^&*]/, 'Password must contain at least one special character'),
  address: z.string().max(400, 'Address must be at most 400 characters'),
});

export const loginSchema = z.object({
  email: z.string().email('Invalid email format'),
  password: z.string().min(1, 'Password is required'),
});

export const createUserSchema = z.object({
  name: z.string()
    .min(20, 'Name must be at least 20 characters')
    .max(60, 'Name must be at most 60 characters'),
  email: z.string().email('Invalid email format'),
  password: z.string()
    .min(8, 'Password must be at least 8 characters')
    .max(16, 'Password must be at most 16 characters')
    .regex(/[A-Z]/, 'Password must contain at least one uppercase letter')
    .regex(/[!@#$%^&*]/, 'Password must contain at least one special character'),
  address: z.string().max(400, 'Address must be at most 400 characters'),
  role: z.enum(['ADMIN', 'USER', 'STORE_OWNER']),
});

export const createStoreSchema = z.object({
  name: z.string()
    .min(1, 'Store name is required')
    .max(100, 'Store name must be at most 100 characters'),
  email: z.string().email('Invalid email format'),
  address: z.string().max(400, 'Address must be at most 400 characters'),
  ownerId: z.string().uuid('Invalid owner ID'),
});

export const ratingSchema = z.object({
  storeId: z.string().uuid('Invalid store ID'),
  rating: z.number().int().min(1, 'Rating must be at least 1').max(5, 'Rating must be at most 5'),
});

export const updatePasswordSchema = z.object({
  currentPassword: z.string().min(1, 'Current password is required'),
  newPassword: z.string()
    .min(8, 'Password must be at least 8 characters')
    .max(16, 'Password must be at most 16 characters')
    .regex(/[A-Z]/, 'Password must contain at least one uppercase letter')
    .regex(/[!@#$%^&*]/, 'Password must contain at least one special character'),
});

export type RegisterInput = z.infer<typeof registerSchema>;
export type LoginInput = z.infer<typeof loginSchema>;
export type CreateUserInput = z.infer<typeof createUserSchema>;
export type CreateStoreInput = z.infer<typeof createStoreSchema>;
export type RatingInput = z.infer<typeof ratingSchema>;
export type UpdatePasswordInput = z.infer<typeof updatePasswordSchema>;