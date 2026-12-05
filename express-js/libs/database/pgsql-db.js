const { Pool } = require("pg");

const pool = new Pool({
  host: process.env.PGSQL_HOST,
  port: process.env.PGSQL_PORT,
  user: process.env.PGSQL_USER,
  password: process.env.PGSQL_PASS,
  database: process.env.PGSQL_DB,
});

module.exports = pool;
