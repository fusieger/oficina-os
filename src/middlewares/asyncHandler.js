// src/middlewares/asyncHandler.js
// Envolve funções async para que qualquer erro (rejeição de Promise)
// seja encaminhado ao errorHandler via next(erro), sem try/catch repetido.
const asyncHandler = (funcao) => (req, res, next) =>
  Promise.resolve(funcao(req, res, next)).catch(next);

module.exports = asyncHandler;
