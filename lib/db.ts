import mysql, { RowDataPacket, OkPacket, ResultSetHeader } from "mysql2/promise"

// Create a connection pool
export const pool = mysql.createPool({
  host: process.env.MYSQL_HOST || "localhost",
  user: process.env.MYSQL_USER || "root",
  password: process.env.MYSQL_PASSWORD || "",
  database: process.env.MYSQL_DATABASE || "inventory_management",
  waitForConnections: true,
  connectionLimit: 10,
  queueLimit: 0,
})

// Helper function to execute queries with prepared statements
export async function executeQuery<T extends RowDataPacket[] | OkPacket | ResultSetHeader>(
  query: string,
  params: any[] = []
): Promise<T> {
  let connection;
  try {
    connection = await pool.getConnection();
    const [results] = await connection.execute<T>(query, params);
    return results;
  } catch (error) {
    console.error("Database query error:", error);
    throw error;
  } finally {
    if (connection) {
      connection.release();
    }
  }
}

// Helper function to execute queries without prepared statements
export async function executeQueryDirect<T extends RowDataPacket[] | OkPacket | ResultSetHeader>(
  query: string
): Promise<T> {
  let connection;
  try {
    connection = await pool.getConnection();
    const [results] = await connection.query<T>(query);
    return results;
  } catch (error) {
    console.error("Database query error:", error);
    throw error;
  } finally {
    if (connection) {
      connection.release();
    }
  }
}

// Test database connection
export async function testConnection() {
  try {
    const connection = await pool.getConnection();
    connection.release();
    return { success: true, message: "Database connection successful" };
  } catch (error) {
    console.error("Database connection error:", error);
    return { 
      success: false, 
      message: error instanceof Error ? error.message : "Failed to connect to database" 
    };
  }
}

