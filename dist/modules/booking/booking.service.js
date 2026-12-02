"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.cancelBookingService = exports.getMyBookingsService = exports.createBookingService = void 0;
const AppError_1 = require("../../utils/AppError");
const event_repository_1 = require("../event/event.repository");
const booking_repository_1 = require("./booking.repository");
const createBookingService = async (input, userId) => {
    const event = await (0, event_repository_1.findEventById)(input.event_id);
    if (!event) {
        throw new AppError_1.AppError(404, "Event not found");
    }
    if (event.organizer_id === userId) {
        throw new AppError_1.AppError(403, "Organizers cannot book tickets for their own events");
    }
    if (event.date.getTime() <= Date.now()) {
        throw new AppError_1.AppError(400, "Cannot book tickets for an event that has already passed");
    }
    if (event.available_seats < input.tickets_booked) {
        throw new AppError_1.AppError(400, "Insufficient available seats for this event");
    }
    const booking = await (0, booking_repository_1.createBookingWithSeatUpdate)(input.event_id, userId, input.tickets_booked);
    // Seats ran out between the check above and the update (another booking got them first)
    if (!booking) {
        throw new AppError_1.AppError(400, "Insufficient available seats for this event");
    }
    return booking;
};
exports.createBookingService = createBookingService;
const getMyBookingsService = async (userId) => {
    return (0, booking_repository_1.findBookingsByAttendee)(userId);
};
exports.getMyBookingsService = getMyBookingsService;
const cancelBookingService = async (bookingId, userId) => {
    const existing = await (0, booking_repository_1.findBookingById)(bookingId);
    if (!existing) {
        throw new AppError_1.AppError(404, "Booking not found");
    }
    if (existing.attendee_id !== userId) {
        throw new AppError_1.AppError(403, "You can only cancel your own bookings");
    }
    if (existing.status === "cancelled") {
        throw new AppError_1.AppError(409, "Booking is already cancelled");
    }
    if (existing.event_date.getTime() <= Date.now()) {
        throw new AppError_1.AppError(400, "Cannot cancel a booking after the event has started");
    }
    const cancelled = await (0, booking_repository_1.cancelBookingWithSeatRestore)(bookingId);
    // Another request cancelled it first
    if (!cancelled) {
        throw new AppError_1.AppError(409, "Booking is already cancelled");
    }
    return cancelled;
};
exports.cancelBookingService = cancelBookingService;
