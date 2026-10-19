import { Router } from "express";
import * as healthController from "./health.controller.js";

const router = Router();

/**
 * GET /health
 * Liveness/readiness probe.
 */
router.get("/", healthController.getHealth);

export default router;
