// src/models/cliente.js
const { validarCpf } = require('../utils/validacoes');

module.exports = (sequelize, DataTypes) => {
  const Cliente = sequelize.define(
    'Cliente',
    {
      id: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
      nome: {
        type: DataTypes.STRING(100),
        allowNull: false,
        validate: {
          notEmpty: { msg: 'O nome é obrigatório.' },
          len: { args: [3, 100], msg: 'O nome deve ter entre 3 e 100 caracteres.' },
        },
      },
      cpf: {
        type: DataTypes.CHAR(11),
        allowNull: false,
        unique: true,
        validate: {
          cpfValido(valor) {
            if (!validarCpf(valor)) throw new Error('CPF inválido.');
          },
        },
      },
      telefone: {
        type: DataTypes.STRING(15),
        validate: { is: { args: /^\d{10,11}$/, msg: 'Telefone deve ter 10 ou 11 dígitos.' } },
      },
      email: {
        type: DataTypes.STRING(120),
        validate: { isEmail: { msg: 'Informe um e-mail válido.' } },
      },
      criadoEm: { type: DataTypes.DATE, defaultValue: DataTypes.NOW },
    },
    { tableName: 'clientes' }
  );

  Cliente.associate = (models) => {
    Cliente.hasMany(models.Veiculo, { foreignKey: 'clienteId', as: 'veiculos' });
  };

  return Cliente;
};
