# Access Control and Biometric Video Monitoring System

Um sistema completo de controle de acesso e monitoramento de vídeo com reconhecimento facial, integração com múltiplos dispositivos biométricos e de vídeo, gerenciamento de usuários e geração de relatórios.

## Características Principais

- **Autenticação Multi-Plataforma**: Suporte para Google, Facebook, Apple e email/senha
- **Reconhecimento Facial**: Integração com dispositivos ControlID, Hikvision e Intelbras
- **Monitoramento de Vídeo**: Suporte para DVR, NVR e câmeras IP
- **Gerenciamento de Usuários**: Cadastro, edição e sincronização de usuários com dispositivos
- **Registros de Acesso**: Visualização, filtro e exportação de logs de acesso
- **Dashboard em Tempo Real**: Estatísticas e eventos recentes
- **Relatórios em PDF**: Geração de relatórios de acesso
- **Controle de Portas**: Abertura remota de portas via interface web
- **Responsivo**: Interface adaptável para desktop e mobile

## Tecnologias Utilizadas

### Frontend
- **React 19** com TypeScript
- **Tailwind CSS 4** para estilização
- **tRPC** para comunicação com backend
- **Shadcn/ui** para componentes UI
- **Wouter** para roteamento
- **Vite** como bundler

### Backend
- **Node.js** com Express
- **tRPC 11** para APIs type-safe
- **MySQL/TiDB** com Drizzle ORM
- **Manus OAuth** para autenticação
- **Axios** para integração com APIs de dispositivos

### DevOps
- **Docker** e **Docker Compose** para containerização
- **GitHub** para versionamento de código

## Pré-requisitos

- Node.js 22+
- pnpm (gerenciador de pacotes)
- MySQL 8.0+ ou TiDB
- Docker e Docker Compose (opcional, para containerização)

## Instalação

### 1. Clone o repositório

```bash
git clone https://github.com/seu-usuario/accessControlBioMonitManus.git
cd accessControlBioMonitManus
```

### 2. Instale as dependências

```bash
pnpm install
```

### 3. Configure as variáveis de ambiente

Crie um arquivo `.env` na raiz do projeto com base no `.env.example`:

```bash
cp .env.example .env
```

Edite o arquivo `.env` com suas configurações:

```env
DATABASE_URL=mysql://appuser:apppass123@localhost:3306/access_control
JWT_SECRET=sua-chave-secreta-aqui
VITE_APP_ID=seu-app-id
# ... outras variáveis
```

### 4. Configure o banco de dados

```bash
pnpm db:push
```

### 5. Inicie o servidor de desenvolvimento

```bash
pnpm dev
```

A aplicação estará disponível em `http://localhost:3000`

## Uso com Docker Compose

### 1. Crie o arquivo `.env`

```bash
cp .env.example .env
```

### 2. Inicie os serviços

```bash
docker-compose up -d
```

Isso iniciará:
- MySQL (porta 3306)
- Backend Node.js (porta 3000)
- Redis (porta 6379)

### 3. Execute as migrações do banco de dados

```bash
docker-compose exec backend pnpm db:push
```

### 4. Acesse a aplicação

Abra o navegador e acesse `http://localhost:3000`

## Estrutura do Projeto

```
accessControlBioMonitManus/
├── client/                 # Frontend React
│   ├── src/
│   │   ├── components/    # Componentes React
│   │   ├── pages/         # Páginas da aplicação
│   │   ├── hooks/         # Custom hooks
│   │   ├── lib/           # Utilitários
│   │   └── App.tsx        # Componente principal
│   └── index.html
├── server/                 # Backend Node.js
│   ├── devices/           # Clientes de integração com dispositivos
│   ├── routers/           # Routers tRPC
│   ├── db.ts              # Helpers de banco de dados
│   ├── routers.ts         # Router principal
│   └── _core/             # Código core do servidor
├── drizzle/               # Schema e migrações do banco
├── storage/               # Helpers de armazenamento S3
├── shared/                # Código compartilhado
├── docker-compose.yml     # Configuração Docker Compose
├── Dockerfile             # Dockerfile da aplicação
├── package.json
└── README.md
```

