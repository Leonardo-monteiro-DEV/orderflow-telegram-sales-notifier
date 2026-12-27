import type { Request, Response, NextFunction } from "express";
import { timingSafeEqual } from "node:crypto";

export function authenticateApikey(
    req: Request,
    res: Response,
    next: NextFunction
): void {
    const apiKey = req.headers["x-api-key"];
    const expectedApiKey = process.env.API_KEY;

    if (
        typeof apiKey !== "string" ||
        !expectedApiKey
    ) {
        res.status(401).json({
            success: false,
            message: "Unauthorized"
        });
        return;
    }

    const providedBuffer = Buffer.from(apiKey);
    const expectedBuffer = Buffer.from(expectedApiKey);

    if (
        providedBuffer.length !== expectedBuffer.length ||
        !timingSafeEqual(providedBuffer, expectedBuffer)
    ) {
        res.status(401).json({
            succes:false,
            message: "Unauthorized"
        });
        return;
    }

    next();
}