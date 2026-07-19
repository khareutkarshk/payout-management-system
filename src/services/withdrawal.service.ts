import {
  Prisma,
  TransactionReferenceType,
  WithdrawalStatus,
} from "@prisma/client";
import { prisma } from "../lib/prisma";
import transactionService from "./transaction.service";
import { BadRequestError, NotFoundError } from "../utils/errors";

class WithdrawalService {
  async createWithdrawal(userId: string, amount: number) {
    return prisma.$transaction(async (tx) => {
      const user = await tx.user.findUnique({
        where: { id: userId },
      });

      if (!user) {
        throw new NotFoundError("User not found");
      }

      const lastWithdrawal = await tx.withdrawal.findFirst({
        where: {
          userId,
          status: {
            in: [WithdrawalStatus.SUCCESS, WithdrawalStatus.PROCESSING],
          },
        },
        orderBy: {
          createdAt: "desc",
        },
      });

      if (lastWithdrawal) {
        const hours =
          (Date.now() - lastWithdrawal.createdAt.getTime()) / (1000 * 60 * 60);

        if (hours < 24) {
          throw new BadRequestError(
            "Withdrawal allowed only once every 24 hours",
          );
        }
      }

      await transactionService.debit(tx, {
        userId,
        amount,
        referenceId: "TEMP",
        referenceType: TransactionReferenceType.WITHDRAWAL,
        description: "Withdrawal request",
      });

      const withdrawal = await tx.withdrawal.create({
        data: {
          userId,
          amount: new Prisma.Decimal(amount),
          status: WithdrawalStatus.PROCESSING,
        },
      });

      return withdrawal;
    });
  }

  async updateWithdrawalStatus(
    withdrawalId: string,
    status: WithdrawalStatus
  ) {
    return prisma.$transaction(async (tx) => {
      const withdrawal = await tx.withdrawal.findUnique({
        where: {
          id: withdrawalId,
        },
      });
  
      if (!withdrawal) {
        throw new NotFoundError("Withdrawal not found");
      }
  
      if (withdrawal.status !== WithdrawalStatus.PROCESSING) {
        throw new BadRequestError(
          "Withdrawal has already been processed"
        );
      }
  
      if (status === WithdrawalStatus.SUCCESS) {
        return tx.withdrawal.update({
          where: {
            id: withdrawalId,
          },
          data: {
            status: WithdrawalStatus.SUCCESS,
          },
        });
      }
  
      await transactionService.credit(tx, {
        userId: withdrawal.userId,
        amount: Number(withdrawal.amount),
        referenceId: withdrawal.id,
        referenceType: TransactionReferenceType.WITHDRAWAL,
        description: "Withdrawal reversal",
      });
  
      return tx.withdrawal.update({
        where: {
          id: withdrawalId,
        },
        data: {
          status,
        },
      });
    });
  }
}

export default new WithdrawalService();
