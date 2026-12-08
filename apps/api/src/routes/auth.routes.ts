import { Router } from "express";
const router = Router();

import { getUserById, loginUser, registerUser } from "../services/auth.service";
import authMiddleware, { AuthRequest } from "../middlewares/auth.middleware";

router.post("/register", async (req, res, next) => {
  try {
    const { name, email, password } = req.body;

    if (typeof name !== "string" || name.trim().length < 2) {
      return res.status(400).json({
        status: "error",
        message: "Name must contain at least 2 characters",
      });
    }

    if (
      typeof email !== "string" ||
      !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)
    ) {
      return res.status(400).json({
        status: "error",
        message: "Valid email is required",
      });
    }

    if (
      typeof password !== "string" ||
      password.length < 8 ||
      password.length > 72
    ) {
      return res.status(400).json({
        status: "error",
        message: "Password must contain 8 to 72 characters",
      });
    }

    const user = await registerUser(
      name.trim(),
      email.trim().toLowerCase(),
      password,
    );

    res.status(201).json({
      status: "success",
      message: "User registered successfully",
      data: user,
    });
  } catch (error) {
    next(error);
  }
});

router.post("/login", async (req, res, next) => {
  try {
    const { email, password } = req.body;

    if (
      typeof email !== "string" ||
      !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)
    ) {
      return res.status(400).json({
        status: "error",
        message: "Valid email is required",
      });
    }

    if (typeof password !== "string" || password.length === 0) {
      return res.status(400).json({
        status: "error",
        message: "Password is required",
      });
    }

    const user = await loginUser(email.trim().toLowerCase(), password);

    if (!user) {
      return res.status(404).json({
        status: "error",
        message: "Invalid email or password",
      });
    }

    res.status(200).json({
      status: "success",
      message: "Login successful",
      data: {
        user: user.user,
        token: user.token,
      },
    });
  } catch (error) {
    next(error);
  }
});

router.get("/me", authMiddleware, async (req, res, next) => {
  try {
    const authReq = req as AuthRequest;

    const user = await getUserById(authReq.userId!);

    if (!user) {
      return res.status(404).json({
        status: "error",
        message: "User not found",
      });
    }

    res.status(200).json({
      status: "success",
      data: user,
    });
  } catch (error) {
    next(error);
  }
});

export default router;
