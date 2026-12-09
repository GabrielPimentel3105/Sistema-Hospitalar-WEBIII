# Manus Hospital — Sistema de Gestão Hospitalar (API ASP.NET Core + Aplicativo PHP)

Trabalho prático de **Engenharia de Software — Desenvolvimento de uma API em ASP.NET Core**.

O sistema hospitalar desenvolvido na etapa anterior (PHP + MySQL acessando o banco diretamente) foi
evoluído para uma arquitetura **cliente/servidor**: uma **API REST em C# / ASP.NET Core 10** concentra
as regras de negócio, o acesso aos dados, a autenticação JWT e o cache, e o **aplicativo PHP** passou a
ser apenas cliente dessa API.

```
 Aplicativo PHP (navegador)  ──HTTP/HTTPS + JWT──►  API ASP.NET Core  ──ADO.NET──►  MySQL / MariaDB
   web/  (cURL no servidor)                           api/ (Clean Architecture)        database/
```

## Integrantes da equipe

| Nome | Matrícula |
|---|---|
| Karla *(completar)* | *(completar)* |
| *(completar)* | *(completar)* |

## Descrição do sistema

Gestão de um hospital, do cadastro do paciente ao faturamento:

- **Pacientes** com validação de CPF e alergias (verificadas em toda prescrição);
- **Consultas e fila de triagem**: agendamento, check-in, cancelamento e falta;
- **Triagem pelo Protocolo de Manchester**: a API calcula a cor de risco pelos sinais vitais e ordena a fila de atendimento por gravidade, sinalizando quem passou do tempo-alvo;
- **Prontuário eletrônico**: evolução clínica imutável, prescrições com bloqueio por alergia e alerta de interação medicamentosa, exames e resultados;
- **Leitos e internações**: mapa de leitos, internação, transferência e alta, com o leito mudando de status automaticamente;
- **Estoque de insumos**: entradas, saídas, estoque crítico e uso em paciente internado;
- **Faturamento**: consolidação de gastos, emissão de guias, auditoria automática para valores altos, pagamento e cancelamento;
- **Usuários e perfis** (Administrador, Médico, Enfermagem, Recepção) com permissões diferentes.

As regras de negócio estão em **[docs/REGRAS_DE_NEGOCIO.md](docs/REGRAS_DE_NEGOCIO.md)**. Cada regra
tem um código (`RN-PAC-02`, `RN-TRI-05`...) que aparece nas mensagens de erro da API.

## Tecnologias utilizadas

| Parte | Tecnologia |
|---|---|
| API | C# 14, **.NET 10 (LTS)**, ASP.NET Core Web API (controllers) |
| Acesso a dados | ADO.NET + **MySqlConnector 3.0** (SQL parametrizado) |
| Banco | MySQL 8 ou **MariaDB 10.11** (XAMPP) |
| Autenticação | **JWT** (`Microsoft.AspNetCore.Authentication.JwtBearer`, HMAC-SHA256) |
| Senhas | **PBKDF2-SHA256** (100.000 iterações + salt) — `Rfc2898DeriveBytes` |
| Cache | **IMemoryCache** (Microsoft.Extensions.Caching.Memory), estratégia cache-aside |
| Documentação da API | Swagger / OpenAPI (Swashbuckle) |
| Aplicativo | PHP 8.1+ com cURL, Bootstrap 5, Font Awesome |
| Containers | Docker + Docker Compose |
| Versionamento | Git |

## Estrutura da arquitetura

