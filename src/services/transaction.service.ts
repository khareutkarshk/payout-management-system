import {
  Prisma,
  TransactionReferenceType,
  TransactionType,
} from "@prisma/client";
import { NotFoundError, BadRequestError } from "../utils/errors";

type TxClient = Prisma.TransactionClient;

interface TransactionPayload {
  userId: string;
  amount: number;
  referenceId: string;
  referenceType: TransactionReferenceType;
  description: string;
}

class TransactionService {
  async credit(tx: TxClient, payload: TransactionPayload) {
    const { userId, amount, referenceId, referenceType, description } =
      payload;

    const user = await tx.user.findUnique({
      where: {
        id: userId,
      },
    });

    if (!user) {
      throw new NotFoundError("User not found");
    }

    const newBalance = Number(user.withdrawableBalance) + amount;

    await tx.user.update({
      where: {
        id: userId,
      },
      data: {
        withdrawableBalance: newBalance,
      },
    });

    await tx.transaction.create({
      data: {
        userId,
        amount,
        balanceAfter: newBalance,
        referenceId,
        referenceType,
        description,
        type: TransactionType.CREDIT,
      },
    });

    return {
      success: true,
      message: "Transaction created successfully",
    };
  }

  async debit(tx: TxClient, payload: TransactionPayload) {
    const { userId, amount, referenceId, referenceType, description } =
      payload;

    const user = await tx.user.findUnique({
      where: {
        id: userId,
      },
    });

    if (!user) {
      throw new NotFoundError("User not found");
    }

    const currentBalance = Number(user.withdrawableBalance);

    if (currentBalance < amount) {
      throw new BadRequestError("Insufficient balance");
    }

    const newBalance = currentBalance - amount;

    await tx.user.update({
      where: {
        id: userId,
      },
      data: {
        withdrawableBalance: newBalance,
      },
    });

    await tx.transaction.create({
      data: {
        userId,
        amount,
        balanceAfter: newBalance,
        referenceId,
        referenceType,
        description,
        type: TransactionType.DEBIT,
      },
    });

    return {
      success: true,
      message: "Transaction created successfully",
    };
  }
}

export default new TransactionService();
