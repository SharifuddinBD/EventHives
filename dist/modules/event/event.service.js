"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.deleteEventService = exports.updateEventService = exports.getEventByIdService = exports.getAllEventsService = exports.createEventService = void 0;
const AppError_1 = require("../../utils/AppError");
const event_repository_1 = require("./event.repository");
const createEventService = async (input, organizerId) => {
    return (0, event_repository_1.createEvent)(input, organizerId);
};
exports.createEventService = createEventService;
const getAllEventsService = async (search) => {
    return (0, event_repository_1.findAllEvents)(search);
};
exports.getAllEventsService = getAllEventsService;
const getEventByIdService = async (id) => {
    const event = await (0, event_repository_1.findEventWithOrganizer)(id);
    if (!event) {
        throw new AppError_1.AppError(404, "Event not found");
    }
    return event;
};
exports.getEventByIdService = getEventByIdService;
const updateEventService = async (id, userId, input) => {
    const event = await (0, event_repository_1.findEventById)(id);
    if (!event) {
        throw new AppError_1.AppError(404, "Event not found");
    }
    if (event.organizer_id !== userId) {
        throw new AppError_1.AppError(403, "You can only update your own events");
    }
    const fields = { ...input };
    if (input.total_seats !== undefined) {
        const sold = await (0, event_repository_1.getSoldTickets)(id);
        const availableSeats = input.total_seats - sold;
        if (availableSeats < 0) {
            throw new AppError_1.AppError(400, "Total seats cannot be lower than the tickets already sold");
        }
        fields.available_seats = availableSeats;
    }
    return (0, event_repository_1.updateEventById)(id, fields);
};
exports.updateEventService = updateEventService;
const deleteEventService = async (id, userId) => {
    const event = await (0, event_repository_1.findEventById)(id);
    if (!event) {
        throw new AppError_1.AppError(404, "Event not found");
    }
    if (event.organizer_id !== userId) {
        throw new AppError_1.AppError(403, "You can only delete your own events");
    }
    const sold = await (0, event_repository_1.getSoldTickets)(id);
    if (sold > 0) {
        throw new AppError_1.AppError(400, "Cannot delete an event that has confirmed bookings");
    }
    await (0, event_repository_1.deleteEventById)(id);
};
exports.deleteEventService = deleteEventService;
