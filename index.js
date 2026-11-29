// index.js - ponto de entrada
require('dotenv').config();

const app = require('./src/app');
const db = require('./src/models');

const PORTA = process.env.PORT || 3000;

if (!process.env.JWT_SECRET) {
  console.error('JWT_SECRET não definido. Copie .env.example para .env e preencha os valores.');
  process.exit(1);
}

// As tabelas são criadas pelo database/schema.sql (não usamos sync).
db.sequelize
  .authenticate()
  .then(() => {
    console.log('Conexão com o banco estabelecida.');
    app.listen(PORTA, () => {
      console.log(`Servidor rodando em http://localhost:${PORTA}`);
    });
  })
  .catch((erro) => {
    console.error('Não foi possível conectar ao banco:', erro.message);
    process.exit(1);
  });