```
HospitalSystem/
├── api/                                   ← API ASP.NET Core (Clean Architecture)
│   ├── HospitalSystem.sln
│   ├── HospitalSystem.Api.http            ← requisições de exemplo
│   ├── Dockerfile
│   └── src/
│       ├── HospitalSystem.Domain/         ← entidades + regras, value objects, interfaces de repositório
│       │   ├── Entities/                  (Paciente, Consulta, Triagem, Leito, Internacao, Faturamento...)
│       │   ├── Services/                  (ClassificadorManchester, AnalisadorPrescricao, ConsolidacaoGastos)
│       │   ├── ValueObjects/              (Cpf, PressaoArterial)
│       │   ├── Constants/                 (status, perfis, especialidades...)
│       │   └── Interfaces/                (IPacienteRepository..., IUnitOfWork)
│       ├── HospitalSystem.Application/    ← casos de uso
│       │   ├── Services/                  (PacienteService, ConsultaService, AuthService...)
│       │   ├── DTOs/                      (requests e responses)
│       │   ├── Abstractions/              (ICacheService, ITokenService, IPasswordHasher, Queries)
│       │   └── Common/                    (ResultWrapper, CacheKeys, mapeamentos)
│       ├── HospitalSystem.Infrastructure/ ← detalhes técnicos
│       │   ├── Persistence/               (DbSession/UnitOfWork, Repositories, Queries, Scripts SQL)
│       │   ├── Security/                  (Pbkdf2PasswordHasher, JwtTokenService)
│       │   └── Caching/                   (MemoryCacheService)
│       └── HospitalSystem.Api/            ← HTTP
│           ├── Controllers/
│           ├── Middleware/                (ExceptionMiddleware, CacheHeaderMiddleware)
│           ├── Security/                  (UsuarioAtual, Papeis)
│           └── Program.cs                 (DI, JWT, Swagger, pipeline)
├── web/                                   ← aplicativo PHP (cliente da API)
│   ├── lib/ApiClient.php                  ← cliente HTTP (cURL) + tratamento do ResultWrapper
│   ├── lib/bootstrap.php                  ← sessão, token, exigir_login()
│   ├── login.php / logout.php
│   └── *.php                              ← telas e processar_*.php (agora chamam a API)
├── database/                              ← scripts SQL (schema, dados demo, migração)
├── docs/
│   ├── REGRAS_DE_NEGOCIO.md
│   └── DECISOES_ARQUITETURAIS.md
├── docker-compose.yml
└── .env.example
```

**Regra de dependência:** `Api → Application → Domain` e `Infrastructure → Application/Domain`.
O Domain não referencia nenhum outro projeto nem pacote. Detalhes e justificativas em
**[docs/DECISOES_ARQUITETURAIS.md](docs/DECISOES_ARQUITETURAIS.md)**.

**Fluxo de uma requisição** (ex.: `POST /api/internacoes`):

1. `InternacoesController` recebe o JSON e chama `IInternacaoService.InternarAsync` (nada de regra no controller);
2. o serviço busca paciente e leito pelos repositórios e verifica se o paciente já está internado (RN-INT-01);
3. `Internacao.Internar(paciente, leito)` aplica as regras de domínio: o leito precisa estar Disponível e passa a Ocupado (RN-INT-02);
4. `IUnitOfWork` grava internação + leito na mesma transação (RN-INT-03);
5. o cache do mapa de leitos e do dashboard é invalidado;
6. o serviço devolve um `ResultWrapper`, que o controller converte em `201 Created`.

---

## Como executar

Há duas formas: **Docker** (mais simples, sobe tudo) ou **local** (XAMPP + .NET).

### Opção A — Docker (banco + API + aplicativo)

Pré-requisito: Docker Desktop.

```bash
cp .env.example .env        # no Windows: copy .env.example .env  — depois edite as senhas
docker compose up --build
```

| Serviço | Endereço |
|---|---|
| Aplicativo PHP | http://localhost:8080 |
| API (Swagger) | http://localhost:5080/swagger |
| MariaDB | localhost:**3307** (usuário `hospital`, senha do `.env`) |

O banco é criado vazio e a API cria as tabelas, o administrador e os dados de demonstração na
primeira execução. Para começar do zero: `docker compose down -v`.

### Opção B — Local (XAMPP + .NET 10)

#### 1. Banco de dados

Inicie o **MySQL** no painel do XAMPP (o Apache não é necessário). Não é preciso rodar script: a API
cria o banco **`hospital_api`**, as tabelas, os usuários e os dados de demonstração ao iniciar.

> Usamos um banco novo (`hospital_api`) em vez do `hospital` do sistema PHP antigo. Motivo: a API só cria
> o administrador quando a tabela `usuarios` está vazia; num banco antigo que já tenha usuários, o login do
> admin falharia. Se quiser reaproveitar o banco antigo, a API **acrescenta as colunas novas sem apagar
> dados** (ou rode `database/migracao_php_para_api.sql`).

