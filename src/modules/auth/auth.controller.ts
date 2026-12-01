import { Request, Response } from "express";
import * as authService from "./auth.service";

export const signupController = async (
  req: Request,
  res: Response
): Promise<void> => {
  const user = await authService.signup(req.body);

  res.status(201).json({
    success: true,
    message: "User registered successfully",
    data: user,
  });
};

export const loginController = async (
  req: Request,
  res: Response
): Promise<void> => {
  const result = await authService.login(req.body);

  res.status(200).json({
    success: true,
    message: "Login successful",
    data: result,
  });
};

