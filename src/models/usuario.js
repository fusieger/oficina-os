module.exports = (sequelize, DataTypes) => {
  const Usuario = sequelize.define(
    'Usuario',
    {
      nome: { type: DataTypes.STRING(100), allowNull: false },
      email: { type: DataTypes.STRING(120), allowNull: false, unique: true },
      senhaHash: { type: DataTypes.STRING(100), allowNull: false },
      perfil: {
        type: DataTypes.STRING(20),
        allowNull: false,
        validate: { isIn: [['admin', 'mecanico']] },
      },
      ativo: { type: DataTypes.BOOLEAN, allowNull: false, defaultValue: true },
    },
    {
      tableName: 'usuarios',
      // Por padrão o hash da senha NUNCA sai do banco junto com o usuário
      defaultScope: { attributes: { exclude: ['senhaHash'] } },
      scopes: { comSenha: { attributes: { include: ['senhaHash'] } } },
    }
  );

  Usuario.associate = (models) => {
    Usuario.hasMany(models.OrdemServico, { foreignKey: 'mecanicoId', as: 'ordens' });
  };

  return Usuario;
};
