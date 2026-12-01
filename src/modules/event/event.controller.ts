import { Request, Response } from "express";
import * as eventService from "./event.service";

export const createEventController = async (
  req: Request,
  res: Response
): Promise<void> => {
  const event = await eventService.createEventService(req.body, req.user!.id);

  res.status(201).json({
    success: true,
    message: "Event created successfully",
    data: event,
  });
};

export const getAllEventsController = async (
  req: Request,
  res: Response
): Promise<void> => {
  const search =
    typeof req.query.search === "string" ? req.query.search : undefined;

  const events = await eventService.getAllEventsService(search);

  res.status(200).json({
    success: true,
    message: "Events retrieved successfully",
    data: events,
  });
};

export const getEventByIdController = async (
  req: Request,
  res: Response
): Promise<void> => {
  const event = await eventService.getEventByIdService(Number(req.params.id));

  res.status(200).json({
    success: true,
    message: "Event retrieved successfully",
    data: event,
  });
};

export const updateEventController = async (
  req: Request,
  res: Response
): Promise<void> => {
  const event = await eventService.updateEventService(
    Number(req.params.id),
    req.user!.id,
    req.body
  );

  res.status(200).json({
    success: true,
    message: "Event updated successfully",
    data: event,
  });
};

export const deleteEventController = async (
  req: Request,
  res: Response
): Promise<void> => {
  await eventService.deleteEventService(Number(req.params.id), req.user!.id);

  res.status(200).json({
    success: true,
    message: "Event deleted successfully",
    data: null,
  });
};