> Erro `auth_gssapi_client` / método de autenticação desconhecido? Rode no phpMyAdmin:
> `ALTER USER 'root'@'localhost' IDENTIFIED VIA mysql_native_password USING PASSWORD('');`

#### 2. API

Pré-requisito: [.NET 10 SDK](https://dotnet.microsoft.com/download/dotnet/10.0).

As configurações sensíveis **não ficam no código**. Configure-as uma vez com *user-secrets*:

```bash
cd api/src/HospitalSystem.Api
dotnet user-secrets set "ConnectionStrings:HospitalDb" "Server=localhost;Port=3306;Database=hospital_api;User ID=root;Password=;ConvertZeroDateTime=True"
dotnet user-secrets set "Jwt:Key" "uma-chave-aleatoria-e-longa-com-pelo-menos-32-caracteres"
dotnet user-secrets set "Seed:AdminSenha" "Admin@2026"
dotnet user-secrets set "Seed:SenhaUsuariosDemo" "Demo@2026"

dotnet run --launch-profile http
```

A API sobe em **http://localhost:5080** e abre o Swagger. (Perfil `https`: https://localhost:7080 —
rode `dotnet dev-certs https --trust` uma vez.) No Visual Studio, basta abrir `api/HospitalSystem.sln`,
definir `HospitalSystem.Api` como projeto de inicialização e configurar os segredos em
*botão direito no projeto → Manage User Secrets*.

#### 3. Aplicativo PHP

Com a API rodando, abra **outro terminal** e suba o aplicativo com o servidor embutido do PHP do XAMPP:

```bash
cd web
C:\xampp\php\php.exe -S localhost:8000
```

Acesse **http://localhost:8000/login.php**. A extensão cURL já vem ativa no PHP do XAMPP.

> Por que `php -S` e não o Apache? Se outro programa ocupar a porta 80 (no nosso caso, o Laravel Herd),
> `localhost/...` não chega ao Apache. O servidor embutido usa a porta 8000, que fica livre, e mostra
> as alterações nos arquivos PHP sem precisar copiar nada para o `htdocs`.
>
> Se preferir o Apache: copie `web/` para `C:\xampp\htdocs\hospital_system`, dê Start no Apache e
> acesse `http://localhost/hospital_system/login.php`.

O endereço da API está em `web/config/config.php` (`API_BASE_URL`, padrão `http://localhost:5080/api`)
e pode ser trocado pela variável de ambiente `API_BASE_URL`.

#### Problemas comuns na execução local

| Erro | Causa | Solução |
|---|---|---|
| `NETSDK1045: o SDK .NET atual não oferece suporte ao direcionamento .NET 10.0` | Só o .NET 8 (ou anterior) instalado | Instale o .NET 10 SDK e abra um terminal novo |
| Login devolve 401 "E-mail ou senha inválidos" com a senha certa | O banco já tinha usuários e o admin não foi criado | Use um banco novo na connection string (`hospital_api`) |
| `MSB3027` / "O arquivo é bloqueado por HospitalSystem.Api" | Uma instância antiga da API continua rodando | `taskkill /IM HospitalSystem.Api.exe /F` e rode de novo |
| "Site not found" do Laravel Herd em `localhost` | Herd ocupando a porta 80 | Rode o aplicativo com `php -S localhost:8000` |
| "Não foi possível conectar à API" no aplicativo | O terminal da API foi fechado | `dotnet run --launch-profile http` de novo |
| Erro "arquivo em uso" com o projeto no OneDrive | Sincronização durante o build | Pause a sincronização do OneDrive |

### Usuários de demonstração

| Perfil | E-mail | Senha |
|---|---|---|
| Administrador | admin@hospital.local | valor de `Seed:AdminSenha` (ex.: `Admin@2026`) |
| Médico | medico@hospital.local | valor de `Seed:SenhaUsuariosDemo` (ex.: `Demo@2026`) |
| Enfermagem | enfermagem@hospital.local | idem |
| Recepção | recepcao@hospital.local | idem |

Os usuários são criados **apenas** quando a tabela `usuarios` está vazia.

## Configuração do banco de dados

