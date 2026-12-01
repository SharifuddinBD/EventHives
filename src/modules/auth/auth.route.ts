import { Router } from "express";
import { validate } from "../../middleware/validate.middleware";
import { loginController, signupController } from "./auth.controller";
import { loginSchema, signupSchema } from "./auth.validation";

const router = Router();

router.post("/signup", validate(signupSchema), signupController);
router.post("/login", validate(loginSchema), loginController);

export default router;

