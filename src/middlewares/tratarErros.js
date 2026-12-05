// Middleware central de erros: transforma qualquer erro em uma resposta JSON
// com mensagem clara, sem expor stack trace ou detalhes do banco ao usuário.
const {
  UniqueConstraintError,
  ForeignKeyConstraintError,
  ValidationError,
  ConnectionError,
} = require('sequelize');
const ErroApp = require('../utils/ErroApp');

// Nomes amigáveis para campos únicos
const camposUnicos = {
  cpf: 'Já existe um cliente com este CPF.',
  placa: 'Já existe um veículo com esta placa.',
  email: 'Este e-mail já está em uso.',
  nome: 'Já existe um registro com este nome.',
};

// Rota /api inexistente
function rotaNaoEncontrada(req, res, next) {
  next(new ErroApp('Recurso não encontrado.', 404));
}

// eslint-disable-next-line no-unused-vars
function tratarErros(erro, req, res, next) {
  if (erro instanceof ErroApp) {
    return res.status(erro.status).json({ erro: erro.message, detalhes: erro.detalhes });
  }

  if (erro instanceof UniqueConstraintError) {
    const campo = erro.errors?.[0]?.path;
    return res.status(409).json({ erro: camposUnicos[campo] || 'Registro duplicado.' });
  }

  if (erro instanceof ForeignKeyConstraintError) {
    // Ex.: excluir cliente que ainda tem veículos, ou OS apontando para id inexistente
    const mensagem = req.method === 'DELETE'
      ? 'Não é possível excluir: existem registros vinculados a este item.'
      : 'Um dos registros relacionados não existe.';
    return res.status(409).json({ erro: mensagem });
  }

  if (erro instanceof ValidationError) {
    return res.status(400).json({ erro: 'Dados inválidos.' });
  }

  if (erro instanceof ConnectionError) {
    console.error('[banco]', erro.message);
    return res.status(503).json({ erro: 'Banco de dados indisponível. Tente novamente em instantes.' });
  }

  // JSON mal formado enviado no corpo
  if (erro.type === 'entity.parse.failed') {
    return res.status(400).json({ erro: 'Corpo da requisição inválido.' });
  }

  // Erro inesperado: registra no servidor e devolve mensagem genérica
  console.error(erro);
  return res.status(500).json({ erro: 'Erro interno no servidor. Tente novamente mais tarde.' });
}

module.exports = { tratarErros, rotaNaoEncontrada };