| Chave | Descrição |
|---|---|
| `ConnectionStrings:HospitalDb` | conexão MySQL/MariaDB (user-secrets ou variável `ConnectionStrings__HospitalDb`) |
| `Database:InicializarAutomaticamente` | `true`: cria banco/tabelas e aplica migrações ao iniciar |
| `Database:CriarDadosDemo` | `true`: insere médicos, leitos, medicamentos, insumos e pacientes de exemplo se o banco estiver vazio |

Scripts em `database/`:

- `hospital.sql` — schema completo (o mesmo que a API executa, idempotente);
- `dados_demo.sql` — dados de demonstração;
- `migracao_php_para_api.sql` — migração manual de um banco do sistema PHP antigo.

Mudanças em relação ao banco original: tabela **`usuarios`** e as colunas `triagem.id_consulta`,
`triagem.data_triagem`, `triagem.queixa_principal`, `triagem.classificacao_calculada`,
`prontuario.profissional`, `prescricoes.data_prescricao`, `prescricoes.alerta_confirmado`,
`faturamento.data_pagamento` e `uso_insumos.id_internacao`.

---

## Autenticação JWT

1. O cliente envia `POST /api/auth/login` com e-mail e senha (endpoint público).
2. A API busca o usuário e confere a senha com o hash **PBKDF2** (a senha nunca é armazenada em texto puro).
3. Se estiver correta, gera um **JWT assinado com HMAC-SHA256** contendo `sub` (id), `name`, `email`, `role` (perfil) e `jti`, válido por **60 minutos**.
4. O cliente envia o token em todas as requisições: `Authorization: Bearer <token>`.
5. A API valida assinatura, emissor, audiência e validade. Sem token ou com token inválido/expirado → **401**; perfil sem permissão → **403** (sempre no formato ResultWrapper).

Detalhes de segurança:

- **Seguro por padrão:** todo endpoint exige token, exceto os marcados com `[AllowAnonymous]` (`/api/auth/login` e `/api/status`);
- autorização por perfil com `[Authorize(Roles = ...)]` (matriz em REGRAS_DE_NEGOCIO.md);
- bloqueio da conta por 15 minutos após 5 senhas erradas (RN-USU-08);
- mensagem genérica "E-mail ou senha inválidos" para não revelar quais e-mails existem;
- a chave de assinatura (`Jwt:Key`) fica fora do código; a API não inicia com chave menor que 32 caracteres.

**No aplicativo PHP:** `login.php` chama a API, guarda o token em `$_SESSION['token']` (no servidor,
nunca no navegador) e o `ApiClient` o envia no cabeçalho `Authorization`. Se a API responder 401
(token expirado ou inválido), a sessão é encerrada e o usuário volta para o login.

**Ciclo de vida do token:** emitido no login → enviado em cada requisição → validado pela API sem
consultar o banco (stateless) → expira em 60 min → novo login. O logout descarta o token da sessão.

## Estratégia de cache

Implementado com **IMemoryCache** na estratégia **cache-aside**, atrás da interface `ICacheService`
(Application) com a implementação `MemoryCacheService` (Infrastructure):

1. o serviço pede a chave ao cache;
2. **HIT** → devolve da memória, sem ir ao banco;
3. **MISS** → busca no banco, guarda com **expiração absoluta** e devolve;
4. toda operação de escrita **invalida** as chaves afetadas (`Remover` / `RemoverPorPrefixo`).

| Dado em cache | Expiração | Invalidação |
|---|---|---|
| Médicos, convênios, salas, medicamentos (`catalogo:*`) | 10 min | ao criar, editar ou excluir o item |
| Mapa de leitos (`leitos:{status}`) | 1 min | qualquer mudança em leito ou internação |
| Dashboard (`dashboard`) | 30 s | mudança em paciente, consulta, triagem, leito ou internação |

**Como identificar cada etapa** (exigência do trabalho):

- **Cabeçalho HTTP** `X-Cache: MISS` (veio do banco) ou `X-Cache: HIT` (veio do cache);
- **Log no console da API:**

