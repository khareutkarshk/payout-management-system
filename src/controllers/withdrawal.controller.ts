import { Request, Response, NextFunction } from "express";
import withdrawalService from "../services/withdrawal.service";
import { withdrawalValidator } from "../validators/withdrawal.validator";
import { withdrawalStatusValidator } from "../validators/withdrawal-status.validator";

class WithdrawalController {
  async create(
    req: Request,
    res: Response,
    next: NextFunction
  ) {
    try {
      const body = withdrawalValidator.parse(req.body);

      const withdrawal =
        await withdrawalService.createWithdrawal(
          body.userId,
          body.amount
        );

      res.status(201).json({
        success: true,
        message: "Withdrawal initiated",
        data: withdrawal,
      });
    } catch (error) {
      next(error);
    }
  }

  async updateStatus(
    req: Request,
    res: Response,
    next: NextFunction
  ) {
    try {
      const body = withdrawalStatusValidator.parse(req.body);
  
      const withdrawal =
        await withdrawalService.updateWithdrawalStatus(
          req.params.id,
          body.status
        );
  
      res.json({
        success: true,
        message: "Withdrawal updated successfully",
        data: withdrawal,
      });
    } catch (error) {
      next(error);
    }
  }
}

export default new WithdrawalController();