// Carrega automaticamente todos os models desta pasta e configura as associações.
// As tabelas são criadas pelo script database/schema.sql (não usamos sequelize.sync).
const fs = require('fs');
const path = require('path');
const { Sequelize, DataTypes } = require('sequelize');
const sequelize = require('../config/database');

const db = {};

fs.readdirSync(__dirname)
  .filter((arquivo) => arquivo !== 'index.js' && arquivo.endsWith('.js'))
  .forEach((arquivo) => {
    const definirModel = require(path.join(__dirname, arquivo));
    const model = definirModel(sequelize, DataTypes);
    db[model.name] = model;
  });

Object.values(db).forEach((model) => {
  if (typeof model.associate === 'function') {
    model.associate(db);
  }
});

db.sequelize = sequelize;
db.Sequelize = Sequelize;

module.exports = db;
