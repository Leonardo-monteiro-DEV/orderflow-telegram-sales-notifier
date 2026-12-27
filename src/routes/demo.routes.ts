import { Router } from "express";
import { simulateSale } from "../controllers/demo.controller.js";
import { demoRateLimit } from "../middleware/demo-rate-limit.middleware.js";

const router = Router();

router.post("/simulate-sale", demoRateLimit, simulateSale);

export default router;
