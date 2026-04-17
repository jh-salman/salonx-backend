import type { Prisma } from "@prisma/client";
import { prisma } from "../../lib/prisma.js";
import { HttpError } from "../../middleware/http-error.js";

export type CreateProductInput = {
  brand: string;
  name: string;
  priceCents?: number | null;
  imageUrl?: string | null;
};

export type UpdateProductInput = Partial<CreateProductInput>;

export const productService = {
  async listForSalon(salonId: string) {
    return prisma.product.findMany({
      where: { salonId },
      orderBy: [{ brand: "asc" }, { name: "asc" }],
    });
  },

  async getById(salonId: string, productId: string) {
    const row = await prisma.product.findFirst({
      where: { id: productId, salonId },
    });
    if (!row) {
      throw new HttpError(404, "NOT_FOUND", "Product not found");
    }
    return row;
  },

  async create(salonId: string, input: CreateProductInput) {
    return prisma.product.create({
      data: {
        salonId,
        brand: input.brand.trim(),
        name: input.name.trim(),
        priceCents: input.priceCents ?? undefined,
        imageUrl: input.imageUrl ?? undefined,
      },
    });
  },

  async update(salonId: string, productId: string, input: UpdateProductInput) {
    await this.getById(salonId, productId);

    const data: Prisma.ProductUpdateInput = {};
    if (input.brand !== undefined) data.brand = input.brand.trim();
    if (input.name !== undefined) data.name = input.name.trim();
    if (input.priceCents !== undefined) data.priceCents = input.priceCents;
    if (input.imageUrl !== undefined) data.imageUrl = input.imageUrl;

    return prisma.product.update({
      where: { id: productId },
      data,
    });
  },

  async delete(salonId: string, productId: string) {
    const result = await prisma.product.deleteMany({
      where: { id: productId, salonId },
    });
    if (result.count === 0) {
      throw new HttpError(404, "NOT_FOUND", "Product not found");
    }
  },
};
