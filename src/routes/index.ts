import { Router } from "express";
import saleRoutes from "./sale.routes";
import advancePayoutRoutes from "./advancePayout.routes";
import reconciliationRoutes from "./reconciliation.routes";
import withdrawalRoutes from "./withdrawal.routes";

const router = Router();

router.use("/sales", saleRoutes);
router.use("/advance-payouts", advancePayoutRoutes);
router.use("/sales", reconciliationRoutes);
router.use("/withdrawals", withdrawalRoutes);

export default router;