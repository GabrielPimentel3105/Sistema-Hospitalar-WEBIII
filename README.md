# HospitalSystem --- Guia de execução (Vue.js)

Este documento explica como executar o **HospitalSystem com frontend
Vue.js**, backend em C#/.NET e banco de dados MySQL.

> **Importante:** o frontend Vue substitui a interface PHP para esta
> forma de execução. Para abrir a versão Vue, não é necessário iniciar o
> servidor PHP nem o Apache do XAMPP. O XAMPP será utilizado apenas para
> iniciar o MySQL.

## 1. Requisitos

-   Windows.
-   **XAMPP**, com o MySQL disponível.
-   **.NET 10 SDK**.
-   **Node.js 18 ou superior**, que inclui o npm.
-   O projeto extraído em uma pasta local.

O exemplo deste guia considera que o projeto está em:

``` powershell
C:\Users\Aluno\Documents\HospitalSystem
```

Se você extraiu o ZIP em outro local, substitua esse caminho nos
comandos abaixo pelo caminho correto.

------------------------------------------------------------------------

# 2. Primeira execução neste computador

Siga esta seção apenas na primeira vez em que for preparar o projeto em
um computador.

## Passo 1 --- Extrair o projeto

Extraia o arquivo ZIP do HospitalSystem para uma pasta local. Por
exemplo:

``` text
C:\Users\Aluno\Documents\HospitalSystem
```

Confira se, dentro dessa pasta, existem as pastas `api`, `frontend` e
`database`.

## Passo 2 --- Iniciar o MySQL

1.  Abra o **XAMPP Control Panel**.
2.  Na linha **MySQL**, clique em **Start**.
3.  Aguarde o serviço ficar ativo.

Para a configuração descrita neste guia, o MySQL utiliza a porta `3306`,
usuário `root` e senha vazia. Se a instalação local utilizar outra
senha, ajuste a conexão no Passo 4.

> Não é necessário iniciar o Apache do XAMPP para executar o frontend
> Vue.

## Passo 3 --- Configurar os segredos da API

Abra um PowerShell e entre na pasta do projeto da API:

``` powershell
cd "C:\Users\Aluno\Documents\HospitalSystem\api\src\HospitalSystem.Api"
```

Configure a conexão com o banco de dados:

``` powershell
dotnet user-secrets set "ConnectionStrings:HospitalDb" "Server=localhost;Port=3306;Database=hospital_api;User ID=root;Password=;ConvertZeroDateTime=True"
```

Se o usuário `root` do MySQL tiver senha, informe-a depois de
`Password=`. Exemplo: `Password=minhasenha;`.

Configure a chave JWT:

``` powershell
dotnet user-secrets set "Jwt:Key" "chave-secreta-do-grupo-com-mais-de-32-caracteres"
```

Configure a senha inicial do administrador:

``` powershell
dotnet user-secrets set "Seed:AdminSenha" "Admin@2026"
```

Configure a senha inicial dos usuários de demonstração:

``` powershell
dotnet user-secrets set "Seed:SenhaUsuariosDemo" "Demo@2026"
```

Esses comandos salvam as configurações de desenvolvimento para o projeto
da API neste computador. Em outro computador, será necessário repetir
esta configuração.

## Passo 4 --- Instalar as dependências do Vue.js

Abra um **segundo PowerShell** e entre na pasta do frontend:

``` powershell
cd "C:\Users\Aluno\Documents\HospitalSystem\frontend"
```

Instale as dependências:

``` powershell
npm install
```

Aguarde a conclusão. Esse procedimento cria a pasta `node_modules` e
instala os pacotes definidos no `package.json`.

> A instalação é necessária na primeira preparação do frontend neste
> computador. Nas próximas execuções, normalmente não será necessário
> repetir `npm install`.

------------------------------------------------------------------------

# 3. Abrir o sistema nas próximas vezes

Depois que o projeto já estiver configurado e as dependências do Vue
estiverem instaladas, não é necessário repetir os passos de configuração
dos segredos nem `npm install`.

## Passo 1 --- Iniciar o MySQL

1.  Abra o XAMPP Control Panel.
2.  Clique em **Start** na linha **MySQL**.
3.  Mantenha o MySQL ativo enquanto utilizar o sistema.

## Passo 2 --- Iniciar a API

Abra um PowerShell e execute:

``` powershell
cd "C:\Users\Aluno\Documents\HospitalSystem\api\src\HospitalSystem.Api"
```

Depois:

``` powershell
dotnet run --launch-profile http
```

Aguarde mensagens semelhantes a:

``` text
Banco de dados pronto.
Now listening on: http://localhost:5080
```

