import { z } from "zod";

export const orderSchema = z.object({
    orderId: z.string().min(1).max(100),
    customer: z.string().min(1).max(100),
    product: z.string().min(1).max(100),
    total: z.number().positive(),
    status: z.enum(["paid", "pending", "cancelled"])
});

export type Order = z.infer<typeof orderSchema>;