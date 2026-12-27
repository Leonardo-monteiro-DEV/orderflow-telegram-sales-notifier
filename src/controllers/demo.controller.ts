
import type { Request, Response } from "express";
import {
  processMarketplaceNotification,
  type MarketplaceOrder,
  type MarketplaceWebhookEvent
} from "../services/marketplace-notification.service.js";

const demoProducts = [
  {
    title: "Teclado mecánico RGB",
    total: 85000
  },
  {
    title: "Auriculares inalámbricos",
    total: 54999
  },
  {
    title: "Mouse gamer inalámbrico",
    total: 42900
  }
];

let demoSequence = 0;

export async function simulateSale(
  _req: Request,
  res: Response
): Promise<void> {
  const sample = demoProducts[demoSequence % demoProducts.length];
  demoSequence += 1;

  const orderId = String(Date.now());
  const now = new Date().toISOString();

  const event: MarketplaceWebhookEvent = {
    topic: "orders_v2",
    resource: `/orders/${orderId}`,
    user_id: 123456789,
    application_id: 987654321,
    attempts: 1,
    sent: now,
    received: now
  };

  const demoOrder: MarketplaceOrder = {
    id: orderId,
    status: "paid",
    total_amount: sample.total,
    currency_id: "ARS",
    buyer: {
      nickname: "cliente_demo"
    },
    order_items: [
      {
        item: {
          title: sample.title
        },
        quantity: 1
      }
    ]
  };

  try {
    const result = await processMarketplaceNotification(event, {
      getOrder: async (resource) => {
        if (resource !== event.resource) {
          throw new Error("Demo order not found");
        }

        return demoOrder;
      },

      // Deliberately does not send anything to Telegram.
      sendNotification: async () => {}
    });

    res.status(200).json({
      success: true,
      simulation: true,
      source: "Mercado Libre",
      event,
      order: result.order,
      telegramPreview: result.message,
      delivery: {
        status: "preview_only",
        sent: false
      }
    });
  } catch (error) {
    console.error(
      "Demo simulation failed:",
      error instanceof Error ? error.message : "Unknown error"
    );

    res.status(500).json({
      success: false,
      message: "Could not process the simulated marketplace event"
    });
  }
}
