import { ErrorRequestHandler } from "express";

const errorHandler: ErrorRequestHandler = (err, req, res, next) => {
  console.log(err);

  if (err.code === "23505") {
    res.status(409).json({
      status: "error",
      message: "A record with this value already exists",
    });

    return;
  }
  
  res.status(500).json({
    status: "error",
    message: "Internal server error",
  });
};

export default errorHandler;
