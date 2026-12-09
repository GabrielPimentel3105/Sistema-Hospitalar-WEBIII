# Como abrir o sistema — guia rápido

Leva uns 10 minutos na primeira vez. Detalhes e explicações estão no `README.md`.

## 1. Instale (só na primeira vez)

- **XAMPP** (para o MySQL): https://www.apachefriends.org
- **.NET 10 SDK** (Windows x64): https://dotnet.microsoft.com/download/dotnet/10.0

Depois de instalar o .NET, abra um **Prompt de Comando novo** e confira: `dotnet --list-sdks` deve mostrar uma linha `10.0...`.

## 2. Descompacte

Extraia o zip numa pasta, por exemplo `C:\projetos\HospitalSystem`. Se a pasta tiver espaço no nome, use o caminho **entre aspas** nos comandos.

## 3. Ligue o banco

Abra o **XAMPP Control Panel** e clique em **Start** no **MySQL**.

## 4. Configure a API (só na primeira vez)

No Prompt de Comando:

```
cd "C:\projetos\HospitalSystem\api\src\HospitalSystem.Api"
dotnet user-secrets set "ConnectionStrings:HospitalDb" "Server=localhost;Port=3306;Database=hospital_api;User ID=root;Password=;ConvertZeroDateTime=True"
dotnet user-secrets set "Jwt:Key" "chave-secreta-do-grupo-com-mais-de-32-caracteres"
dotnet user-secrets set "Seed:AdminSenha" "Admin@2026"
dotnet user-secrets set "Seed:SenhaUsuariosDemo" "Demo@2026"
```

Se o seu MySQL tiver senha no usuário `root`, coloque-a depois de `Password=`.

## 5. Rode a API (sempre)

No mesmo Prompt de Comando:

```
dotnet run --launch-profile http
```

Espere aparecer `Banco de dados pronto.` e `Now listening on: http://localhost:5080`. **Não feche essa janela.**

## 6. Rode o aplicativo (sempre)

Abra **outro** Prompt de Comando:

```
cd "C:\projetos\HospitalSystem\web"
C:\xampp\php\php.exe -S localhost:8000
```

**Não feche essa janela também.**

## 7. Acesse

| O quê | Endereço |
|---|---|
| Aplicativo | http://localhost:8000/login.php |
| API (Swagger) | http://localhost:5080/swagger |

| Perfil | E-mail | Senha |
|---|---|---|
| Administrador | admin@hospital.local | Admin@2026 |
| Médico | medico@hospital.local | Demo@2026 |
| Enfermagem | enfermagem@hospital.local | Demo@2026 |
| Recepção | recepcao@hospital.local | Demo@2026 |

**No Swagger:** faça `POST /api/auth/login`, copie o `token` da resposta, clique em **Authorize** e cole o token.

Para desligar: **Ctrl + C** em cada janela.

## Se der erro

| Erro | Solução |
|---|---|
| `NETSDK1045 ... .NET 10.0` | Instale o .NET 10 SDK e abra um Prompt novo |
| `dotnet` não é reconhecido | Feche e abra o Prompt depois de instalar |
| Erro de conexão com o MySQL | Dê Start no MySQL do XAMPP |
| `auth_gssapi_client` | No phpMyAdmin → SQL: `ALTER USER 'root'@'localhost' IDENTIFIED VIA mysql_native_password USING PASSWORD('');` |
| "O arquivo é bloqueado por HospitalSystem.Api" | `taskkill /IM HospitalSystem.Api.exe /F` e rode de novo |
| Login com 401 "E-mail ou senha inválidos" | Confira se usou `Database=hospital_api` no passo 4 |
| "Não foi possível conectar à API" no aplicativo | A janela da API foi fechada; rode o passo 5 de novo |
| Erro "arquivo em uso" (projeto no OneDrive) | Pause a sincronização do OneDrive |

## 8. (Opcional) Frontend Vue.js

Com a API rodando (passo 5), abra um terceiro Prompt de Comando:

```
cd "C:\projetos\HospitalSystem\frontend"
npm install
npm run dev
```

Acesse **http://localhost:5173** (precisa do Node.js 18 ou superior). O frontend PHP continua funcionando em paralelo.
Detalhes em `frontend/README.md`.