```
[CACHE MISS] catalogo:medicos → buscando na fonte original (banco de dados)
[CACHE SET]  catalogo:medicos armazenado por 600s
[CACHE HIT]  catalogo:medicos → dado servido da memória (expira em 599s)
[CACHE INVALIDADO] catalogo:medicos → a próxima leitura buscará dados atualizados no banco
[CACHE EXPIROU] dashboard
```

- `DELETE /api/cache` (Administrador) limpa tudo manualmente.

**Quando NÃO usamos cache:** fila de triagem, estoque e faturamento mudam a todo momento e precisam
estar exatos, por isso sempre vão ao banco.

## Padrão de resposta — ResultWrapper

Todas as respostas seguem o mesmo formato, inclusive erros 400/401/403/404/409/422/500:

```json
{ "success": true, "message": "Operação realizada com sucesso.", "data": { }, "errors": [] }
```

| Status | Quando |
|---|---|
| 200 / 201 | sucesso (201 em criação) |
| 400 | JSON mal formado ou tipo inválido |
| 401 | sem token, token inválido/expirado, login inválido |
| 403 | perfil sem permissão |
| 404 | registro não encontrado |
| 409 | duplicidade (CPF, CRM, e-mail, nome) |
| 422 | regra de negócio violada (mensagens com código `RN-XXX-NN`) |
| 500 | erro inesperado (detalhe só no log) |

## Principais endpoints

Lista completa e testável no Swagger (`/swagger`). 🔓 = público; demais exigem token.

| Método | Rota | Descrição |
|---|---|---|
| GET | `/api/status` 🔓 | API no ar |
| POST | `/api/auth/login` 🔓 | autenticação → JWT |
| GET | `/api/auth/me` | dados do usuário do token |
| GET/POST/PUT/DELETE | `/api/usuarios` | usuários (Administrador) · `PATCH /{id}/senha` |
| GET/POST/PUT/DELETE | `/api/pacientes` | pacientes (`?busca=` nome ou CPF) |
| GET | `/api/pacientes/{id}/prontuario` | prontuário completo |
| GET | `/api/pacientes/{id}/gastos` | consolidação de gastos |
| GET/POST/PUT/DELETE | `/api/medicos`, `/api/convenios`, `/api/salas`, `/api/medicamentos` | cadastros (com cache) |
| GET/POST | `/api/consultas` | listar (`?data=&status=`) / agendar |
| GET | `/api/consultas/fila-triagem` | aguardando triagem |
| GET | `/api/consultas/fila-atendimento` | fila ordenada por Manchester |
| PATCH | `/api/consultas/{id}/enviar-triagem` · `/cancelar` · `/nao-compareceu` · `/liberar` | mudança de status |
| POST | `/api/consultas/{id}/triagem` | triagem (risco calculado) |
| POST | `/api/consultas/{id}/prontuario` | evolução clínica |
| POST | `/api/prontuarios/{id}/prescricoes` | prescrição (Médico) |
| POST | `/api/prontuarios/{id}/exames` · PATCH `/api/exames/{id}/resultado` | exames |
| GET/POST/PUT/DELETE | `/api/leitos` · PATCH `/{id}/status` | leitos (mapa com cache) |
| GET/POST | `/api/internacoes` · PATCH `/{id}/alta` · `/{id}/transferencia` | internações |
| GET/POST/PUT | `/api/insumos` · POST `/{id}/movimentacoes` · `/{id}/usos` | estoque |
| GET/POST | `/api/faturamentos` · GET `/resumo` · PATCH `/{id}/pagar` · `/auditoria` · `/aprovar` · `/cancelar` | faturamento |
| GET | `/api/dashboard` | indicadores (com cache) |
| DELETE | `/api/cache` | limpa o cache (Administrador) |

## Exemplos de requisições e respostas

Mais exemplos prontos em `api/HospitalSystem.Api.http`.

**Login**

```http
POST /api/auth/login
Content-Type: application/json

{ "email": "admin@hospital.local", "senha": "Admin@2026" }
```

```json
{
  "success": true,
  "message": "Login realizado com sucesso.",
  "data": {
    "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
    "tipo": "Bearer",
    "expiraEm": "2026-11-22T14:46:32-03:00",
    "usuario": { "id": 1, "nome": "Administrador do Sistema", "email": "admin@hospital.local",
                 "perfil": "Administrador", "ativo": true, "bloqueado": false }
  },
  "errors": []
}
```

