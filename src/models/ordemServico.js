// src/models/ordemServico.js
const STATUS = ['ABERTA', 'EM_ANDAMENTO', 'CONCLUIDA', 'CANCELADA'];

module.exports = (sequelize, DataTypes) => {
  const OrdemServico = sequelize.define(
    'OrdemServico',
    {
      id: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
      veiculoId: { type: DataTypes.INTEGER, allowNull: false },
      responsavelId: { type: DataTypes.INTEGER, allowNull: true },
      status: {
        type: DataTypes.STRING(20),
        allowNull: false,
        defaultValue: 'ABERTA',
        validate: { isIn: { args: [STATUS], msg: 'Status inválido.' } },
      },
      dataAbertura: { type: DataTypes.DATE, allowNull: false, defaultValue: DataTypes.NOW },
      dataConclusao: { type: DataTypes.DATE, allowNull: true },
      observacoes: { type: DataTypes.TEXT },
      valorTotal: { type: DataTypes.DECIMAL(10, 2), allowNull: false, defaultValue: 0 },
    },
    { tableName: 'ordens_servico' }
  );

  OrdemServico.STATUS = STATUS;

  OrdemServico.associate = (models) => {
    OrdemServico.belongsTo(models.Veiculo, { foreignKey: 'veiculoId', as: 'veiculo' });
    OrdemServico.belongsTo(models.Usuario, { foreignKey: 'responsavelId', as: 'responsavel' });
    OrdemServico.hasMany(models.ItemOrdemServico, { foreignKey: 'ordemId', as: 'itens' });
  };

  return OrdemServico;
};
