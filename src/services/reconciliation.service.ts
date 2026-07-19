import { Prisma, PayoutStatus, PayoutType, TransactionReferenceType, $Enums, SaleStatus } from "@prisma/client";

import { prisma } from "../lib/prisma";
import transactionService from "./transaction.service";
import { BadRequestError, NotFoundError } from "../utils/errors";

class ReconciliationService {
    async reconcileSale(saleId: string, status: typeof $Enums.SaleStatus.APPROVED | typeof $Enums.SaleStatus.REJECTED){
        return prisma.$transaction(async (tx) => {
            const sale = await tx.sale.findUnique({
                where: {
                    id: saleId
                }
            })

            if (!sale) {
                throw new NotFoundError("Sale not found");
            }

            if (sale.status !== SaleStatus.PENDING) {
                throw new BadRequestError("Sale is not pending");
            }

            if(status === SaleStatus.APPROVED) {
                const remainingAmount = 
                Number(sale.earning) - Number(sale.advanceAmount);

                const payout = await tx.payout.create({
                    data: {
                        userId: sale.userId,
                        saleId: sale.id,
                        amount: new Prisma.Decimal(remainingAmount),
                        type: PayoutType.FINAL,
                        status: PayoutStatus.SUCCESS,
                    }
                })

                await transactionService.credit(tx, {
                    userId: sale.userId,
                    amount: remainingAmount,
                    referenceId: payout.id,
                    referenceType: TransactionReferenceType.PAYOUT,
                    description: `Final payout for sale ${sale.id}`,   
                });

                await tx.sale.update({
                    where: {
                        id: saleId
                    },
                    data: {
                        status: SaleStatus.APPROVED,
                    }
                })

                return payout
            }

            const payout = await tx.payout.create({
                data: {
                    userId: sale.userId,
                    saleId: sale.id,
                    amount: sale.advanceAmount,
                    type: PayoutType.ADJUSTMENT,
                    status: PayoutStatus.SUCCESS
                }
            })

            await transactionService.debit(tx, {
                userId: sale.userId,
                amount: Number(sale.advanceAmount),
                referenceId: payout.id,
                referenceType:
                  TransactionReferenceType.PAYOUT,
                description: "Advance recovery",
            });

            await tx.sale.update({
                where: {
                  id: sale.id,
                },
                data: {
                  status: SaleStatus.REJECTED,
                },
            });


            return payout;
        })
    }
}

export default new ReconciliationService()