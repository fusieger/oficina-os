// config/localConnection.js
// Instância única do Sequelize, compartilhada por todos os models (DRY).
const { Sequelize } = require('sequelize');
const config = require('./config');

const sequelize = new Sequelize(config.database, config.username, config.password, {
  host: config.host,
  port: config.port,
  dialect: config.dialect,
  logging: false,
  define: {
    // As tabelas são criadas pelo database/schema.sql, então:
    freezeTableName: true, // não pluralizar nomes de tabela
    underscored: true,     // atributos em camelCase <-> colunas em snake_case
    timestamps: false,     // datas são controladas pelas próprias colunas
  },
});

module.exports = sequelize;
