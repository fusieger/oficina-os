// Dashboard: indicadores com atualização automática
import { api } from '../api.js';
import { iniciarLayout } from '../layout.js';
import { criarElemento, formatarMoeda, definirCarregando } from '../ui.js';

const INTERVALO_ATUALIZACAO = 30 * 1000; // 30 segundos

const elementos = {
  horario: document.getElementById('horario-atualizacao'),
  botaoAtualizar: document.getElementById('botao-atualizar'),
  erro: document.getElementById('erro-dashboard'),
  servicos: document.getElementById('lista-servicos'),
  servicosVazio: document.getElementById('servicos-vazio'),
  mecanicos: document.getElementById('corpo-mecanicos'),
};

// Preenche todos os elementos com data-indicador="caminho.no.json"
function preencherIndicadores(dados) {
  document.querySelectorAll('[data-indicador]').forEach((elemento) => {
    const valor = elemento.dataset.indicador
      .split('.')
      .reduce((objeto, chave) => (objeto == null ? undefined : objeto[chave]), dados);
    if (valor === undefined) return;
    elemento.textContent = elemento.dataset.formato === 'moeda'
      ? formatarMoeda(valor)
      : Number(valor).toLocaleString('pt-BR');
  });
}

// Gráfico de barras horizontais dos serviços mais realizados
function renderizarServicos(servicos) {
  const maior = Math.max(1, ...servicos.map((s) => s.total));
  const itens = servicos.map((servico) => {
    const preenchimento = criarElemento('div', { classe: 'barra-preenchimento' });
    preenchimento.style.width = `${(servico.total / maior) * 100}%`;
    return criarElemento('li', { classe: 'barra-item' }, [
      criarElemento('span', { texto: servico.nome }),
      criarElemento('div', { classe: 'barra-trilho', atributos: { 'aria-hidden': 'true' } }, [preenchimento]),
      criarElemento('span', { classe: 'barra-total', texto: String(servico.total) }),
    ]);
  });
  elementos.servicos.replaceChildren(...itens);
  elementos.servicosVazio.hidden = servicos.length > 0;
}

function renderizarMecanicos(mecanicos = []) {
  const linhas = mecanicos.map((m) =>
    criarElemento('tr', {}, [
      criarElemento('td', { texto: m.nome, atributos: { 'data-rotulo': 'Mecânico' } }),
      criarElemento('td', { classe: 'numero', texto: String(m.pendentes), atributos: { 'data-rotulo': 'Pendentes' } }),
      criarElemento('td', { classe: 'numero', texto: String(m.concluidas), atributos: { 'data-rotulo': 'Concluídas' } }),
    ])
  );
  elementos.mecanicos.replaceChildren(...linhas);
}

async function atualizar() {
  definirCarregando(elementos.botaoAtualizar, true);
  try {
    const dados = await api.get('/dashboard');
    preencherIndicadores(dados);
    renderizarServicos(dados.servicosMaisRealizados);
    renderizarMecanicos(dados.ordensPorMecanico);
    elementos.horario.textContent = new Date(dados.atualizadoEm).toLocaleTimeString('pt-BR');
    elementos.erro.hidden = true;
  } catch (erro) {
    elementos.erro.textContent = `Não foi possível atualizar o dashboard: ${erro.message}`;
    elementos.erro.hidden = false;
  } finally {
    definirCarregando(elementos.botaoAtualizar, false);
  }
}

iniciarLayout()
  .then(() => {
    atualizar();
    elementos.botaoAtualizar.addEventListener('click', atualizar);

    // Atualiza sozinho a cada 30 s (só enquanto a aba está visível)
    setInterval(() => {
      if (!document.hidden) atualizar();
    }, INTERVALO_ATUALIZACAO);

    // Ao voltar para a aba, atualiza na hora
    document.addEventListener('visibilitychange', () => {
      if (!document.hidden) atualizar();
    });
  })
  .catch(() => {});
