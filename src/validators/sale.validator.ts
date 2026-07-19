import { z } from "zod";
import { $Enums } from "@prisma/client";

export const saleValidator = z.object({
  userId: z.string().min(1),
  brandId: z.string().min(1),
  earning: z.number().min(0),
  status: z.nativeEnum($Enums.SaleStatus),
});