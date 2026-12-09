# Manus Hospital — Frontend Vue.js

Frontend em **Vue 3 + Vite**, com **Vue Router**, **Pinia** e **Axios**, que consome a API C#/.NET (`../api`).
Não acessa o banco de dados: tudo passa pela API.

## Como executar

Pré-requisitos: **Node.js 18 ou superior** e a **API rodando** em `http://localhost:5080` (veja `../COMO_ABRIR.md`).

```
cd frontend
npm install
npm run dev
```

Abra **http://localhost:5173**. A porta 5173 é fixa (é a origem liberada no CORS da API).
Se a API estiver em outro endereço, copie `.env.example` para `.env` e ajuste `VITE_API_URL`.

Build de produção: `npm run build` (gera `dist/`). Para liberar outra origem de produção na API,
acrescente a URL em `Cors:OrigensPermitidas` (`api/src/HospitalSystem.Api/appsettings.json`).

## Usuários de demonstração

| Perfil | E-mail |
|---|---|
| Administrador | admin@hospital.local |
| Médico | medico@hospital.local |
| Enfermagem | enfermagem@hospital.local |
| Recepção | recepcao@hospital.local |

As senhas são as definidas em `dotnet user-secrets` (`Seed:AdminSenha` e `Seed:SenhaUsuariosDemo`).

## Estrutura

| Pasta | Conteúdo |
|---|---|
| `src/router/` | Rotas (cada página tem endereço próprio), guard de login e de perfil |
| `src/stores/` | Pinia: `auth` (sessão/JWT), `notificacoes` (feedback), `ui` (confirmações) |
| `src/services/` | Axios (`http.js`), fábrica de CRUD (`crud.js`) e endpoints existentes da API (`endpoints.js`) |
| `src/components/` | Layout, tabela, formulário dinâmico, modal, toasts, selos de status |
| `src/composables/` | `useAcao` (executa operação + feedback) e `useCarregar` (leitura + estados) |
| `src/config/` | Perfis/permissões, listas de domínio e descrição dos módulos de CRUD |
| `src/views/` | Páginas: login, dashboard, CRUDs, consultas, triagem/atendimento, internações, faturamento, prontuário |

## Rotas

`/login`, `/`, `/pacientes`, `/pacientes/:id/prontuario`, `/consultas`, `/atendimento`, `/internacoes`,
`/leitos`, `/salas`, `/medicos`, `/medicamentos`, `/convenios`, `/estoque`, `/faturamento` (Administrador e Recepção),
`/usuarios` (Administrador).

## Autenticação

O login chama `POST /api/auth/login`. O token JWT fica na store `auth` e em `sessionStorage` (some ao fechar a aba),
é enviado em `Authorization: Bearer` por um interceptor do Axios e, ao receber **401**, a sessão é encerrada e o usuário
volta ao login. Menus, botões e rotas respeitam o perfil, espelhando os `[Authorize(Roles)]` da API — que continua sendo
quem autoriza de fato (um 403 aparece como mensagem ao usuário).
