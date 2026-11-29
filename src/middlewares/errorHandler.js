// src/middlewares/errorHandler.js
// Ponto único de tratamento de erros da API.
// Sempre responde JSON no formato { erro: 'mensagem', detalhes?: [...] }
// e NUNCA envia stack trace ou SQL para o usuário (só no console do servidor).
const {
  ValidationError,
  UniqueConstraintError,
  ForeignKeyConstraintError,
  ConnectionError,
  DatabaseError,
} = require('sequelize');
const AppError = require('../utils/AppError');

// Mensagens para campos únicos, a partir do nome da coluna
const MENSAGENS_DUPLICIDADE = {
  email: 'Já existe um cadastro com este e-mail.',
  cpf: 'Já existe um cliente com este CPF.',
  placa: 'Já existe um veículo com esta placa.',
  nome: 'Já existe um registro com este nome.',
};

// eslint-disable-next-line no-unused-vars
function errorHandler(erro, req, res, next) {
  // Erros esperados lançados pelo próprio código
  if (erro instanceof AppError) {
    return res.status(erro.status).json({ erro: erro.message, detalhes: erro.detalhes || undefined });
  }

  // Campo único repetido (precisa vir antes de ValidationError, pois herda dele)
  if (erro instanceof UniqueConstraintError) {
    const campo = erro.errors?.[0]?.path;
    return res.status(409).json({ erro: MENSAGENS_DUPLICIDADE[campo] || 'Registro duplicado.' });
  }

  // Validações definidas nos models
  if (erro instanceof ValidationError) {
    const detalhes = erro.errors.map((item) => ({ campo: item.path, mensagem: item.message }));
    return res.status(400).json({ erro: 'Verifique os dados informados.', detalhes });
  }

  // Exclusão de registro que ainda é usado por outro (ex.: cliente com veículos)
  if (erro instanceof ForeignKeyConstraintError) {
    return res.status(409).json({
      erro: 'Operação não permitida: este registro está vinculado a outros cadastros.',
    });
  }

  // Banco fora do ar
  if (erro instanceof ConnectionError) {
    console.error('[BANCO]', erro.message);
    return res.status(503).json({ erro: 'Banco de dados indisponível. Tente novamente em instantes.' });
  }

  // JSON mal formado no corpo da requisição
  if (erro.type === 'entity.parse.failed') {
    return res.status(400).json({ erro: 'Dados enviados em formato inválido.' });
  }

  if (erro instanceof DatabaseError) {
    console.error('[BANCO]', erro.message);
  } else {
    console.error('[ERRO]', erro);
  }
  return res.status(500).json({ erro: 'Erro interno no servidor. Tente novamente mais tarde.' });
}

module.exports = errorHandler;
