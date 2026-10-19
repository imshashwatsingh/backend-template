import { Router } from "express";

import * as exampleController from "./example.controller.js";
import validate from "../../common/middleware/validate.middleware.js";
import CreateExampleDto from "./dto/create-example.dto.js";
import UpdateExampleDto from "./dto/update-example.dto.js";
import { authenticate } from "../auth/auth.middleware.js";

const router = Router();

// Apply authentication middleware to all routes in this module
router.use(authenticate);

/**
 * POST /api/examples
 * Create a new example
 */
router.post("/", validate(CreateExampleDto), exampleController.createExample);

/**
 * GET /api/examples
 * List the authenticated user's examples
 */
router.get("/", exampleController.getExamples);

/**
 * GET /api/examples/:id
 * Get a single example
 */
router.get("/:id", exampleController.getExampleById);

/**
 * PUT /api/examples/:id
 * Update an example
 */
router.put("/:id", validate(UpdateExampleDto), exampleController.updateExample);

/**
 * DELETE /api/examples/:id
 * Soft delete an example
 */
router.delete("/:id", exampleController.deleteExample);

export default router;
