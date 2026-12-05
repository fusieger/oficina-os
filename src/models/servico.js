module.exports = (sequelize, DataTypes) => {
  const Servico = sequelize.define(
    'Servico',
    {
      nome: { type: DataTypes.STRING(80), allowNull: false, unique: true },
      descricao: { type: DataTypes.STRING(255), allowNull: true },
      // DECIMAL chega do pg como texto; o getter devolve número para o front
      precoBase: {
        type: DataTypes.DECIMAL(10, 2),
        allowNull: false,
        get() {
          const valor = this.getDataValue('precoBase');
          return valor === null ? null : Number(valor);
        },
      },
      ativo: { type: DataTypes.BOOLEAN, allowNull: false, defaultValue: true },
    },
    { tableName: 'servicos' }
  );

  Servico.associate = (models) => {
    Servico.hasMany(models.OrdemServico, { foreignKey: 'servicoId', as: 'ordens' });
  };

  return Servico;
};
