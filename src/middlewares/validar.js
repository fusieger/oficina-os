// Valida req.body com um schema Joi. Se estiver tudo certo, substitui o body
// pelos valores já limpos/convertidos (ex.: CPF só com dígitos, placa maiúscula).
const ErroApp = require('../utils/ErroApp');

// Mensagens em português para os erros mais comuns do Joi
const mensagens = {
  'any.required': '{{#label}} é obrigatório(a).',
  'any.invalid': '{{#label}} é inválido(a).',
  'any.only': '{{#label}} possui um valor não permitido.',
  'string.base': '{{#label}} deve ser um texto.',
  'string.empty': '{{#label}} é obrigatório(a).',
  'string.min': '{{#label}} deve ter pelo menos {{#limit}} caracteres.',
  'string.max': '{{#label}} deve ter no máximo {{#limit}} caracteres.',
  'string.email': '{{#label}} deve ser um e-mail válido.',
  'number.base': '{{#label}} deve ser um número.',
  'number.integer': '{{#label}} deve ser um número inteiro.',
  'number.min': '{{#label}} deve ser maior ou igual a {{#limit}}.',
  'number.max': '{{#label}} deve ser menor ou igual a {{#limit}}.',
  'number.positive': '{{#label}} é inválido(a).',
  'date.base': '{{#label}} deve ser uma data válida.',
  'date.format': '{{#label}} deve ser uma data válida.',
  'boolean.base': '{{#label}} deve ser verdadeiro ou falso.',
};

function validar(schema) {
  return (req, res, next) => {
    const { error, value } = schema.validate(req.body ?? {}, {
      abortEarly: false,   // devolve todos os erros de uma vez
      stripUnknown: true,  // ignora campos que não estão no schema
      messages: mensagens,
      errors: { wrap: { label: false } },
    });

    if (error) {
      const detalhes = error.details.map((d) => ({ campo: d.path.join('.'), mensagem: d.message }));
      return next(new ErroApp('Verifique os campos do formulário.', 400, detalhes));
    }

    req.body = value;
    return next();
  };
}

module.exports = validar;
