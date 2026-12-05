// Tela de usuários do sistema
import { iniciarLayout } from '../layout.js';
import { criarPaginaCrud } from '../paginaCrud.js';
import { criarElemento, criarEtiqueta, ROTULOS_PERFIL } from '../ui.js';

const campoSenha = document.getElementById('usuario-senha');
const dicaSenha = document.getElementById('dica-senha');
let usuarioLogado = null;

const pagina = criarPaginaCrud({
  recurso: '/usuarios',
  textos: {
    novo: 'Novo usuário',
    editar: 'Editar usuário',
    criado: 'Usuário cadastrado com sucesso.',
    atualizado: 'Usuário atualizado com sucesso.',
    excluido: 'Usuário excluído.',
    confirmarExclusao: (u) => `Deseja excluir o usuário "${u.nome}"?`,
  },
  colunas: [
    { rotulo: 'Nome', valor: (u) => criarElemento('span', { classe: 'texto-principal', texto: u.nome }) },
    { rotulo: 'E-mail', valor: (u) => u.email },
    { rotulo: 'Perfil', valor: (u) => criarEtiqueta(ROTULOS_PERFIL[u.perfil], u.perfil) },
    { rotulo: 'Situação', valor: (u) => (u.ativo ? criarEtiqueta('Ativo', 'ativo') : criarEtiqueta('Inativo', 'inativo')) },
  ],
  // A senha nunca vem da API; no cadastro é obrigatória, na edição é opcional
  paraFormulario: (usuario) => ({ ...usuario, senha: '' }),
  aoAbrirFormulario: (formulario, usuario) => {
    campoSenha.required = !usuario;
    dicaSenha.textContent = usuario
      ? 'Deixe em branco para manter a senha atual.'
      : 'Mínimo de 6 caracteres.';
  },
  // O próprio usuário logado não aparece com o botão "Excluir"
  acoesLinha: (usuario, acoesPadrao) =>
    usuario.id === usuarioLogado?.id ? acoesPadrao.slice(0, 1) : acoesPadrao,
});

iniciarLayout()
  .then((usuario) => {
    usuarioLogado = usuario;
    return pagina.iniciar();
  })
  .catch(() => {});
