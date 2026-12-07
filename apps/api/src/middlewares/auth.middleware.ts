import { Request, Response, NextFunction } from "express";
import { verifyToken } from "../utils/jwt.utils";
import { doesNotMatch } from "node:assert";

export interface AuthRequest extends Request {
  userId?: number;
}

const authMiddleware = (
  req: AuthRequest,
  res: Response,
  next: NextFunction,
) => {
  try {
    const authHeader = req.headers.authorization;

    if (!authHeader || !authHeader.startsWith("Bearer ")) {
      return res.status(401).json({
        status: "error",
        message: "Authentication token is required",
      });
    }

    const token = authHeader.split(" ")[1];

    const decoded = verifyToken(token);

    if (typeof decoded === "string" || typeof decoded.userId !== "number") {
      return res.status(401).json({
        status: "error",
        message: "Invalid authentication token",
      });
    }

    req.userId = decoded.userId;

    next();
  } catch (error) {
    return res.status(401).json({
      status: "error",
      message: "Invalid or expired authentication token",
    });
  }
};

export default authMiddleware;