Mantenha essa janela aberta. Ela mantém a API em execução.

A API inicializa o banco automaticamente, conforme a configuração do
projeto. Na primeira inicialização, ela também cria os dados de
demonstração quando necessário.

## Passo 3 --- Iniciar o frontend Vue.js

Abra **outro PowerShell**, sem fechar a janela da API:

``` powershell
cd "C:\Users\Aluno\Documents\HospitalSystem\frontend"
```

Execute:

``` powershell
npm run dev
```

O Vite deverá informar um endereço semelhante a:

``` text
Local: http://localhost:5173/
```

Mantenha essa janela aberta também.

## Passo 4 --- Acessar o sistema

Abra o navegador em:

**Frontend Vue.js:** http://localhost:5173

**Documentação da API (Swagger):** http://localhost:5080/swagger

------------------------------------------------------------------------

# 4. Usuários e senhas de demonstração

O projeto configura os seguintes usuários de demonstração:

  Perfil          E-mail                        Senha inicial
  --------------- ----------------------------- ---------------
  Administrador   `admin@hospital.local`        `Admin@2026`
  Médico          `medico@hospital.local`       `Demo@2026`
  Enfermagem      `enfermagem@hospital.local`   `Demo@2026`
  Recepção        `recepcao@hospital.local`     `Demo@2026`

**Observação:** essas são as credenciais iniciais configuradas para a
criação dos usuários de demonstração. Se o banco já tiver sido
inicializado anteriormente, executar novamente a API não significa
necessariamente redefinir senhas de contas existentes. Se o login não
funcionar, confira se está usando o banco `hospital_api` e se as
credenciais correspondem às utilizadas na primeira criação dos usuários.

------------------------------------------------------------------------

# 5. Como encerrar o sistema

1.  Na janela do PowerShell do Vue, pressione `Ctrl + C`.
2.  Na janela do PowerShell da API, pressione `Ctrl + C`.
3.  No XAMPP, clique em **Stop** na linha MySQL.

Não feche os terminais à força enquanto os servidores estiverem em
execução.

------------------------------------------------------------------------

# 6. Problemas comuns

  --------------------------------------------------------------------------------------
  Problema                                           O que verificar
  -------------------------------------------------- -----------------------------------
  `Connection string 'HospitalDb' não configurada`   Execute novamente os comandos
                                                     `dotnet user-secrets set` da seção
                                                     2, Passo 3, neste computador.

  Erro de conexão com MySQL                          Confira se o MySQL está iniciado no
                                                     XAMPP, se a porta é `3306` e se
                                                     usuário e senha estão corretos.

  `NETSDK1045` ou SDK .NET incompatível              Verifique se o .NET 10 SDK está
                                                     instalado.

  `node` ou `npm` não é reconhecido                  Verifique a instalação do Node.js e
                                                     abra um novo PowerShell.

  `npm run dev` não encontra dependências            Entre na pasta `frontend` e execute
                                                     `npm install`.

  Swagger não abre em `localhost:5080`               Confira se a API está rodando e se
                                                     o terminal dela continua aberto.

  Vue abre, mas não consegue fazer login             Confira se a API está rodando em
                                                     `http://localhost:5080`, se o MySQL
                                                     está ativo e se o banco contém os
                                                     usuários.

  Erro de CORS                                       Confira se a origem
                                                     `http://localhost:5173` está na
                                                     configuração
                                                     `Cors:OrigensPermitidas` da API.

  Erro de compilação do Vue                          Confira a mensagem exibida pelo
                                                     Vite e o arquivo/linha indicados.
                                                     Corrija o código e salve o arquivo.
  --------------------------------------------------------------------------------------

------------------------------------------------------------------------

# 7. Resumo rápido dos comandos

Depois da primeira configuração, para abrir o sistema basta:

**1. XAMPP:** iniciar o MySQL.

**2. Primeiro PowerShell --- API:**

``` powershell
cd "C:\Users\Aluno\Documents\HospitalSystem\api\src\HospitalSystem.Api"
dotnet run --launch-profile http
```

**3. Segundo PowerShell --- Vue:**

``` powershell
cd "C:\Users\Aluno\Documents\HospitalSystem\frontend"
npm run dev
```

**4. Navegador:**

``` text
http://localhost:5173
```

Lembre-se: mantenha os dois terminais abertos durante o uso do sistema.

------------------------------------------------------------------------

**Arquitetura utilizada:** frontend Vue.js 3 com Vite, Vue Router, Pinia
e Axios; backend ASP.NET Core/.NET 10; banco de dados MySQL.
