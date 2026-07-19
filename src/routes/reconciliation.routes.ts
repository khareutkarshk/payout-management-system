import { Router } from "express";
import reconciliationController from "../controllers/reconciliation.controller";

const router = Router();

router.patch(
  "/:id/reconcile",
  reconciliationController.reconcile
);

export default router;