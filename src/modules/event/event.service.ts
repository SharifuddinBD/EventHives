import { AppError } from "../../utils/AppError";
import {
  createEvent,
  deleteEventById,
  Event,
  EventWithOrganizer,
  findAllEvents,
  findEventById,
  findEventWithOrganizer,
  getSoldTickets,
  UpdateEventFields,
  updateEventById,
} from "./event.repository";
import { CreateEventInput, UpdateEventInput } from "./event.validation";

export const createEventService = async (
  input: CreateEventInput,
  organizerId: number
): Promise<Event> => {
  return createEvent(input, organizerId);
};

export const getAllEventsService = async (
  search?: string
): Promise<Event[]> => {
  return findAllEvents(search);
};

export const getEventByIdService = async (
  id: number
): Promise<EventWithOrganizer> => {
  const event = await findEventWithOrganizer(id);
  if (!event) {
    throw new AppError(404, "Event not found");
  }
  return event;
};

export const updateEventService = async (
  id: number,
  userId: number,
  input: UpdateEventInput
): Promise<Event> => {
  const event = await findEventById(id);
  if (!event) {
    throw new AppError(404, "Event not found");
  }
  if (event.organizer_id !== userId) {
    throw new AppError(403, "You can only update your own events");
  }

  const fields: UpdateEventFields = { ...input };

  if (input.total_seats !== undefined) {
    const sold = await getSoldTickets(id);
    const availableSeats = input.total_seats - sold;
    if (availableSeats < 0) {
      throw new AppError(
        400,
        "Total seats cannot be lower than the tickets already sold"
      );
    }
    fields.available_seats = availableSeats;
  }

  return updateEventById(id, fields);
};

export const deleteEventService = async (
  id: number,
  userId: number
): Promise<void> => {
  const event = await findEventById(id);
  if (!event) {
    throw new AppError(404, "Event not found");
  }
  if (event.organizer_id !== userId) {
    throw new AppError(403, "You can only delete your own events");
  }

  const sold = await getSoldTickets(id);
  if (sold > 0) {
    throw new AppError(
      400,
      "Cannot delete an event that has confirmed bookings"
    );
  }

  await deleteEventById(id);
};