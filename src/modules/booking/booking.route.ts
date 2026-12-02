import { Router } from "express";
import { authenticate } from "../../middleware/auth.middleware";
import { validate } from "../../middleware/validate.middleware";
import {
  cancelBookingController,
  createBookingController,
  getMyBookingsController,
} from "./booking.controller";
import {
  bookingIdParamSchema,
  createBookingSchema,
} from "./booking.validation";

const router = Router();

router.post(
  "/",
  authenticate,
  validate(createBookingSchema),
  createBookingController
);

router.get("/", authenticate, getMyBookingsController);

router.patch(
  "/:id/cancel",
  authenticate,
  validate(bookingIdParamSchema, "params"),
  cancelBookingController
);

export default router;