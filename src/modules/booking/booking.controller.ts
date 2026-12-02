import { Request, Response } from "express";
import * as bookingService from "./booking.service";

export const createBookingController = async (
  req: Request,
  res: Response
): Promise<void> => {
  const booking = await bookingService.createBookingService(
    req.body,
    req.user!.id
  );

  res.status(201).json({
    success: true,
    message: "Tickets booked successfully",
    data: booking,
  });
};

export const getMyBookingsController = async (
  req: Request,
  res: Response
): Promise<void> => {
  const bookings = await bookingService.getMyBookingsService(req.user!.id);

  res.status(200).json({
    success: true,
    message: "Bookings retrieved successfully",
    data: bookings,
  });
};

export const cancelBookingController = async (
  req: Request,
  res: Response
): Promise<void> => {
  const booking = await bookingService.cancelBookingService(
    Number(req.params.id),
    req.user!.id
  );

  res.status(200).json({
    success: true,
    message: "Booking cancelled successfully",
    data: booking,
  });
};
