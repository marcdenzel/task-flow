
import "./config/env.js"
import app from "./app.js"

import connectDB from "./config/connectDatabase.js"
import dns from "node:dns"
dns.setServers(["8.8.8.8" , "1.1.1.1"]);


const startServer = async () => {
    try {
        await connectDB();
        app.on("error", (error) => {
            console.log("Error : ", error)
            throw error;
        });

        const PORT = process.env.PORT || 5000;
        
        app.listen(PORT , () => {
            console.log(`Listening to PORT: ${PORT}`)
        })
    } catch (e) {
        console.log(`Error connecting to the server!!! ${e}`);
        process.exit(1);
    }
}

startServer();