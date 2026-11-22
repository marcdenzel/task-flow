// MUST be first — loads process.env before any other module reads it.
import "./config/env.js";

import app from "./app.js";
import connectDB from "./config/connectDatabase.js";
import dns from "node:dns";
dns.setServers(["8.8.8.8", "1.1.1.1"]);

const startServer = async () => {
    try {
        await connectDB();
        app.on("error", (error) => {
            console.log("Error : ", error);
            throw error;
        });

        app.listen(process.env.PORT || 6000, () => {
            console.log(`Listening to PORT: ${process.env.PORT || 6000}`)
        })
    } catch (e) {
        console.log(`Error connecting to the server!!! ${e}`)
    }
}

startServer();
