import "dotenv/config";
import { neon } from "@neondatabase/serverless";
import { drizzle } from "drizzle-orm/neon-http";
import * as esquema from "../Modelos/esquema.js";

export const db = drizzle(neon(process.env.DATABASE_URL), { schema: esquema });