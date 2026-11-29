// config/config.js
// Centraliza a leitura das variáveis de ambiente do banco.
// Nenhuma credencial fica no código: tudo vem do arquivo .env.
require('dotenv').config();

module.exports = {
  host: process.env.DB_HOST || 'localhost',
  port: parseInt(process.env.DB_PORT, 10) || 5432,
  database: process.env.DB_NAME || 'oficina_os',
  username: process.env.DB_USER || 'postgres',
  password: process.env.DB_PASSWORD || null,
  dialect: 'postgres',
};
