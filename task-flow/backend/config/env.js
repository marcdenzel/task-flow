
import dotenv from "dotenv";
import path from "node:path";

import { fileURLToPath } from "node:url";


const here  = path.dirname(fileURLToPath(import.meta.url));


dotenv.config({
    path: path.resolve(here, "../../.env"),
    quiet: true
})


// will fail fast at boot when a missing secret used to make jswwt sign couldnt be verified
const REQUIRED = ["MONGODB_URI", "JWT_SUPER_DUPER_SECRET_KEY"];

for(const key of REQUIRED){
    if(!process.env[key]){
        throw new Error(`Mssing required environment variables: ${key}`);
    }
}

// HS256 security depends on the secret being long and random. 32 chars is the
// practical minimum. Generate one with:
if (process.env.JWT_SUPER_DUPER_SECRET_KEY.length < 32) {
  throw new Error("JWT_SUPER_DUPER_SECRET_KEY must be at least 32 characters");
}