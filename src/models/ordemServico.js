const STATUS_ORDEM = ['aberta', 'em_andamento', 'concluida', 'cancelada'];

module.exports = (sequelize, DataTypes) => {
  const OrdemServico = sequelize.define(
    'OrdemServico',
    {
      veiculoId: { type: DataTypes.INTEGER, allowNull: false },
      servicoId: { type: DataTypes.INTEGER, allowNull: false },
      mecanicoId: { type: DataTypes.INTEGER, allowNull: false },
      dataAbertura: { type: DataTypes.DATE, allowNull: false, defaultValue: DataTypes.NOW },
      dataPrevisao: { type: DataTypes.DATEONLY, allowNull: true },
      dataConclusao: { type: DataTypes.DATE, allowNull: true },
      status: {
        type: DataTypes.STRING(20),
        allowNull: false,
        defaultValue: 'aberta',
        validate: { isIn: [STATUS_ORDEM] },
      },
      observacoes: { type: DataTypes.TEXT, allowNull: true },
      valor: {
        type: DataTypes.DECIMAL(10, 2),
        allowNull: false,
        defaultValue: 0,
        get() {
          const valor = this.getDataValue('valor');
          return valor === null ? null : Number(valor);
        },
      },
    },
    { tableName: 'ordens_servico' }
  );

  OrdemServico.associate = (models) => {
    OrdemServico.belongsTo(models.Veiculo, { foreignKey: 'veiculoId', as: 'veiculo' });
    OrdemServico.belongsTo(models.Servico, { foreignKey: 'servicoId', as: 'servico' });
    OrdemServico.belongsTo(models.Usuario, { foreignKey: 'mecanicoId', as: 'mecanico' });
  };

  OrdemServico.STATUS = STATUS_ORDEM;

  return OrdemServico;
};
