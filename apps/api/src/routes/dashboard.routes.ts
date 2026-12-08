import authMiddleware, { AuthRequest } from "../middlewares/auth.middleware";
import { getDashboardStats } from "../services/dashboard.service";
import { Router } from "express";

const router = Router();

router.get("/stats", authMiddleware, async (req, res, next) => {
  try {
    const authReq = req as AuthRequest;

    const stats = await getDashboardStats(authReq.userId!);

    res.status(200).json({
      status: "success",
      data: stats,
    });
  } catch (error) {
    next(error);
  }
});


export default router;