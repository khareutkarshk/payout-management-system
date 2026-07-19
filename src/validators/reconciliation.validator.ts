import {z} from "zod";
import { $Enums } from "@prisma/client";

const ReconciliationValidator = z.object({
    status: z.enum([
        $Enums.SaleStatus.APPROVED,
        $Enums.SaleStatus.REJECTED,
    ])
});

export default ReconciliationValidator;