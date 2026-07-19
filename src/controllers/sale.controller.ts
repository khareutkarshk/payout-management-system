import { Request, Response, NextFunction } from "express";
import saleService from "../services/sale.service";
import { saleValidator } from "../validators/sale.validator";

class SaleController {
    async createSale(req: Request, res: Response, next: NextFunction) {
        try {
            const body = saleValidator.parse(req.body);
            const sale = await saleService.createSale(body);

            res.status(201).json({
                success: true,
                message: "Sale created successfully",
                data: sale,
            })
        } catch (error) {
            next(error);
        }
    }

    async getSales(req: Request, res: Response, next: NextFunction) {
        try {
            const sales = await saleService.getSales();

            res.status(200).json({
                success: true,
                message: "Sales fetched successfully",
                data: sales,
            })
            
        } catch (error) {
            next(error);
            
        }
    }

    async getSalesByUserId(req: Request, res: Response, next: NextFunction) {
        try {
            const sale = await saleService.getSalesByUserId(req.params.userId);

            if (!sale) {
                return res.status(404).json({
                    success: false,
                    message: "Sale not found",
                });
            }

            res.status(200).json({
                success: true,
                message: "Sale fetched successfully",
                data: sale,
            })
            
        } catch (error) {
            next(error);
            
        }
    }
}

export default new SaleController();