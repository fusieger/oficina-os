const Joi = require('joi');
const { somenteDigitos, validarCpf } = require('../utils/validacoes');

const clienteSchema = Joi.object({
  nome: Joi.string().trim().min(3).max(100).required().label('Nome'),
  cpf: Joi.string()
    .required()
    .label('CPF')
    .custom((valor, helpers) => (validarCpf(valor) ? somenteDigitos(valor) : helpers.error('any.invalid'))),
  telefone: Joi.string()
    .required()
    .label('Telefone')
    .custom((valor, helpers) => {
      const digitos = somenteDigitos(valor);
      return digitos.length === 10 || digitos.length === 11 ? digitos : helpers.error('any.invalid');
    }),
  email: Joi.string().trim().lowercase().email().max(120).allow('', null).empty('').default(null).label('E-mail'),
});

module.exports = { clienteSchema };