**Endpoint protegido sem token** → `401`

```json
{ "success": false, "message": "Token não informado. Faça login para acessar este recurso.",
  "data": null, "errors": ["Token não informado. Faça login para acessar este recurso."] }
```

**Regra de negócio violada** — `POST /api/pacientes` com dados inválidos → `422`

```json
{
  "success": false,
  "message": "A operação viola regras de negócio.",
  "data": null,
  "errors": [
    "RN-PAC-02: CPF inválido.",
    "RN-PAC-04: Data de nascimento é obrigatória e não pode ser futura.",
    "RN-PAC-05: Tipo sanguíneo inválido. Use: O+, O-, A+, A-, B+, B-, AB+, AB-."
  ]
}
```

**Triagem** — `POST /api/consultas/1/triagem` → `201` (risco calculado pela API)

```json
{ "temperatura": 39.5, "pressaoArterial": "13/9", "frequenciaCardiaca": 105, "saturacaoOxigenio": 96, "escalaDor": 3 }
```

```json
{ "success": true, "message": "Triagem registrada. Classificação: Laranja.",
  "data": { "id": 1, "idConsulta": 1, "pressaoArterial": "130/90", "classificacaoRisco": "Laranja", "...": "..." },
  "errors": [] }
```

Tentar reduzir para "Verde" com esses sinais → `422 RN-TRI-05: Pelos sinais vitais o risco mínimo é Laranja; a classificação pode ser elevada, mas não reduzida.`

**Perfil sem permissão** — Recepção tentando excluir paciente → `403`

```json
{ "success": false, "message": "Acesso negado.", "data": null,
  "errors": ["O perfil 'Recepcao' não tem permissão para esta operação."] }
```

**Cache** — `GET /api/medicos` duas vezes:

```
1ª chamada → HTTP 200, X-Cache: MISS
2ª chamada → HTTP 200, X-Cache: HIT
POST /api/medicos (novo médico) → invalida catalogo:medicos
3ª chamada → HTTP 200, X-Cache: MISS
```

---

## Roteiro de demonstração (seção 11 da especificação)

1. **Execução da API:** `dotnet run` (ou `docker compose up`) e abrir `/swagger`. Mostrar no log a criação/migração do banco.
2. **Arquitetura em camadas:** abrir a solução e mostrar os 4 projetos e que o `HospitalSystem.Domain.csproj` não tem dependências.
3. **Endpoint público × protegido:** `GET /api/status` funciona; `GET /api/pacientes` sem token → 401 em ResultWrapper.
4. **Autenticação e JWT:** `POST /api/auth/login`, copiar o token, colar em *Authorize* no Swagger; mostrar o conteúdo do token em jwt.io (claims `sub`, `name`, `role`, `exp`).
5. **Endpoint protegido com token:** `GET /api/auth/me` e `GET /api/pacientes`.
6. **Autorização por perfil:** logar como `recepcao@` e tentar `DELETE /api/pacientes/{id}` → 403.
7. **Cache:** `GET /api/medicos` duas vezes (X-Cache MISS → HIT e logs no console); criar um médico; `GET` de novo → MISS.
8. **ResultWrapper:** mostrar sucesso, 404, 409 (CPF repetido), 422 (CPF inválido) e 400 (JSON quebrado) — todos no mesmo formato.
9. **Aplicativo consumindo a API:** logar no PHP, cadastrar paciente (vai para a fila), triar (risco calculado), atender (evolução + prescrição com alerta de interação), internar, lançar insumo e emitir a guia com o valor consolidado. Parar a API e mostrar a mensagem amigável no aplicativo.

## Instruções para reprodução do projeto

```bash
git clone <url-do-repositorio>
cd HospitalSystem
# Docker
cp .env.example .env && docker compose up --build
# ou local: seguir "Opção B" acima
```

Para publicar este código num repositório novo:

```bash
git init
git add .
git commit -m "API ASP.NET Core + aplicativo PHP integrado"
git branch -M main
git remote add origin <url-do-repositorio>
git push -u origin main
```

O `.gitignore` já exclui `bin/`, `obj/` e o `.env` com as senhas.
