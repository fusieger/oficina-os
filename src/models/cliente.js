module.exports = (sequelize, DataTypes) => {
  const Cliente = sequelize.define(
    'Cliente',
    {
      nome: { type: DataTypes.STRING(100), allowNull: false },
      cpf: { type: DataTypes.CHAR(11), allowNull: false, unique: true },
      telefone: { type: DataTypes.STRING(11), allowNull: false },
      email: { type: DataTypes.STRING(120), allowNull: true },
    },
    { tableName: 'clientes' }
  );

  Cliente.associate = (models) => {
    Cliente.hasMany(models.Veiculo, { foreignKey: 'clienteId', as: 'veiculos' });
  };

  return Cliente;
};
