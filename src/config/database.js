// Cria a instância do Sequelize conectada ao PostgreSQL.
const { Sequelize } = require('sequelize');
const env = require('./env');

const sequelize = new Sequelize(env.banco.nome, env.banco.usuario, env.banco.senha, {
  host: env.banco.host,
  port: env.banco.porta,
  dialect: 'postgres',
  logging: false, // troque para console.log para ver o SQL gerado
  define: {
    underscored: true, // atributos camelCase no JS <-> colunas snake_case no banco
    timestamps: true,  // created_at / updated_at
  },
});

module.exports = sequelize;
