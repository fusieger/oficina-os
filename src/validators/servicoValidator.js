const Joi = require('joi');

const servicoSchema = Joi.object({
  nome: Joi.string().trim().min(3).max(80).required().label('Nome'),
  descricao: Joi.string().trim().max(255).allow('', null).empty('').default(null).label('Descrição'),
  precoBase: Joi.number().precision(2).min(0).max(99999999).required().label('Preço base'),
  ativo: Joi.boolean().default(true).label('Ativo'),
});

module.exports = { servicoSchema };
