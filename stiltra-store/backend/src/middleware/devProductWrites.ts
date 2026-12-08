import type {
  Request,
  Response,
  NextFunction,
} from "express";

import { timingSafeEqual } from "node:crypto";
import { env } from "../config/env";

export const devProductWrites = (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  // Never enable this development endpoint in production

  console.log("Product API configuration:", {
  environment: env.nodeEnv,
  writesEnabled: env.enableDevProductWrites,
  keyConfigured: env.devProductWriteKey.length >= 16,
  configuredKeyLength: env.devProductWriteKey.length,
  requestHeaderPresent: Boolean(
    req.header("x-dev-product-key")
  ),
  requestHeaderLength:
    req.header("x-dev-product-key")?.length ?? 0,
    });


  if (
    env.nodeEnv === "production" ||
    !env.enableDevProductWrites
  ) {
    res.status(403).json({
      success: false,
      message: "Product writes are disabled",
    });
    return;
  }

  const expected = env.devProductWriteKey;
  const provided = req.header("x-dev-product-key");

  if (!expected || expected.length < 16 || !provided) {
    res.status(401).json({
      success: false,
      message: "Invalid development product key",
    });
    return;
  }

  const expectedBuffer = Buffer.from(expected);
  const providedBuffer = Buffer.from(provided);

  if (
    expectedBuffer.length !== providedBuffer.length ||
    !timingSafeEqual(expectedBuffer, providedBuffer)
  ) {
    res.status(401).json({
      success: false,
      message: "Invalid development product key",
    });
    return;
  }

  next();
};