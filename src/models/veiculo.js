module.exports = (sequelize, DataTypes) => {
  const Veiculo = sequelize.define(
    'Veiculo',
    {
      placa: { type: DataTypes.CHAR(7), allowNull: false, unique: true },
      marca: { type: DataTypes.STRING(50), allowNull: false },
      modelo: { type: DataTypes.STRING(60), allowNull: false },
      ano: { type: DataTypes.SMALLINT, allowNull: false },
      clienteId: { type: DataTypes.INTEGER, allowNull: false },
    },
    { tableName: 'veiculos' }
  );

  Veiculo.associate = (models) => {
    Veiculo.belongsTo(models.Cliente, { foreignKey: 'clienteId', as: 'cliente' });
    Veiculo.hasMany(models.OrdemServico, { foreignKey: 'veiculoId', as: 'ordens' });
  };

  return Veiculo;
};
