import { z } from 'zod';

export const createRollSchema = z.object({
  style: z.string().min(1, 'Style is required'),
  rollId: z.string().min(1, 'Roll ID is required'),
  fabricWidth: z.number().positive('Fabric width must be positive'),
  widthShrinkage: z.number(),
  length: z.number().positive('Length must be positive'),
  location: z.string().min(1, 'Location is required'),
});

export const updateRollSchema = z.object({
  style: z.string().min(1, 'Style is required').optional(),
  fabricWidth: z.number().positive('Fabric width must be positive').optional(),
  widthShrinkage: z.number().optional(),
  length: z.number().positive('Length must be positive').optional(),
  location: z.string().min(1, 'Location is required').optional(),
});

export const createRuleSchema = z.object({
  styleId: z.string().min(1, 'Style ID is required'),
  widthToleranceMin: z.number(),
  widthToleranceMax: z.number(),
  shrinkageToleranceMin: z.number(),
  shrinkageToleranceMax: z.number(),
}).refine((data) => data.widthToleranceMin <= data.widthToleranceMax, {
  message: "Width tolerance min must be less than or equal to max",
  path: ["widthToleranceMax"],
}).refine((data) => data.shrinkageToleranceMin <= data.shrinkageToleranceMax, {
  message: "Shrinkage tolerance min must be less than or equal to max",
  path: ["shrinkageToleranceMax"],
});

export const availableRollsSchema = z.object({
  styleId: z.string().min(1, 'Style ID is required'),
  requiredLength: z.number().positive('Required length must be positive'),
});

export const consumeRollSchema = z.object({
  rollId: z.string().min(1, 'Roll ID is required'),
  requiredLength: z.number().positive('Required length must be positive'),
});

export type CreateRollInput = z.infer<typeof createRollSchema>;
export type UpdateRollInput = z.infer<typeof updateRollSchema>;
export type CreateRuleInput = z.infer<typeof createRuleSchema>;
export type AvailableRollsInput = z.infer<typeof availableRollsSchema>;
export type ConsumeRollInput = z.infer<typeof consumeRollSchema>;
