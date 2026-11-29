// src/utils/AppError.js
// Erro "esperado" da aplicação: tem mensagem amigável e status HTTP.
// Ex.: throw new AppError('Cliente não encontrado.', 404);
class AppError extends Error {
  constructor(mensagem, status = 400, detalhes = null) {
    super(mensagem);
    this.name = 'AppError';
    this.status = status;
    this.detalhes = detalhes;
  }
}

module.exports = AppError;
