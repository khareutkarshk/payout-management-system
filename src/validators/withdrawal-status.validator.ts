import { z } from "zod";
import { $Enums } from "@prisma/client";

export const withdrawalStatusValidator = z.object({
  status: z.enum([
    $Enums.WithdrawalStatus.SUCCESS,
    $Enums.WithdrawalStatus.FAILED,
    $Enums.WithdrawalStatus.CANCELLED,
  ]),
});