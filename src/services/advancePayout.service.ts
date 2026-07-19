import {
  Prisma,
  Payout,
  PayoutStatus,
  PayoutType,
  SaleStatus,
  TransactionReferenceType,
} from "@prisma/client";

import { prisma } from "../lib/prisma";
import transactionService from "./transaction.service";
import { ADVANCE_PAYOUT_PERCENTAGE } from "../constants/app.constants";

class AdvancePayoutService {
  async runAdvancePayout() {
    const eligibleSales = await prisma.sale.findMany({
      where: {
        status: SaleStatus.PENDING,
        advancePaid: false,
      },
    });

    const processedSales: Payout[] = [];

    for (const sale of eligibleSales) {
      const result = await prisma.$transaction(async (tx) => {
        const advanceAmount =
          Number(sale.earning) * ADVANCE_PAYOUT_PERCENTAGE;

        const payout = await tx.payout.create({
          data: {
            userId: sale.userId,
            saleId: sale.id,
            amount: new Prisma.Decimal(advanceAmount),
            type: PayoutType.ADVANCE,
            status: PayoutStatus.SUCCESS,
          },
        });

        await transactionService.credit(tx, {
          userId: sale.userId,
          amount: advanceAmount,
          referenceId: payout.id,
          referenceType: TransactionReferenceType.PAYOUT,
          description: "Advance payout",
        });

        await tx.sale.update({
          where: {
            id: sale.id,
          },
          data: {
            advancePaid: true,
            advanceAmount: new Prisma.Decimal(advanceAmount),
          },
        });

        return payout;
      });

      processedSales.push(result);
    }

    return {
      processed: processedSales.length,
      payouts: processedSales,
    };
  }
}

export default new AdvancePayoutService();
