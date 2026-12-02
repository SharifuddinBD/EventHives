"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = __importDefault(require("express"));
const error_middleware_1 = require("./middleware/error.middleware");
const auth_route_1 = __importDefault(require("./modules/auth/auth.route"));
const booking_route_1 = __importDefault(require("./modules/booking/booking.route"));
const event_route_1 = __importDefault(require("./modules/event/event.route"));
const app = (0, express_1.default)();
app.use(express_1.default.json());
app.use("/api/v1/auth", auth_route_1.default);
app.use("/api/v1/events", event_route_1.default);
app.use("/api/v1/bookings", booking_route_1.default);
app.use(error_middleware_1.errorHandler);
exports.default = app;
