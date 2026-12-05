// Carrega as variáveis do arquivo .env e verifica se as obrigatórias existem.
// Assim o servidor falha logo ao iniciar, com uma mensagem clara, em vez de
// quebrar no meio de uma requisição.
require('dotenv').config();

const obrigatorias = ['DB_NAME', 'DB_USER', 'DB_PASS', 'JWT_SECRET'];
const faltando = obrigatorias.filter((nome) => !process.env[nome]);

if (faltando.length > 0) {
  console.error(`Variáveis de ambiente ausentes: ${faltando.join(', ')}.`);
  console.error('Copie o arquivo .env.example para .env e preencha os valores.');
  process.exit(1);
}

module.exports = {
  porta: Number(process.env.PORT) || 3000,
  emProducao: process.env.NODE_ENV === 'production',
  banco: {
    host: process.env.DB_HOST || 'localhost',
    porta: Number(process.env.DB_PORT) || 5432,
    nome: process.env.DB_NAME,
    usuario: process.env.DB_USER,
    senha: process.env.DB_PASS,
  },
  jwt: {
    segredo: process.env.JWT_SECRET,
    expiraEm: process.env.JWT_EXPIRES_IN || '8h',
  },
};
