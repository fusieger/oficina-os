// src/models/servico.js
module.exports = (sequelize, DataTypes) => {
  const Servico = sequelize.define(
    'Servico',
    {
      id: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
      nome: {
        type: DataTypes.STRING(80),
        allowNull: false,
        unique: true,
        validate: { notEmpty: { msg: 'O nome do serviço é obrigatório.' } },
      },
      descricao: { type: DataTypes.TEXT },
      // NUMERIC no PostgreSQL chega como string no JS: converter com Number() ao calcular.
      valorPadrao: {
        type: DataTypes.DECIMAL(10, 2),
        allowNull: false,
        validate: { min: { args: [0], msg: 'O valor não pode ser negativo.' } },
      },
      ativo: { type: DataTypes.BOOLEAN, allowNull: false, defaultValue: true },
    },
    { tableName: 'servicos' }
  );

  Servico.associate = (models) => {
    Servico.hasMany(models.ItemOrdemServico, { foreignKey: 'servicoId', as: 'itens' });
  };

  return Servico;
};
