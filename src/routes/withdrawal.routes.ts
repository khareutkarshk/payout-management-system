import { Router } from "express";
import withdrawalController from "../controllers/withdrawal.controller";

const router = Router();

router.post("/", withdrawalController.create);
router.patch(
    "/:id/status",
    withdrawalController.updateStatus
  );

export default router;