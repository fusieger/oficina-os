const Joi = require('joi');

const camposComuns = {
  nome: Joi.string().trim().min(3).max(100).required().label('Nome'),
  email: Joi.string().trim().lowercase().email().max(120).required().label('E-mail'),
  perfil: Joi.string().valid('admin', 'mecanico').required().label('Perfil'),
  ativo: Joi.boolean().default(true).label('Ativo'),
};

const senha = Joi.string().min(6).max(72).label('Senha'); // bcrypt considera até 72 bytes

// Na criação a senha é obrigatória
const usuarioCriacaoSchema = Joi.object({ ...camposComuns, senha: senha.required() });

// Na edição a senha é opcional: em branco = mantém a atual
const usuarioEdicaoSchema = Joi.object({ ...camposComuns, senha: senha.allow('', null).empty('') });

const loginSchema = Joi.object({
  email: Joi.string().trim().lowercase().email().required().label('E-mail'),
  senha: Joi.string().required().label('Senha'),
});

module.exports = { usuarioCriacaoSchema, usuarioEdicaoSchema, loginSchema };
