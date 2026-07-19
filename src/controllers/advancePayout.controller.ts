import { Request, Response, NextFunction } from "express";
import advancePayoutService from "../services/advancePayout.service";

class AdvancePayoutController {
  async run(
    req: Request,
    res: Response,
    next: NextFunction
  ) {
    try {
      const result = await advancePayoutService.runAdvancePayout();

      res.json({
        success: true,
        message: "Advance payout completed",
        data: result,
      });
    } catch (error) {
      next(error);
    }
  }
}

export default new AdvancePayoutController();