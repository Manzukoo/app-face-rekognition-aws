import express from "express";
import cors from "cors";
import apiRoutes from "./routes/biometric.routes.js";
import { errorHandler } from "./utils/errorHandler.js";
import logger from "./middlewares/logger.middleware.js";

const app = express();

app
  .use(cors())
  .use(express.json({ limit: "50mb" }))
  .use(express.urlencoded({ limit: "50mb", extended: true }))
  .use(logger)
  .use("/api/biometric", apiRoutes)

  .use((req, res) => {
    res.status(404).json({ ok: false, message: "Endpoint not found" });
  });

app.use(errorHandler);

export default app;
