import { z } from "zod";

export const withdrawalValidator = z.object({
  userId: z.string().min(1),
  amount: z.number().positive(),
});