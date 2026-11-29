// js/pages/dashboard.js
// Por enquanto: protege a página, monta o cabeçalho e confirma o token no servidor.
// Os indicadores (GET /api/dashboard) entram na etapa 6.
import { api } from '../api.js';
import { protegerPagina, montarCabecalho } from '../auth.js';
import { mostrarMensagem } from '../ui.js';

const usuario = protegerPagina(['admin', 'mecanico']);

if (usuario) {
  montarCabecalho(usuario);
  document.getElementById('saudacao-nome').textContent = usuario.nome;
  verificarSessao();
}

async function verificarSessao() {
  try {
    await api.get('/auth/me'); // 401 aqui -> api.js redireciona para o login
  } catch (erro) {
    if (erro.status !== 401) {
      mostrarMensagem(document.getElementById('mensagem-pagina'), erro.message, 'erro');
    }
  }
}
