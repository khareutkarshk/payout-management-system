import express from "express";
import routes from "./routes";
import { errorHandler } from "./middlewares/error.middleware";
import cors from "cors";

const app = express();

app.use(express.json({ limit: "10kb" }));

app.get("/health", (_, res) => {
    res.status(200).json({
        success: true,
        message: "Server is running",
    });
});

app.use(cors());
app.use("/api", routes);
app.use(errorHandler);

export default app;