// src/models/index.js
// Carrega automaticamente todos os models desta pasta e registra as associações.
// Controllers e services importam apenas este arquivo: const db = require('../models');
const fs = require('fs');
const path = require('path');
const Sequelize = require('sequelize');
const sequelize = require('../../config/localConnection');

const db = {};
const nomeDesteArquivo = path.basename(__filename);

// 1. Cada arquivo de model exporta uma função (sequelize, DataTypes) => Model
fs.readdirSync(__dirname)
  .filter((arquivo) => arquivo !== nomeDesteArquivo && arquivo.endsWith('.js'))
  .forEach((arquivo) => {
    const model = require(path.join(__dirname, arquivo))(sequelize, Sequelize.DataTypes);
    db[model.name] = model;
  });

// 2. Depois que todos existem, cada model registra suas associações
Object.values(db).forEach((model) => {
  if (typeof model.associate === 'function') {
    model.associate(db);
  }
});

db.sequelize = sequelize;
db.Sequelize = Sequelize;

module.exports = db;
