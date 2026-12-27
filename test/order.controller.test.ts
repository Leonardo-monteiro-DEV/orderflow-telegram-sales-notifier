import {
  describe,
  it,
  expect,
  vi,
  beforeEach,
  afterEach
} from "vitest";

import type { Request, Response } from "express";

vi.mock("../src/services/telegram.service.js", () => ({
  sendTelegramMessage: vi.fn()
}));

import { sendTelegramMessage } from "../src/services/telegram.service.js";
import { createOrder } from "../src/controllers/order.controller.js";

const mockedSendTelegramMessage = vi.mocked(sendTelegramMessage);

const validOrder = {
  orderId: "1042",
  customer: "Juan Pérez",
  product: "Auriculares Bluetooth",
  total: 35000,
  status: "paid"
};

function createResponseMock() {
  return {
    status: vi.fn().mockReturnThis(),
    json: vi.fn().mockReturnThis()
  } as unknown as Response;
}

describe("createOrder", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  afterEach(() => {
    vi.restoreAllMocks();
  });

  it("sends a Telegram notification and returns 201", async () => {
    mockedSendTelegramMessage.mockResolvedValue(undefined);

    const req = { body: validOrder } as Request;
    const res = createResponseMock();

    await createOrder(req, res);

    expect(mockedSendTelegramMessage).toHaveBeenCalledWith(
      [
        "🛒 NEW ORDER RECEIVED",
        "",
        "Order ID: 1042",
        "Customer: Juan Pérez",
        "Product: Auriculares Bluetooth",
        "Total: 35000",
        "Status: paid"
      ].join("\n")
    );

    expect(res.status).toHaveBeenCalledWith(201);
    expect(res.json).toHaveBeenCalledWith(
      expect.objectContaining({
        success: true,
        order: validOrder
      })
    );
  });

  it("returns 400 when order data is invalid", async () => {
    const invalidOrder = {
      ...validOrder,
      total: -100
    };

    const req = { body: invalidOrder } as Request;
    const res = createResponseMock();

    await createOrder(req, res);

    expect(res.status).toHaveBeenCalledWith(400);
    expect(mockedSendTelegramMessage).not.toHaveBeenCalled();
  });

  it("returns 502 when Telegram notification fails", async () => {
    mockedSendTelegramMessage.mockRejectedValue(
      new Error("Telegram unavailable")
    );

    vi.spyOn(console, "error").mockImplementation(() => {});

    const req = { body: validOrder } as Request;
    const res = createResponseMock();

    await createOrder(req, res);

    expect(res.status).toHaveBeenCalledWith(502);
    expect(res.json).toHaveBeenCalledWith({
      success: false,
      message: "Failed to send order notification"
    });
  });
});