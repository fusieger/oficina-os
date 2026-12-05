# Oficina OS

Sistema web para gestão de uma assistência técnica de veículos: clientes, veículos, catálogo de serviços e ordens de serviço (OS), com dashboard e controle de acesso por perfil.

Trabalho Integrador da disciplina **GEX613 – Programação II** (UFFS, 2026.2).

## Tecnologias

| Camada | Tecnologias |
|---|---|
| Backend | Node.js, Express 5, Sequelize (ORM), PostgreSQL |
| Segurança | bcrypt (hash de senhas), JSON Web Token em cookie httpOnly, Joi (validação no servidor) |
| Frontend | HTML5, CSS3 e JavaScript puro (módulos ES + `fetch`) |

## Perfis de acesso

| Ação | Administrador/Atendente | Mecânico |
|---|---|---|
| Clientes, veículos, serviços e usuários (CRUD) | ✔ | ✘ |
| Abrir, editar e excluir OS | ✔ | ✘ |
| Ver ordens de serviço | todas | somente as atribuídas a ele |
| Atualizar status e observações da OS | ✔ | somente as dele (não pode cancelar) |
| Dashboard | completo | resumo das próprias OS |

As restrições são aplicadas **no servidor** (middlewares `autenticar`/`autorizar` e regras nos services), então não podem ser contornadas pela URL ou chamando a API diretamente.

## Pré-requisitos

