// Ponto de entrada: testa a conexão com o banco e sobe o servidor HTTP.
const env = require('./config/env');
const app = require('./app');
const { sequelize } = require('./models');

async function iniciar() {
  try {
    await sequelize.authenticate();
    console.log('Conectado ao banco de dados.');
  } catch (erro) {
    console.error('Não foi possível conectar ao banco de dados:', erro.message);
    console.error('Confira as variáveis DB_* no arquivo .env e se o PostgreSQL está rodando.');
    process.exit(1);
  }

  app.listen(env.porta, () => {
    console.log(`Servidor rodando em http://localhost:${env.porta}`);
  });
}

iniciar();
