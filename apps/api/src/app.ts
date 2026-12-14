import express from "express";
const app = express();
import cors from "cors";

//routes
import healthRoutes from "./routes/health.routes.js";
import dbTestRoutes from "./routes/db-test.routes.js";
import taskRoutes from "./routes/tasks.routes.js";
import workspaceRoutes from "./routes/workspace.routes.js";
import authRoutes from "./routes/auth.routes.js";
import dashboardRoutes from "./routes/dashboard.routes.js";
import aiRoutes from "./routes/ai.routes.js";

//middlewares
import notFoundHandler from "./middlewares/not-found.middleware.js";
import errorHandler from "./middlewares/error-handler.middleware.js";

app.use(cors());
app.use(express.json());

app.get("/", (req, res) => {
  res.send("Welcome to FlowPilot API");
});

// API Routes
app.use("/api/health", healthRoutes);
app.use("/api/db-test", dbTestRoutes);
app.use("/api/tasks", taskRoutes);
app.use("/api/workspaces", workspaceRoutes);
app.use("/api/auth", authRoutes);
app.use("/api/dashboard", dashboardRoutes);
app.use("/api/ai", aiRoutes);

app.use(notFoundHandler);
app.use(errorHandler);

export default app;
