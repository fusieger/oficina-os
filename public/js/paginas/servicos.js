// Tela de serviços (catálogo)
import { iniciarLayout } from '../layout.js';
import { criarPaginaCrud } from '../paginaCrud.js';
import { criarElemento, criarEtiqueta, formatarMoeda } from '../ui.js';

const pagina = criarPaginaCrud({
  recurso: '/servicos',
  textos: {
    novo: 'Novo serviço',
    editar: 'Editar serviço',
    criado: 'Serviço cadastrado com sucesso.',
    atualizado: 'Serviço atualizado com sucesso.',
    excluido: 'Serviço excluído.',
    confirmarExclusao: (s) => `Deseja excluir o serviço "${s.nome}"?`,
  },
  colunas: [
    { rotulo: 'Serviço', valor: (s) => criarElemento('span', { classe: 'texto-principal', texto: s.nome }) },
    { rotulo: 'Descrição', valor: (s) => s.descricao || '—' },
    { rotulo: 'Preço base', valor: (s) => formatarMoeda(s.precoBase), classe: 'numero' },
    {
      rotulo: 'Situação',
      valor: (s) => (s.ativo ? criarEtiqueta('Ativo', 'ativo') : criarEtiqueta('Inativo', 'inativo')),
    },
  ],
});

iniciarLayout().then(() => pagina.iniciar()).catch(() => {});
