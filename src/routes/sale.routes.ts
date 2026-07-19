import { Router } from "express";
import saleController from "../controllers/sale.controller";

const router = Router();

router.post("/", saleController.createSale);
router.get("/", saleController.getSales);
router.get("/:userId", saleController.getSalesByUserId);

export default router;