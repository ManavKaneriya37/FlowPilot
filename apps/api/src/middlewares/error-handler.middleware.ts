import { ErrorRequestHandler } from "express";

const errorHandler: ErrorRequestHandler = (err, req, res, next) => {
  console.log(err);

  res.status(500).json({
    status: "error",
    message: "Internal server error",
  });
};

export default errorHandler;
 