import { Router } from "express";
import { createOrder } from "../controllers/order.controller.js";
import { authenticateApikey } from "../middleware/api-key.middleware.js";

const router = Router();

router.post("/", authenticateApikey, createOrder);

export default router;