
import dotenv from "dotenv";
import path from "node:path";

import { fileURLToPath } from "node:url";


const here  = path.dirname(fileURLToPath(import.meta.url));


dotenv.config({
    path: path.resolve(here, "../../.env"),
    quiet: true
})


// will fail fast at boot when a missing secret used to make jswwt sign couldnt be verified

for(const key of REQUIRED){
    if(!process.env[key]){
        throw new Error(`Mssing required environment variables: ${key}`)
    }
}