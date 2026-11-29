// src/models/veiculo.js
const { validarPlaca } = require('../utils/validacoes');

module.exports = (sequelize, DataTypes) => {
  const Veiculo = sequelize.define(
    'Veiculo',
    {
      id: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
      placa: {
        type: DataTypes.STRING(7),
        allowNull: false,
        unique: true,
        validate: {
          placaValida(valor) {
            if (!validarPlaca(valor)) throw new Error('Placa inválida. Use ABC1234 ou ABC1D23.');
          },
        },
      },
      marca: {
        type: DataTypes.STRING(50),
        allowNull: false,
        validate: { notEmpty: { msg: 'A marca é obrigatória.' } },
      },
      modelo: {
        type: DataTypes.STRING(60),
        allowNull: false,
        validate: { notEmpty: { msg: 'O modelo é obrigatório.' } },
      },
      ano: {
        type: DataTypes.SMALLINT,
        allowNull: false,
        validate: {
          isInt: { msg: 'O ano deve ser um número inteiro.' },
          min: { args: [1950], msg: 'Ano mínimo: 1950.' },
          max: { args: [2100], msg: 'Ano inválido.' },
        },
      },
      clienteId: { type: DataTypes.INTEGER, allowNull: false },
      criadoEm: { type: DataTypes.DATE, defaultValue: DataTypes.NOW },
    },
    { tableName: 'veiculos' }
  );

  Veiculo.associate = (models) => {
    Veiculo.belongsTo(models.Cliente, { foreignKey: 'clienteId', as: 'cliente' });
    Veiculo.hasMany(models.OrdemServico, { foreignKey: 'veiculoId', as: 'ordens' });
  };

  return Veiculo;
};
