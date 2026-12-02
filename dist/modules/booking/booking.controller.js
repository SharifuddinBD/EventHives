"use strict";
var __createBinding = (this && this.__createBinding) || (Object.create ? (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    var desc = Object.getOwnPropertyDescriptor(m, k);
    if (!desc || ("get" in desc ? !m.__esModule : desc.writable || desc.configurable)) {
      desc = { enumerable: true, get: function() { return m[k]; } };
    }
    Object.defineProperty(o, k2, desc);
}) : (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    o[k2] = m[k];
}));
var __setModuleDefault = (this && this.__setModuleDefault) || (Object.create ? (function(o, v) {
    Object.defineProperty(o, "default", { enumerable: true, value: v });
}) : function(o, v) {
    o["default"] = v;
});
var __importStar = (this && this.__importStar) || (function () {
    var ownKeys = function(o) {
        ownKeys = Object.getOwnPropertyNames || function (o) {
            var ar = [];
            for (var k in o) if (Object.prototype.hasOwnProperty.call(o, k)) ar[ar.length] = k;
            return ar;
        };
        return ownKeys(o);
    };
    return function (mod) {
        if (mod && mod.__esModule) return mod;
        var result = {};
        if (mod != null) for (var k = ownKeys(mod), i = 0; i < k.length; i++) if (k[i] !== "default") __createBinding(result, mod, k[i]);
        __setModuleDefault(result, mod);
        return result;
    };
})();
Object.defineProperty(exports, "__esModule", { value: true });
exports.cancelBookingController = exports.getMyBookingsController = exports.createBookingController = void 0;
const bookingService = __importStar(require("./booking.service"));
const createBookingController = async (req, res) => {
    const booking = await bookingService.createBookingService(req.body, req.user.id);
    res.status(201).json({
        success: true,
        message: "Tickets booked successfully",
        data: booking,
    });
};
exports.createBookingController = createBookingController;
const getMyBookingsController = async (req, res) => {
    const bookings = await bookingService.getMyBookingsService(req.user.id);
    res.status(200).json({
        success: true,
        message: "Bookings retrieved successfully",
        data: bookings,
    });
};
exports.getMyBookingsController = getMyBookingsController;
const cancelBookingController = async (req, res) => {
    const booking = await bookingService.cancelBookingService(Number(req.params.id), req.user.id);
    res.status(200).json({
        success: true,
        message: "Booking cancelled successfully",
        data: booking,
    });
};
exports.cancelBookingController = cancelBookingController;
