import type { Request, Response } from "express";
import { orderSchema } from "../schemas/order.schema.js";
import { sendTelegramMessage } from "../services/telegram.service.js";

export async function createOrder(
  req: Request,
  res: Response
): Promise<void> {
  const result = orderSchema.safeParse(req.body);

  if (!result.success) {
    res.status(400).json({
      succes: false,
      message: "Invalid order data",
      errors: result.error.issues
    });
    return;
  }

  const order = result.data;

  const message = [
    "🛒 NEW ORDER RECEIVED",
    "",
    `Order ID: ${order.orderId}`,
    `Customer: ${order.customer}`,
    `Product: ${order.product}`,
    `Total: ${order.total}`,
    `Status: ${order.status}`
  ].join("\n");

  try {
    await sendTelegramMessage(message);
  } catch (error) {
    console.error(
      "Telegram notification failed:",
      error instanceof Error ? error.message : "Unknown error"
    );

    res.status(502).json({
      success: false,
      message: "Failed to send order notification"
    });
    return;
  }

  res.status(201).json({
    success: true,
    message: "Order received and notification sent successfully",
    order
  });
}