- [Node.js](https://nodejs.org/) 18 ou superior
- [Yarn](https://yarnpkg.com/) (`npm install -g yarn`) — ou use `npm`
- [PostgreSQL](https://www.postgresql.org/) 13 ou superior

## Como executar

1. **Clone o repositório e instale as dependências**

   ```bash
   git clone https://github.com/fusieger/oficina-os.git
   cd oficina-os
   yarn install        # ou: npm install
   ```

2. **Crie o banco de dados e as tabelas**

   ```bash
   createdb -U postgres oficina_os
   psql -U postgres -d oficina_os -f database/schema.sql
   psql -U postgres -d oficina_os -f database/seed.sql
   ```

   No Windows, os mesmos comandos funcionam no *SQL Shell (psql)*, ou abra os arquivos no pgAdmin e execute (primeiro `schema.sql`, depois `seed.sql`).
   O `schema.sql` apaga e recria as tabelas, então pode ser executado de novo para "zerar" o banco.

3. **Configure as variáveis de ambiente**

   ```bash
   cp .env.example .env
   ```

   Edite o `.env` com a senha do seu PostgreSQL e um `JWT_SECRET` longo e aleatório.

4. **Inicie o servidor**

   ```bash
   yarn dev            # com recarga automática (nodemon)
   # ou
   yarn start
   ```

   Acesse <http://localhost:3000>.

## Usuários de teste (criados pelo `seed.sql`)

| Perfil | E-mail | Senha |
|---|---|---|
| Administrador | `admin@oficina.com` | `admin123` |
| Mecânico | `joao@oficina.com` | `mecanico123` |
| Mecânico | `carla@oficina.com` | `mecanico123` |

## Estrutura do projeto

```
oficina-os/
├── database/          # schema.sql (tabelas) e seed.sql (dados iniciais)
├── docs/              # requisicoes.http (testes da API) e materiais do relatório
├── public/            # arquivos públicos: login, CSS e JS do frontend
└── src/
    ├── server.js      # ponto de entrada
    ├── app.js         # configuração do Express
    ├── config/        # variáveis de ambiente e conexão com o banco
    ├── models/        # models do Sequelize e associações
    ├── routes/        # rotas da API (/api/...)
    ├── controllers/   # traduzem HTTP <-> services
    ├── services/      # regras de negócio e acesso aos dados
    ├── validators/    # schemas Joi de validação
    ├── middlewares/   # autenticar, autorizar, validar, tratarErros
    ├── utils/         # funções reutilizáveis (CPF, placa, ordenação)
    └── views/         # páginas protegidas (servidas só após login)
```

Fluxo de uma requisição: **rota → middlewares (autenticação, perfil, validação) → controller → service → model → banco**. Qualquer erro cai no middleware `tratarErros`, que devolve uma mensagem clara em JSON sem expor detalhes técnicos.

## API REST

Todas as rotas (exceto login) exigem usuário autenticado. Respostas de erro têm o formato `{ "erro": "mensagem", "detalhes": [...] }`.

| Método | Rota | Perfil | Descrição |
|---|---|---|---|
| POST | `/api/auth/login` | público | Login (grava o token no cookie) |
| POST | `/api/auth/logout` | público | Encerra a sessão |
| GET | `/api/auth/eu` | logado | Dados do usuário logado |
| GET | `/api/dashboard` | admin, mecânico | Indicadores do dashboard |
| GET/POST | `/api/clientes` | admin | Listar / criar |
| GET/PUT/DELETE | `/api/clientes/:id` | admin | Consultar / editar / excluir |
| GET/POST | `/api/veiculos` | admin | Listar / criar |
| GET/PUT/DELETE | `/api/veiculos/:id` | admin | Consultar / editar / excluir |
| GET/POST | `/api/servicos` | admin | Listar / criar |
| GET/PUT/DELETE | `/api/servicos/:id` | admin | Consultar / editar / excluir |
| GET/POST | `/api/usuarios` | admin | Listar / criar |
| GET/PUT/DELETE | `/api/usuarios/:id` | admin | Consultar / editar / excluir |
| GET | `/api/ordens` | admin, mecânico | Listar (mecânico vê só as dele) |
| GET | `/api/ordens/:id` | admin, mecânico | Consultar |
| POST | `/api/ordens` | admin | Abrir OS |
| PUT | `/api/ordens/:id` | admin | Editar OS |
| PATCH | `/api/ordens/:id/andamento` | admin, mecânico | Atualizar status/observações |
| DELETE | `/api/ordens/:id` | admin | Excluir OS |

### Filtros e ordenação (query string)

Todas as listagens aceitam `ordenarPor` e `direcao` (`asc`/`desc`):

| Rota | Filtros | `ordenarPor` |
|---|---|---|
| `/api/clientes` | `busca` (nome, CPF, telefone, e-mail) | `nome`, `cpf`, `createdAt` |
| `/api/veiculos` | `busca` (placa, marca, modelo, cliente), `clienteId` | `placa`, `marca`, `modelo`, `ano`, `createdAt` |
| `/api/servicos` | `busca`, `ativo` | `nome`, `precoBase`, `createdAt` |
| `/api/usuarios` | `busca`, `perfil`, `ativo` | `nome`, `email`, `perfil`, `createdAt` |
| `/api/ordens` | `status`, `placa`, `clienteId`, `veiculoId`, `servicoId`, `mecanicoId`, `dataInicio`, `dataFim` | `dataAbertura`, `dataPrevisao`, `dataConclusao`, `status`, `valor`, `id` |

Exemplo: `GET /api/ordens?status=aberta&placa=ABC&ordenarPor=dataPrevisao&direcao=asc`

O arquivo [`docs/requisicoes.http`](docs/requisicoes.http) tem exemplos prontos de todas as rotas (extensão *REST Client* do VS Code).

## Segurança

- Senhas armazenadas apenas como hash **bcrypt** (custo 12).
- Token JWT em **cookie httpOnly** (`sameSite=strict`): o JavaScript da página não consegue lê-lo.
- A cada requisição o usuário é recarregado do banco: se for desativado, perde o acesso na hora.
- Validação de todos os dados recebidos no servidor com **Joi** (além da validação no formulário).
- Consultas pelo Sequelize ou SQL com parâmetros (sem concatenação de texto do usuário).
- Ordenação aceita somente campos de uma lista permitida.
- Segredos e credenciais em variáveis de ambiente (`.env`, fora do repositório).