## Integração com Dispositivos

### ControlID

A integração com ControlID é feita através da API REST. Configure o IP e credenciais do dispositivo na interface de gerenciamento.

**Endpoints principais:**
- `POST /login.fcgi` - Autenticação
- `POST /user_add_image.fcgi` - Cadastro de usuário com foto
- `POST /execute_actions.fcgi` - Acionamento de relé/abertura de porta

### Hikvision

A integração com Hikvision utiliza a Intelligent Security API (ISAPI). Configure o IP e credenciais do dispositivo.

**Endpoints principais:**
- `GET /ISAPI/System/deviceInfo` - Informações do dispositivo
- `PUT /ISAPI/Intelligent/FDLib/{id}/FaceRec/{userId}` - Cadastro de usuário
- `PUT /ISAPI/AccessControl/RemoteControl/door/{id}/unlock` - Abertura de porta

### Intelbras

A integração com Intelbras está em desenvolvimento. Será necessário solicitar a documentação da API junto ao fabricante.

## Gerenciamento de Dispositivos

### Cadastrar Dispositivo Facial

1. Acesse **Dispositivos Faciais** no menu lateral
2. Clique em **Adicionar Dispositivo**
3. Preencha os dados:
   - Nome do dispositivo
   - Marca (ControlID, Hikvision, Intelbras)
   - Modelo
   - Endereço IP e porta
   - Credenciais de acesso
   - Localização
4. Clique em **Adicionar Dispositivo**

### Verificar Status do Dispositivo

1. Na lista de dispositivos, clique em **Verificar Status**
2. O sistema testará a conexão com o dispositivo
3. O status será atualizado em tempo real

## Gerenciamento de Usuários

### Cadastrar Usuário

1. Acesse **Usuários** no menu lateral
2. Clique em **Adicionar Usuário**
3. Preencha os dados:
   - Nome completo
   - Email
   - Foto (upload)
   - Papel (Usuário, Operador, Admin)
4. Clique em **Salvar**

### Sincronizar Usuário com Dispositivo

1. Na página do usuário, clique em **Sincronizar com Dispositivo**
2. Selecione o dispositivo facial
3. O sistema enviará a foto do usuário para o dispositivo

## Registros de Acesso

### Visualizar Registros

1. Acesse **Registros de Acesso** no menu lateral
2. Use os filtros para refinar a busca:
   - Tipo de acesso (Concedido, Negado, Abertura Manual)
   - Período de data
   - Dispositivo
3. Visualize os detalhes de cada registro

### Exportar Registros

1. Na página de registros, clique em **Exportar PDF** ou **Exportar CSV**
2. O arquivo será baixado automaticamente

## API tRPC

A aplicação utiliza tRPC para comunicação entre frontend e backend. Os routers disponíveis são:

### Dispositivos
- `devices.facialDevices.list()` - Listar dispositivos faciais
- `devices.facialDevices.get(id)` - Obter dispositivo facial
- `devices.facialDevices.healthCheck(id)` - Verificar saúde do dispositivo
- `devices.videoDevices.list()` - Listar dispositivos de vídeo
- `devices.videoDevices.get(id)` - Obter dispositivo de vídeo
- `devices.doorControls.list()` - Listar controles de porta
- `devices.doorControls.unlock(id)` - Abrir porta

### Usuários
- `users.list()` - Listar usuários
- `users.get(id)` - Obter usuário
- `users.update(id, data)` - Atualizar usuário
- `users.biometrics.list(userId)` - Listar biometrias do usuário
- `users.biometrics.enroll(data)` - Registrar biometria
- `users.biometrics.delete(id)` - Deletar biometria

### Logs
- `logs.accessLogs.list(limit, offset)` - Listar registros de acesso
- `logs.accessLogs.getByUser(userId)` - Registros de acesso por usuário
- `logs.accessLogs.getByDevice(deviceId)` - Registros de acesso por dispositivo
- `logs.accessLogs.create(data)` - Criar registro de acesso
- `logs.videoEvents.list(limit, offset)` - Listar eventos de vídeo
- `logs.videoEvents.getByDevice(deviceId)` - Eventos de vídeo por dispositivo
- `logs.videoEvents.create(data)` - Criar evento de vídeo

