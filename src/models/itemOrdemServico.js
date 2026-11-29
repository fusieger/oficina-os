// src/models/itemOrdemServico.js
// Tabela de ligação N:N entre ordens de serviço e serviços.
module.exports = (sequelize, DataTypes) => {
  const ItemOrdemServico = sequelize.define(
    'ItemOrdemServico',
    {
      id: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
      ordemId: { type: DataTypes.INTEGER, allowNull: false },
      servicoId: { type: DataTypes.INTEGER, allowNull: false },
      valor: {
        type: DataTypes.DECIMAL(10, 2),
        allowNull: false,
        validate: { min: { args: [0], msg: 'O valor não pode ser negativo.' } },
      },
    },
    { tableName: 'itens_os' }
  );

  ItemOrdemServico.associate = (models) => {
    ItemOrdemServico.belongsTo(models.OrdemServico, { foreignKey: 'ordemId', as: 'ordem' });
    ItemOrdemServico.belongsTo(models.Servico, { foreignKey: 'servicoId', as: 'servico' });
  };

  return ItemOrdemServico;
};
