import { Router } from "express";
import advancePayoutController from "../controllers/advancePayout.controller";

const router = Router();

router.post("/", advancePayoutController.run);

export default router;