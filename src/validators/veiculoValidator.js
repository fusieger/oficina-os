const Joi = require('joi');
const { normalizarPlaca, validarPlaca } = require('../utils/validacoes');

const anoMaximo = new Date().getFullYear() + 1;

const veiculoSchema = Joi.object({
  placa: Joi.string()
    .required()
    .label('Placa')
    .custom((valor, helpers) => (validarPlaca(valor) ? normalizarPlaca(valor) : helpers.error('any.invalid'))),
  marca: Joi.string().trim().min(2).max(50).required().label('Marca'),
  modelo: Joi.string().trim().min(1).max(60).required().label('Modelo'),
  ano: Joi.number().integer().min(1950).max(anoMaximo).required().label('Ano'),
  clienteId: Joi.number().integer().positive().required().label('Cliente'),
});

module.exports = { veiculoSchema };
