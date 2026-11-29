// js/ui.js
// Funções de interface reutilizáveis.
// Sempre usar textContent (nunca innerHTML) com dados vindos do usuário/API: evita XSS.

/**
 * Mostra uma mensagem em um elemento <p class="mensagem">.
 * @param {HTMLElement} elemento
 * @param {string} texto
 * @param {'erro'|'sucesso'|'aviso'} tipo
 */
export function mostrarMensagem(elemento, texto, tipo = 'erro') {
  elemento.textContent = texto;
  elemento.className = `mensagem mensagem--${tipo}`;
  elemento.hidden = false;
}

export function esconderMensagem(elemento) {
  elemento.textContent = '';
  elemento.hidden = true;
}

/** Marca um campo como inválido e mostra o erro abaixo dele. */
export function marcarErroCampo(campo, elementoErro, texto) {
  campo.setAttribute('aria-invalid', 'true');
  elementoErro.textContent = texto;
}

export function limparErroCampo(campo, elementoErro) {
  campo.removeAttribute('aria-invalid');
  elementoErro.textContent = '';
}

/** Desabilita o botão durante a requisição para evitar duplo envio. */
export function definirCarregando(botao, carregando, textoCarregando = 'Aguarde...') {
  if (carregando) {
    botao.dataset.textoOriginal = botao.textContent;
    botao.textContent = textoCarregando;
    botao.disabled = true;
  } else {
    botao.textContent = botao.dataset.textoOriginal || botao.textContent;
    botao.disabled = false;
  }
}
