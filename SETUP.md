# Guia de Execução - Access Control and Biometric Video Monitoring System

Este guia fornece instruções detalhadas para configurar e executar o sistema de controle de acesso e monitoramento de vídeo.

## Índice

1. [Requisitos do Sistema](#requisitos-do-sistema)
2. [Instalação Local](#instalação-local)
3. [Execução com Docker Compose](#execução-com-docker-compose)
4. [Configuração de Dispositivos](#configuração-de-dispositivos)
5. [Primeiros Passos](#primeiros-passos)
6. [Troubleshooting](#troubleshooting)

## Requisitos do Sistema

### Instalação Local

- **Node.js**: v22.0.0 ou superior
- **npm/pnpm**: v9.0.0 ou superior
- **MySQL**: v8.0 ou superior (ou TiDB)
- **Git**: v2.0 ou superior
- **Navegador**: Chrome, Firefox, Safari ou Edge (versões recentes)

### Docker Compose

- **Docker**: v20.10 ou superior
- **Docker Compose**: v2.0 ou superior
- **Espaço em disco**: Mínimo 5GB

## Instalação Local

### Passo 1: Clone o Repositório

```bash
git clone https://github.com/seu-usuario/accessControlBioMonitManus.git
cd accessControlBioMonitManus
```

### Passo 2: Instale as Dependências

```bash
# Instale o pnpm globalmente (se não tiver)
npm install -g pnpm

# Instale as dependências do projeto
pnpm install
```

### Passo 3: Configure o Banco de Dados

#### Opção A: MySQL Local

1. Instale MySQL Community Server:
   - **macOS**: `brew install mysql`
   - **Ubuntu/Debian**: `sudo apt-get install mysql-server`
   - **Windows**: Baixe de https://dev.mysql.com/downloads/mysql/

2. Inicie o MySQL:
   ```bash
   # macOS/Linux
   mysql.server start
   
   # Windows
   net start MySQL80
   ```

3. Crie o banco de dados:
   ```bash
   mysql -u root -p
   ```

   ```sql
   CREATE DATABASE access_control;
   CREATE USER 'appuser'@'localhost' IDENTIFIED BY 'apppass123';
   GRANT ALL PRIVILEGES ON access_control.* TO 'appuser'@'localhost';
   FLUSH PRIVILEGES;
   EXIT;
   ```

#### Opção B: MySQL com Docker

```bash
docker run -d \
  --name access-control-db \
  -e MYSQL_ROOT_PASSWORD=root123 \
  -e MYSQL_DATABASE=access_control \
  -e MYSQL_USER=appuser \
  -e MYSQL_PASSWORD=apppass123 \
  -p 3306:3306 \
  mysql:8.0
```

### Passo 4: Configure as Variáveis de Ambiente

1. Crie o arquivo `.env`:
   ```bash
   cp .env.example .env
   ```

2. Edite o arquivo `.env` com suas configurações:
   ```env
   # Database
   DATABASE_URL=mysql://appuser:apppass123@localhost:3306/access_control
   
   # JWT
   JWT_SECRET=seu-secret-key-super-seguro-aqui
   
   # Manus OAuth (obtenha em https://manus.im)
   VITE_APP_ID=seu-app-id
   OAUTH_SERVER_URL=https://api.manus.im
   VITE_OAUTH_PORTAL_URL=https://auth.manus.im
   OWNER_OPEN_ID=seu-owner-id
   OWNER_NAME=Seu Nome
   
   # App Configuration
   VITE_APP_TITLE=Access Control System
   VITE_APP_LOGO=https://seu-dominio.com/logo.png
   
   # Manus APIs
   BUILT_IN_FORGE_API_URL=https://api.manus.im
   BUILT_IN_FORGE_API_KEY=sua-api-key
   ```

### Passo 5: Execute as Migrações do Banco de Dados

```bash
pnpm db:push
```

Isso criará todas as tabelas necessárias no banco de dados.

### Passo 6: Inicie o Servidor de Desenvolvimento

```bash
pnpm dev
```

A aplicação estará disponível em:
- **Frontend**: http://localhost:5173
- **Backend**: http://localhost:3000

## Execução com Docker Compose

### Passo 1: Clone o Repositório

```bash
git clone https://github.com/seu-usuario/accessControlBioMonitManus.git
cd accessControlBioMonitManus
```

### Passo 2: Configure as Variáveis de Ambiente

```bash
cp .env.example .env
```

Edite o arquivo `.env` conforme necessário.

### Passo 3: Inicie os Serviços

```bash
# Inicie todos os serviços em background
docker-compose up -d

# Ou, para ver os logs em tempo real
docker-compose up
```

Isso iniciará:
- **MySQL**: Porta 3306
- **Backend**: Porta 3000
- **Redis**: Porta 6379

### Passo 4: Execute as Migrações

```bash
docker-compose exec backend pnpm db:push
```

### Passo 5: Acesse a Aplicação

Abra seu navegador e acesse:
- **Frontend**: http://localhost:3000
- **API**: http://localhost:3000/api/trpc

### Comandos Úteis do Docker Compose

```bash
# Ver status dos serviços
docker-compose ps

# Ver logs
docker-compose logs -f backend
docker-compose logs -f db

# Parar serviços
docker-compose down

# Remover volumes (limpar banco de dados)
docker-compose down -v

# Reiniciar um serviço
docker-compose restart backend
```

## Configuração de Dispositivos

### Adicionar Dispositivo Facial (ControlID)

1. Acesse a aplicação em http://localhost:3000
2. Faça login com suas credenciais
3. Clique em **Dispositivos Faciais** no menu lateral
4. Clique em **Adicionar Dispositivo**
5. Preencha os dados:
   - **Nome**: Entrada Principal
   - **Marca**: ControlID
   - **Modelo**: FR-1000
   - **IP**: 192.168.1.100
   - **Porta**: 80
   - **Usuário**: admin
   - **Senha**: admin
   - **Localização**: Prédio A, Andar 1
6. Clique em **Adicionar Dispositivo**
7. Clique em **Verificar Status** para testar a conexão

### Adicionar Dispositivo de Vídeo (Hikvision)

1. Acesse a aplicação em http://localhost:3000
2. Clique em **Câmeras e Vídeo** no menu lateral
3. Clique em **Adicionar Dispositivo**
4. Preencha os dados:
   - **Nome**: Câmera Entrada
   - **Marca**: Hikvision
   - **Tipo**: Câmera IP
   - **Modelo**: DS-2CD2143G0-I
   - **IP**: 192.168.1.101
   - **Porta**: 80
   - **Usuário**: admin
   - **Senha**: admin
   - **Localização**: Prédio A, Andar 1
5. Clique em **Adicionar Dispositivo**

### Cadastrar Usuário

1. Acesse a aplicação em http://localhost:3000
2. Clique em **Usuários** no menu lateral
3. Clique em **Adicionar Usuário**
4. Preencha os dados:
   - **Nome**: João Silva
   - **Email**: joao@example.com
   - **Foto**: Selecione uma imagem
   - **Papel**: Usuário
5. Clique em **Salvar**
6. Na página do usuário, clique em **Sincronizar com Dispositivo**
7. Selecione o dispositivo facial
8. Clique em **Sincronizar**

## Primeiros Passos

### 1. Primeiro Login

1. Acesse http://localhost:3000
2. Clique em **Sign in**
3. Escolha um método de login:
   - Google
   - Facebook
   - Apple
   - Email/Senha

### 2. Explorar o Dashboard

Após fazer login, você verá o dashboard com:
- Número de dispositivos conectados
- Registros de acesso recentes
- Eventos de vídeo recentes

### 3. Configurar Dispositivos

1. Vá para **Dispositivos Faciais** e adicione seus dispositivos
2. Vá para **Câmeras e Vídeo** e adicione suas câmeras
3. Verifique o status de cada dispositivo

### 4. Gerenciar Usuários

1. Vá para **Usuários**
2. Adicione novos usuários
3. Sincronize cada usuário com os dispositivos faciais

### 5. Monitorar Acessos

1. Vá para **Registros de Acesso**
2. Visualize os registros de acesso
3. Use filtros para refinar a busca
4. Exporte relatórios em PDF ou CSV

## Troubleshooting

### Erro: "Cannot connect to database"

**Solução:**
1. Verifique se o MySQL está rodando:
   ```bash
   mysql -u root -p -e "SELECT 1"
   ```

2. Verifique a `DATABASE_URL` no arquivo `.env`

3. Teste a conexão:
   ```bash
   mysql -h localhost -u appuser -p access_control
   ```

### Erro: "OAuth configuration missing"

**Solução:**
1. Verifique se as variáveis de ambiente estão configuradas:
   - `VITE_APP_ID`
   - `OAUTH_SERVER_URL`
   - `VITE_OAUTH_PORTAL_URL`

2. Obtenha as credenciais em https://manus.im

### Erro: "Device connection failed"

**Solução:**
1. Verifique se o dispositivo está online:
   ```bash
   ping 192.168.1.100
   ```

2. Verifique as credenciais (usuário e senha)

3. Verifique se a porta está correta (geralmente 80 ou 8080)

4. Verifique se o firewall permite a conexão

### Erro: "Port 3000 already in use"

**Solução:**
```bash
# Encontre o processo usando a porta
lsof -i :3000

# Mate o processo
kill -9 <PID>

# Ou use uma porta diferente
PORT=3001 pnpm dev
```

### Erro: "pnpm: command not found"

**Solução:**
```bash
npm install -g pnpm
```

### Docker Compose não inicia

**Solução:**
1. Verifique se o Docker está rodando:
   ```bash
   docker --version
   docker-compose --version
   ```

2. Verifique os logs:
   ```bash
   docker-compose logs
   ```

3. Recrie os containers:
   ```bash
   docker-compose down -v
   docker-compose up -d
   ```

## Próximos Passos

Após a instalação bem-sucedida:

1. **Integrar Dispositivos**: Configure seus dispositivos faciais e de vídeo
2. **Cadastrar Usuários**: Adicione usuários ao sistema
3. **Configurar Notificações**: Configure alertas para eventos importantes
4. **Gerar Relatórios**: Use a funcionalidade de relatórios para análise
5. **Customizar**: Personalize o sistema conforme suas necessidades

## Suporte

Para mais informações, consulte:
- [README.md](README.md) - Documentação geral
- [GitHub Issues](https://github.com/seu-usuario/accessControlBioMonitManus/issues) - Reportar problemas
- [Documentação Manus](https://docs.manus.im) - Documentação da plataforma

## Licença

Este projeto está licenciado sob a MIT License.
