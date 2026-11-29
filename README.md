# Oficina OS

Sistema web para assistência técnica de veículos: cadastro de clientes, veículos e serviços, abertura e acompanhamento de ordens de serviço (OS), com dashboard e controle de acesso por perfil.

Trabalho Integrador da disciplina **GEX613 - Programação II** (UFFS, 2026/2).

## Funcionalidades

- **Autenticação** com JWT e senhas com hash bcrypt.
- **Dois perfis de acesso:**
  - **Administrador:** cadastra clientes, veículos, serviços e usuários; abre, edita e acompanha todas as OS.
  - **Mecânico:** vê apenas as OS atribuídas a ele e atualiza status e observações.
- **CRUD completo** de usuários, clientes, veículos, serviços e ordens de serviço.
- **Dashboard** com ordens por status, totais de clientes e veículos, serviços mais realizados e ordens por mecânico.
- **Filtros e ordenação** por placa, cliente, status, mecânico, serviço e período.
- **Interface responsiva** (celular, tablet e desktop).

## Tecnologias

| Camada | Tecnologia |
|---|---|
| Frontend | HTML5, CSS3, JavaScript (módulos ES, `fetch`) |
| Backend | Node.js, Express |
| Banco de dados | PostgreSQL + Sequelize (ORM) |
| Segurança | jsonwebtoken (JWT), bcrypt, dotenv |

### Bibliotecas (instaladas com `npm install`)

- `express`: servidor HTTP e rotas da API
- `sequelize`, `pg`, `pg-hstore`: acesso ao PostgreSQL
- `bcrypt`: hash de senhas
- `jsonwebtoken`: geração e verificação dos tokens de sessão
- `dotenv`: leitura das variáveis de ambiente do arquivo `.env`
- `nodemon` (desenvolvimento): reinicia o servidor ao salvar arquivos

## Pré-requisitos

- [Node.js](https://nodejs.org/) 18 ou superior
- [PostgreSQL](https://www.postgresql.org/) 13 ou superior, com a extensão `pgcrypto` (já vem na instalação padrão)

## Como executar

### 1. Clonar e instalar

```bash
git clone https://github.com/SEU_USUARIO/oficina-os.git
cd oficina-os
npm install
```

### 2. Criar o banco e as tabelas

```bash
createdb -U postgres oficina_os
psql -U postgres -d oficina_os -f database/schema.sql
psql -U postgres -d oficina_os -f database/seed.sql
```

> O `schema.sql` apaga e recria as tabelas. O `seed.sql` insere os dados de exemplo.
> Também é possível executar os dois arquivos pelo pgAdmin (Query Tool), nessa ordem.

### 3. Configurar as variáveis de ambiente

Copie o arquivo de exemplo e preencha os valores:

```bash
cp .env.example .env
```

| Variável | Descrição |
|---|---|
| `PORT` | Porta do servidor (padrão 3000) |
| `DB_HOST`, `DB_PORT`, `DB_NAME`, `DB_USER`, `DB_PASSWORD` | Conexão com o PostgreSQL |
| `JWT_SECRET` | Segredo para assinar os tokens (use uma frase longa e aleatória) |
| `JWT_EXPIRES_IN` | Validade do token (padrão `8h`) |

### 4. Iniciar

```bash
npm run dev     # desenvolvimento (reinicia ao salvar)
npm start       # execução normal
```

Acesse **http://localhost:3000**.

## Usuários de teste

| Perfil | E-mail | Senha |
|---|---|---|
| Administrador | admin@oficina.com | admin123 |
| Mecânico | carlos@oficina.com | mecanico123 |
| Mecânico | joana@oficina.com | mecanico123 |

## Estrutura do projeto

```
oficina-os/
├── config/            # leitura do .env e conexão única do Sequelize
├── database/          # schema.sql (tabelas) e seed.sql (dados iniciais)
├── src/
│   ├── models/        # models do Sequelize e associações
│   ├── services/      # regras de negócio (cálculo de total, status, dashboard)
│   ├── controllers/   # recebem a requisição e devolvem a resposta
│   ├── routes/        # mapeiam URL -> controller (com autenticar/autorizar)
│   ├── middlewares/   # autenticação, autorização e tratamento de erros
│   ├── utils/         # validações (CPF, placa, e-mail) e AppError
│   └── app.js         # configuração do Express
├── public/            # frontend: páginas HTML, css/ e js/ (módulos ES)
└── index.js           # ponto de entrada
```

## Modelo de dados

```
clientes 1 ── N veiculos 1 ── N ordens_servico N ── 1 usuarios (responsável)
                                     │
                                     1
                                     │
                                     N
                                 itens_os N ── 1 servicos
```

## API (resumo)

Todas as rotas, exceto o login, exigem o header `Authorization: Bearer <token>`.

| Método | Rota | Perfil |
|---|---|---|
| POST | `/api/auth/login` | público |
| GET | `/api/auth/me` | autenticado |
| GET, POST, PUT, DELETE | `/api/clientes`, `/api/veiculos`, `/api/servicos`, `/api/usuarios` | admin |
| GET | `/api/ordens` | admin (todas) / mecânico (só as suas) |
| POST, PUT, DELETE | `/api/ordens` | admin |
| PATCH | `/api/ordens/:id/status` | admin / mecânico responsável |
| GET | `/api/dashboard` | autenticado |

Respostas de erro seguem o formato `{ "erro": "mensagem", "detalhes": [...] }`.
