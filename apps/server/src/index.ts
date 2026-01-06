import dotenv from "dotenv";

// Load .env FIRST before any other imports
dotenv.config();

import express from "express";
import cors from "cors";
import apiRoutes from "./routes/api";

const app = express();
const PORT = process.env.PORT || 4000;

app.use(cors());
app.use(express.urlencoded({ extended: true }));
app.use(express.json());

// Mount the Router
// Note: We mount at root '/' because the router contains paths like '/oauth/...' and '/api/...'
app.use("/", apiRoutes);

app.listen(PORT, () => {
  console.log(`Auth Server running at http://localhost:${PORT}`);
});
