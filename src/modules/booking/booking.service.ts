import { AppError } from "../../utils/AppError";
import { findEventById } from "../event/event.repository";
import {
  Booking,
  cancelBookingWithSeatRestore,
  createBookingWithSeatUpdate,
  findBookingById,
  findBookingsByAttendee,
  UserBooking,
} from "./booking.repository";
import { CreateBookingInput } from "./booking.validation";

export const createBookingService = async (
  input: CreateBookingInput,
  userId: number
): Promise<Booking> => {
  const event = await findEventById(input.event_id);
  if (!event) {
    throw new AppError(404, "Event not found");
  }

  if (event.organizer_id === userId) {
    throw new AppError(403, "Organizers cannot book tickets for their own events");
  }

  if (event.date.getTime() <= Date.now()) {
    throw new AppError(400, "Cannot book tickets for an event that has already passed");
  }

  if (event.available_seats < input.tickets_booked) {
    throw new AppError(400, "Insufficient available seats for this event");
  }

  const booking = await createBookingWithSeatUpdate(
    input.event_id,
    userId,
    input.tickets_booked
  );

  // Seats ran out between the check above and the update (another booking got them first)
  if (!booking) {
    throw new AppError(400, "Insufficient available seats for this event");
  }

  return booking;
};

export const getMyBookingsService = async (
  userId: number
): Promise<UserBooking[]> => {
  return findBookingsByAttendee(userId);
};

export const cancelBookingService = async (
  bookingId: number,
  userId: number
): Promise<Booking> => {
  const existing = await findBookingById(bookingId);
  if (!existing) {
    throw new AppError(404, "Booking not found");
  }

  if (existing.attendee_id !== userId) {
    throw new AppError(403, "You can only cancel your own bookings");
  }

  if (existing.status === "cancelled") {
    throw new AppError(409, "Booking is already cancelled");
  }

  if (existing.event_date.getTime() <= Date.now()) {
    throw new AppError(400, "Cannot cancel a booking after the event has started");
  }

  const cancelled = await cancelBookingWithSeatRestore(bookingId);

  // Another request cancelled it first
  if (!cancelled) {
    throw new AppError(409, "Booking is already cancelled");
  }

  return cancelled;
};
