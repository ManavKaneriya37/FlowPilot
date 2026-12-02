import { Router } from "express";
import pool from "../config/db";

const router = Router();

router.get("/", async (req, res) => {
  try {
    const result = await pool.query("SELECT NOW()");

    res.status(200).json({
      status: "success",
      message: "PostgreSQL connected successfully!",
      databaseTime: result.rows[0].now,
    });
  } catch (error) {
    console.error("Database connection error: ", error);

    res.status(500).json({
      status: "error",
      message: "Database connection failed",
    });
  }
});

export default router;
