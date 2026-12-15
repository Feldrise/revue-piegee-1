import pg from "pg";

// Le pool de connexions du Service Bourse.
export const db = new pg.Pool({ connectionString: process.env.DATABASE_URL });
