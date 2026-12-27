
import { describe, it, expect, vi } from "vitest";

import {
  processMarketplaceNotification,
  type MarketplaceOrder,
  type MarketplaceWebhookEvent
} from "../src/services/marketplace-notification.service.js";

const event: MarketplaceWebhookEvent = {
  topic: "orders_v2",
  resource: "/orders/12345",
  user_id: 100,
  application_id: 200,
  attempts: 1,
  sent: "2026-12-26T12:00:00.000Z",
  received: "2026-12-26T12:00:01.000Z"
};

const order: MarketplaceOrder = {
  id: "12345",
  status: "paid",
  total_amount: 85000,
  currency_id: "ARS",
  buyer: {
    nickname: "cliente_demo"
  },
  order_items: [
    {
      item: {
        title: "Teclado mecánico RGB"
      },
      quantity: 1
    }
  ]
};

describe("processMarketplaceNotification", () => {
  it("retrieves an order and prepares its notification", async () => {
    const getOrder = vi.fn().mockResolvedValue(order);
    const sendNotification = vi.fn().mockResolvedValue(undefined);

    const result = await processMarketplaceNotification(event, {
      getOrder,
      sendNotification
    });

    expect(getOrder).toHaveBeenCalledWith("/orders/12345");
    expect(sendNotification).toHaveBeenCalledOnce();
    expect(result.message).toContain("Teclado mecánico RGB");
    expect(result.message).toContain("cliente_demo");
    expect(result.order.id).toBe("12345");
  });

  it("rejects unsupported event topics", async () => {
    const getOrder = vi.fn();
    const sendNotification = vi.fn();

    await expect(
      processMarketplaceNotification(
        { ...event, topic: "payments" },
        { getOrder, sendNotification }
      )
    ).rejects.toThrow("Unsupported marketplace event topic");

    expect(getOrder).not.toHaveBeenCalled();
    expect(sendNotification).not.toHaveBeenCalled();
  });

  it("rejects invalid order resources", async () => {
    const getOrder = vi.fn();
    const sendNotification = vi.fn();

    await expect(
      processMarketplaceNotification(
        { ...event, resource: "/users/12345" },
        { getOrder, sendNotification }
      )
    ).rejects.toThrow("Invalid marketplace order resource");

    expect(getOrder).not.toHaveBeenCalled();
  });
});
