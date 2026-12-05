const Joi = require('joi');

const STATUS = ['aberta', 'em_andamento', 'concluida', 'cancelada'];

// Usado pelo administrador para abrir/editar a OS completa
const ordemSchema = Joi.object({
  veiculoId: Joi.number().integer().positive().required().label('Veículo'),
  servicoId: Joi.number().integer().positive().required().label('Serviço'),
  mecanicoId: Joi.number().integer().positive().required().label('Mecânico'),
  // Mantida como texto AAAA-MM-DD: converter para Date mudaria o dia por causa do fuso horário
  dataPrevisao: Joi.string()
    .pattern(/^\d{4}-\d{2}-\d{2}$/)
    .allow(null, '')
    .empty('')
    .default(null)
    .label('Data de previsão')
    .messages({ 'string.pattern.base': 'Data de previsão deve estar no formato AAAA-MM-DD.' }),
  status: Joi.string().valid(...STATUS).default('aberta').label('Status'),
  observacoes: Joi.string().trim().max(2000).allow('', null).empty('').default(null).label('Observações'),
  // Se não for informado, o service usa o preço base do serviço
  valor: Joi.number().precision(2).min(0).max(99999999).label('Valor'),
});

// Usado pelo mecânico (e também pelo admin) para atualizar o andamento
const andamentoSchema = Joi.object({
  status: Joi.string().valid(...STATUS).required().label('Status'),
  observacoes: Joi.string().trim().max(2000).allow('', null).empty('').default(null).label('Observações'),
});

module.exports = { ordemSchema, andamentoSchema, STATUS };
