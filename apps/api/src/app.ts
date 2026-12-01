import express from "express";
const app = express();
import cors from "cors";

//routes
import healthRoutes from "./routes/health.routes.js";

//middlewares
import notFoundHandler from "./middlewares/not-found.middleware.js";
import errorHandler from "./middlewares/error-handler.middleware.js";

app.use(cors());
app.use(express.json());

app.get("/", (req, res) => {
  res.send("Welcome to FlowPilot API");
});

app.use("/api/health", healthRoutes);
app.use(notFoundHandler);
app.use(errorHandler);


export default app;
