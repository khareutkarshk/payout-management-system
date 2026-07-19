import { prisma } from "../lib/prisma";
import { $Enums, Sale } from "@prisma/client";
import { NotFoundError } from "../utils/errors";

class SaleService {

    async createSale(
        data: {
            userId: string;
            brandId: string;
            earning: number;
            status: $Enums.SaleStatus;
        }
    ): Promise<Sale> {
       const user = await prisma.user.findUnique({
        where: {
            id: data.userId
        }
       });

       if (!user) {
        throw new NotFoundError("User not found");
       }

       const brand = await prisma.brand.findUnique({
        where: {
            id: data.brandId
        }
       });

       if (!brand) {
        throw new NotFoundError("Brand not found");
       }
       
       const sale = await prisma.sale.create({
        data: {
            userId: data.userId,
            brandId: data.brandId,
            earning: data.earning,
            status: data.status,
        }
       });

       return sale;
    }

    async getSalesByUserId(
        userId: string
    ): Promise<Sale[]> {
        return prisma.sale.findMany({
            where: {
                userId: userId
            }
        });
    }

    async getSales(): Promise<Sale[]> {
        return prisma.sale.findMany({
            include: {
                user: true,
                brand: true,
            }
        });
    }
}

export default new SaleService();