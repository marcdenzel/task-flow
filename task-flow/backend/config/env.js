// Single place that loads .env, using an absolute path so it works no matter
// which directory the process was started from (project root, backend/, tests).
import dotenv from "dotenv";
import path from "node:path";
import { fileURLToPath } from "node:url";

const here = path.dirname(fileURLToPath(import.meta.url));

// backend/config/ -> ../../ = project root
dotenv.config({ path: path.resolve(here, "../../.env") });