## Desenvolvimento

### Estrutura de Desenvolvimento

O projeto segue a estrutura padrão de aplicações tRPC:

1. **Definir schema** em `drizzle/schema.ts`
2. **Executar migração** com `pnpm db:push`
3. **Adicionar helpers** em `server/db.ts`
4. **Criar procedures** em `server/routers.ts`
5. **Consumir no frontend** com hooks tRPC

### Scripts Disponíveis

```bash
# Desenvolvimento
pnpm dev              # Inicia servidor de desenvolvimento

# Build
pnpm build            # Compila a aplicação

# Banco de dados
pnpm db:push          # Aplica migrações
pnpm db:generate      # Gera migrações
pnpm db:migrate       # Executa migrações

# Linting
pnpm lint             # Executa linter

# Testes
pnpm test             # Executa testes
```

## Variáveis de Ambiente

As seguintes variáveis de ambiente são necessárias:

| Variável | Descrição | Exemplo |
|----------|-----------|---------|
| `DATABASE_URL` | URL de conexão com MySQL | `mysql://user:pass@localhost/db` |
| `JWT_SECRET` | Chave secreta para JWT | `sua-chave-secreta` |
| `VITE_APP_ID` | ID da aplicação Manus | `seu-app-id` |
| `OAUTH_SERVER_URL` | URL do servidor OAuth | `https://api.manus.im` |
| `VITE_OAUTH_PORTAL_URL` | URL do portal OAuth | `https://auth.manus.im` |
| `OWNER_OPEN_ID` | OpenID do proprietário | `seu-owner-id` |
| `OWNER_NAME` | Nome do proprietário | `Seu Nome` |
| `VITE_APP_TITLE` | Título da aplicação | `Access Control System` |
| `VITE_APP_LOGO` | URL do logo | `https://domain.com/logo.png` |
| `BUILT_IN_FORGE_API_URL` | URL da API Forge | `https://api.manus.im` |
| `BUILT_IN_FORGE_API_KEY` | Chave da API Forge | `sua-api-key` |

## Segurança

- Todas as senhas são armazenadas com hash
- Autenticação via OAuth 2.0
- Comunicação HTTPS em produção
- CORS configurado para domínios autorizados
- Rate limiting em endpoints críticos
- Validação de entrada em todos os endpoints

## Troubleshooting

### Erro de conexão com banco de dados

Verifique se o MySQL está rodando e a `DATABASE_URL` está correta:

```bash
# Testar conexão
mysql -h localhost -u appuser -p -D access_control
```

### Erro de autenticação OAuth

Verifique se as variáveis `VITE_APP_ID` e `OAUTH_SERVER_URL` estão corretas.

### Dispositivos offline

Verifique a conectividade de rede e se o IP do dispositivo está correto. Use a função "Verificar Status" para diagnosticar.

## Contribuindo

1. Fork o projeto
2. Crie uma branch para sua feature (`git checkout -b feature/AmazingFeature`)
3. Commit suas mudanças (`git commit -m 'Add some AmazingFeature'`)
4. Push para a branch (`git push origin feature/AmazingFeature`)
5. Abra um Pull Request

## Licença

Este projeto está licenciado sob a MIT License - veja o arquivo LICENSE para detalhes.

## Suporte

Para suporte, abra uma issue no GitHub ou entre em contato através do email de suporte.

## Roadmap

- [ ] Integração com Intelbras API completa
- [ ] Visualização de stream de vídeo em tempo real
- [ ] Notificações em tempo real via WebSocket
- [ ] Geração de relatórios avançados
- [ ] Integração com sistemas de alarme
- [ ] Aplicativo mobile (iOS/Android)
- [ ] Integração com sistemas de controle de acesso legados
- [ ] Machine learning para detecção de anomalias

## Changelog

### v1.0.0 (2025-10-30)
- Lançamento inicial
- Autenticação multi-plataforma
- Integração com ControlID e Hikvision
- Dashboard com registros de acesso
- Gerenciamento de usuários e dispositivos
