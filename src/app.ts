import express from "express";
import { errorHandler } from "./middleware/error.middleware";
import authRoutes from "./modules/auth/auth.route";

const app = express();

app.use(express.json());

app.use("/api/v1/auth", authRoutes);

app.use(errorHandler);

export default app;