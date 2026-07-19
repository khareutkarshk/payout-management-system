import { Request, Response, NextFunction } from "express";
import reconciliationService from "../services/reconciliation.service";
import ReconciliationValidator from "../validators/reconciliation.validator";


class ReconciliationController {
  async reconcile(
    req: Request,
    res: Response,
    next: NextFunction
  ) {
    try {
      const body = ReconciliationValidator.parse(req.body);

      const payout =
        await reconciliationService.reconcileSale(
          req.params.id,
          body.status
        );

      res.json({
        success: true,
        message: "Sale reconciled successfully",
        data: payout,
      });
    } catch (error) {
      next(error);
    }
  }
}

export default new ReconciliationController();