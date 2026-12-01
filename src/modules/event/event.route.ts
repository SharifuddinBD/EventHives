import { Router } from "express";
import { authenticate, authorize } from "../../middleware/auth.middleware";
import { validate } from "../../middleware/validate.middleware";
import {
  createEventController,
  deleteEventController,
  getAllEventsController,
  getEventByIdController,
  updateEventController,
} from "./event.controller";
import {
  createEventSchema,
  eventIdParamSchema,
  searchQuerySchema,
  updateEventSchema,
} from "./event.validation";

const router = Router();

router.post(
  "/",
  authenticate,
  authorize("organizer"),
  validate(createEventSchema),
  createEventController
);

router.get("/", validate(searchQuerySchema, "query"), getAllEventsController);

router.get(
  "/:id",
  validate(eventIdParamSchema, "params"),
  getEventByIdController
);

router.patch(
  "/:id",
  authenticate,
  authorize("organizer"),
  validate(eventIdParamSchema, "params"),
  validate(updateEventSchema),
  updateEventController
);

router.delete(
  "/:id",
  authenticate,
  authorize("organizer"),
  validate(eventIdParamSchema, "params"),
  deleteEventController
);

export default router;