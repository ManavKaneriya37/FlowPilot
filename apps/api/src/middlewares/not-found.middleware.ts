import { Request, Response } from "express";

const notFoundHandler = (req: Request, res: Response) => {
    res.status(404).json({
        status: "error",
        message: "Route not found",
        path: req.originalUrl
    })
};

export default notFoundHandler;