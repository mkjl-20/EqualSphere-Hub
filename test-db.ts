import pg from 'pg';
import 'dotenv/config';

async function testConnection() {
    console.log("Testing connection to:", process.env.DATABASE_URL);
    const pool = new pg.Pool({
        connectionString: process.env.DATABASE_URL,
    });

    try {
        const client = await pool.connect();
        console.log("Successfully connected to the database!");
        const res = await client.query('SELECT current_database(), current_user');
        console.log("Current DB:", res.rows[0].current_database);
        console.log("Current User:", res.rows[0].current_user);
        client.release();
    } catch (err) {
        console.error("Connection error:", err.message);
    } finally {
        await pool.end();
    }
}

testConnection();
