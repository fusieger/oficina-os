// =============================================================
// paginaCrud.js — comportamento comum das telas de cadastro:
// listar com filtros/ordenação, criar, editar e excluir.
// Cada página só descreve o que é específico dela (colunas,
// textos, como preparar o formulário) e reaproveita todo o resto.
//
// A página precisa ter estes elementos (ids):
//   #form-filtros, #corpo-tabela, #contador-registros, #estado-lista,
//   #botao-novo, #dialogo-registro, #form-registro, #titulo-dialogo
// =============================================================
import { api } from './api.js';
import { criarElemento, mostrarAviso, confirmar, definirCarregando, aguardarDigitacao } from './ui.js';
import {
  preencherFormulario,
  lerFormulario,
  validarFormulario,
  limparErros,
  mostrarErrosServidor,
} from './formulario.js';

export function criarPaginaCrud(config) {
  const elementos = {
    filtros: document.getElementById('form-filtros'),
    corpoTabela: document.getElementById('corpo-tabela'),
    contador: document.getElementById('contador-registros'),
    estado: document.getElementById('estado-lista'),
    botaoNovo: document.getElementById('botao-novo'),
    dialogo: document.getElementById('dialogo-registro'),
    formulario: document.getElementById('form-registro'),
    tituloDialogo: document.getElementById('titulo-dialogo'),
  };

  let registroEmEdicao = null;
  let numeroRequisicao = 0; // descarta respostas antigas se o usuário filtrar rápido

  // ---------- Listagem ----------

  function lerFiltros() {
    return Object.fromEntries(new FormData(elementos.filtros));
  }

  function mostrarEstado(mensagem, ehErro = false) {
    elementos.estado.textContent = mensagem;
    elementos.estado.classList.toggle('erro', ehErro);
    elementos.estado.hidden = !mensagem;
  }

  // Indica no cabeçalho da tabela qual coluna está ordenando
  function atualizarIndicadorOrdenacao() {
    const { ordenarPor, direcao } = lerFiltros();
    document.querySelectorAll('th [data-ordenar]').forEach((botao) => {
      const th = botao.closest('th');
      if (botao.dataset.ordenar === ordenarPor) {
        th.setAttribute('aria-sort', direcao === 'desc' ? 'descending' : 'ascending');
      } else {
        th.removeAttribute('aria-sort');
      }
    });
  }

  function criarCelula(coluna, registro) {
    const conteudo = coluna.valor(registro);
    const celula = criarElemento('td', { classe: coluna.classe, atributos: { 'data-rotulo': coluna.rotulo } });
    [].concat(conteudo ?? '—').forEach((parte) => celula.append(parte ?? ''));
    return celula;
  }

  function acoesPadrao(registro) {
    return [
      { texto: 'Editar', aoClicar: () => abrirFormulario(registro) },
      { texto: 'Excluir', classe: 'perigo', aoClicar: () => excluir(registro) },
    ];
  }

  function criarCelulaAcoes(registro) {
    const acoes = config.acoesLinha ? config.acoesLinha(registro, acoesPadrao(registro)) : acoesPadrao(registro);
    const botoes = acoes.map((acao) => {
      const botao = criarElemento('button', {
        classe: `botao-link ${acao.classe || ''}`,
        texto: acao.texto,
        atributos: { type: 'button' },
      });
      botao.disabled = Boolean(acao.desabilitado);
      botao.addEventListener('click', acao.aoClicar);
      return botao;
    });
    return criarElemento('td', { classe: 'coluna-acoes' }, [criarElemento('div', { classe: 'acoes' }, botoes)]);
  }

  function renderizar(registros) {
    const linhas = registros.map((registro) => {
      const celulas = config.colunas.map((coluna) => criarCelula(coluna, registro));
      return criarElemento('tr', {}, [...celulas, criarCelulaAcoes(registro)]);
    });
    elementos.corpoTabela.replaceChildren(...linhas);

    const total = registros.length;
    elementos.contador.textContent = `${total} ${total === 1 ? 'registro' : 'registros'}`;
    mostrarEstado(total === 0 ? 'Nenhum registro encontrado com os filtros atuais.' : '');
  }

  async function carregar() {
    const requisicaoAtual = ++numeroRequisicao;
    atualizarIndicadorOrdenacao();
    elementos.corpoTabela.closest('table').setAttribute('aria-busy', 'true');

    try {
      const registros = await api.get(config.recurso, lerFiltros());
      if (requisicaoAtual !== numeroRequisicao) return;
      renderizar(registros);
    } catch (erro) {
      if (requisicaoAtual !== numeroRequisicao) return;
      elementos.corpoTabela.replaceChildren();
      elementos.contador.textContent = '';
      mostrarEstado(erro.message, true);
    } finally {
      elementos.corpoTabela.closest('table').removeAttribute('aria-busy');
    }
  }

  // ---------- Formulário (criar/editar) ----------

  async function abrirFormulario(registro = null) {
    registroEmEdicao = registro;
    const { formulario } = elementos;

    formulario.reset();
    limparErros(formulario);
    elementos.tituloDialogo.textContent = registro ? config.textos.editar : config.textos.novo;

    const dados = registro && config.paraFormulario ? config.paraFormulario(registro) : registro || {};
    preencherFormulario(formulario, dados);

    try {
      if (config.aoAbrirFormulario) await config.aoAbrirFormulario(formulario, registro);
    } catch (erro) {
      mostrarAviso(erro.message, 'erro');
      return;
    }

    elementos.dialogo.showModal();
  }

  async function salvar(evento) {
    evento.preventDefault();
    const { formulario } = elementos;
    if (!validarFormulario(formulario)) return;

    const dados = lerFormulario(formulario);
    const botaoSalvar = formulario.querySelector('[type="submit"]');
    definirCarregando(botaoSalvar, true);

    try {
      if (registroEmEdicao) {
        await api.put(`${config.recurso}/${registroEmEdicao.id}`, dados);
        mostrarAviso(config.textos.atualizado);
      } else {
        await api.post(config.recurso, dados);
        mostrarAviso(config.textos.criado);
      }
      elementos.dialogo.close();
      await carregar();
    } catch (erro) {
      const semCampo = mostrarErrosServidor(formulario, erro.detalhes);
      mostrarAviso([erro.message, ...semCampo].join(' '), 'erro');
    } finally {
      definirCarregando(botaoSalvar, false);
    }
  }

  async function excluir(registro) {
    const confirmado = await confirmar(config.textos.confirmarExclusao(registro));
    if (!confirmado) return;

    try {
      await api.excluir(`${config.recurso}/${registro.id}`);
      mostrarAviso(config.textos.excluido);
      await carregar();
    } catch (erro) {
      mostrarAviso(erro.message, 'erro');
    }
  }

  // ---------- Eventos ----------

  function configurarFiltros() {
    const recarregarComAtraso = aguardarDigitacao(carregar);
    const { filtros } = elementos;

    filtros.addEventListener('submit', (evento) => evento.preventDefault());
    filtros.addEventListener('input', (evento) => {
      if (evento.target.matches('input[type="search"], input[type="text"]')) recarregarComAtraso();
    });
    filtros.addEventListener('change', (evento) => {
      if (!evento.target.matches('input[type="search"], input[type="text"]')) carregar();
    });
    // O "reset" acontece depois do evento; espera o navegador limpar os campos
    filtros.addEventListener('reset', () => setTimeout(carregar));

    // Clique no cabeçalho da coluna: ordena por ela (2º clique inverte)
    document.querySelectorAll('th [data-ordenar]').forEach((botao) => {
      botao.addEventListener('click', () => {
        const campoOrdenar = filtros.elements.ordenarPor;
        const campoDirecao = filtros.elements.direcao;
        const mesmoCampo = campoOrdenar.value === botao.dataset.ordenar;
        campoDirecao.value = mesmoCampo && campoDirecao.value === 'asc' ? 'desc' : 'asc';
        campoOrdenar.value = botao.dataset.ordenar;
        carregar();
      });
    });
  }

  function configurarDialogo() {
    elementos.formulario.addEventListener('submit', salvar);
    elementos.dialogo.querySelectorAll('[data-fechar]').forEach((botao) => {
      botao.addEventListener('click', () => elementos.dialogo.close());
    });
    if (elementos.botaoNovo) {
      elementos.botaoNovo.addEventListener('click', () => abrirFormulario());
    }
  }

  function iniciar() {
    configurarFiltros();
    configurarDialogo();
    return carregar();
  }

  return { iniciar, carregar, abrirFormulario };
}
