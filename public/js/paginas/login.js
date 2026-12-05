// Tela de login
import { api } from '../api.js';
import { definirCarregando } from '../ui.js';
import { validarFormulario, lerFormulario, mostrarErrosServidor } from '../formulario.js';

const formulario = document.getElementById('form-login');
const mensagem = document.getElementById('mensagem-login');

function mostrarMensagem(texto, tipo = 'erro') {
  mensagem.textContent = texto;
  mensagem.className = `alerta alerta-${tipo}`;
  mensagem.hidden = !texto;
}

// Veio redirecionado porque o token expirou?
if (new URLSearchParams(window.location.search).get('sessao') === 'expirada') {
  mostrarMensagem('Sua sessão expirou. Faça login novamente.', 'info');
}

formulario.addEventListener('submit', async (evento) => {
  evento.preventDefault();
  mostrarMensagem('');
  if (!validarFormulario(formulario)) return;

  const botao = formulario.querySelector('[type="submit"]');
  definirCarregando(botao, true);

  try {
    await api.post('/auth/login', lerFormulario(formulario));
    window.location.href = '/dashboard';
  } catch (erro) {
    mostrarErrosServidor(formulario, erro.detalhes);
    mostrarMensagem(erro.message);
    definirCarregando(botao, false);
  }
});
