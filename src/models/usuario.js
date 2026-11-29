// src/models/usuario.js
const PERFIS = ['admin', 'mecanico'];

module.exports = (sequelize, DataTypes) => {
  const Usuario = sequelize.define(
    'Usuario',
    {
      id: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
      nome: {
        type: DataTypes.STRING(100),
        allowNull: false,
        validate: { notEmpty: { msg: 'O nome é obrigatório.' } },
      },
      email: {
        type: DataTypes.STRING(120),
        allowNull: false,
        unique: true,
        validate: { isEmail: { msg: 'Informe um e-mail válido.' } },
      },
      senhaHash: { type: DataTypes.STRING(100), allowNull: false },
      perfil: {
        type: DataTypes.STRING(20),
        allowNull: false,
        validate: { isIn: { args: [PERFIS], msg: 'Perfil inválido.' } },
      },
      ativo: { type: DataTypes.BOOLEAN, allowNull: false, defaultValue: true },
      criadoEm: { type: DataTypes.DATE, defaultValue: DataTypes.NOW },
    },
    {
      tableName: 'usuarios',
      // Por padrão o hash da senha NUNCA sai do banco nas consultas.
      defaultScope: { attributes: { exclude: ['senhaHash'] } },
      // Usar Usuario.scope('comSenha') apenas no login.
      scopes: { comSenha: { attributes: { include: ['senhaHash'] } } },
    }
  );

  Usuario.PERFIS = PERFIS;

  Usuario.associate = (models) => {
    Usuario.hasMany(models.OrdemServico, { foreignKey: 'responsavelId', as: 'ordensAtribuidas' });
  };

  return Usuario;
};
