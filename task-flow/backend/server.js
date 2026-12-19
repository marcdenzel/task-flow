import "./config/env.js";
import app from "./app.js";

import connectDB from "./config/connectDatabase.js";
import { ensureDefaultColumns } from "./config/seedColumns.js";
import dns from "node:dns";

// Local Windows networks often need a public resolver for Atlas SRV records.
// Render must keep the platform resolver; forcing 8.8.8.8 there can fail at boot.
if (process.env.NODE_ENV !== "production") {
  dns.setServers(["8.8.8.8", "1.1.1.1"]);
}

const startServer = async () => {
  try {
    await connectDB();
    await ensureDefaultColumns();

    const PORT = Number(process.env.PORT) || 5000;

    const server = app.listen(PORT, "0.0.0.0", () => {
      console.log(`Listening on 0.0.0.0:${PORT}`);
    });

    server.on("error", (error) => {
      console.error("Server error:", error);
      process.exit(1);
    });
  } catch (e) {
    console.error(`Error connecting to the server!!! ${e}`);
    process.exit(1);
  }
};

startServer();
