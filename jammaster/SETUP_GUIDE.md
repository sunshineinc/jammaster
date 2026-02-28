# JamMaster 🎮👑

Sistema completo de gerenciamento de Game Jams com priorização automática de tarefas, sistema de equipes e notificações em tempo real.

![JamMaster Logo](frontend/public/logo.png)

## 🚀 Funcionalidades

### ✨ Sistema de Autenticação
- Login e registro de usuários
- Autenticação JWT segura
- Proteção de rotas

### 👥 Sistema de Equipes
- Criar e gerenciar equipes
- Convidar membros pelo username
- Notificações de convite no próprio site
- Aceitar/recusar convites de equipe
- Visualizar equipes que você participa

### 📋 Gerenciamento de Tarefas
- Criar tarefas com prioridades (baixa, média, alta, crítica)
- **Priorização automática baseada em:**
  - Prioridade manual definida
  - Proximidade do prazo
  - Fim da jam
  - Dependências entre tarefas
  - Status atual
- Atribuir tarefas a membros específicos
- Categorização (arte, programação, áudio, design, geral)
- Kanban board (A Fazer, Em Progresso, Concluído)
- Score de prioridade visível em cada tarefa

### ⏰ Timer de Game Jam
- Configurar duração da jam com presets:
  - 24 horas
  - 48 horas (2 dias)
  - 72 horas (3 dias)
  - 1 semana
  - Personalizado
- Timer em tempo real
- Notificações automáticas de fim de jam

### 🔔 Sistema de Notificações
- Notificações de convites de equipe
- Lembretes automáticos de tarefas (24h, 6h, 1h antes do prazo)
- Alertas de fim de jam (24h, 12h, 6h, 3h, 1h antes)
- Aba dedicada de notificações
- Badge com contagem de não lidas

### 🛡️ Painel de Admin
- Dashboard com estatísticas gerais
- Gerenciar todos os usuários
- Promover/rebaixar administradores
- Deletar usuários
- Visualizar todas as equipes e tarefas
- Estatísticas em tempo real

### 🎨 Interface Moderna
- Design dark com tema roxo e laranja
- Animações suaves
- Responsivo para mobile
- Logo personalizada integrada

## 🛠️ Tecnologias

### Backend
- Node.js + Express
- Firebase Admin SDK (Firestore)
- JWT para autenticação
- node-cron para lembretes automáticos
- bcryptjs para hash de senhas

### Frontend
- React 18
- React Router v6
- Axios para requisições HTTP
- Lucide React para ícones
- CSS moderno com variáveis

### Database
- Firebase Firestore (NoSQL)

### Deploy
- Render (Backend + Frontend)

## 📦 Instalação Local

### 1. Clone o repositório
```bash
git clone <seu-repo>
cd jammaster
```

### 2. Configure o Firebase

1. Crie um projeto no [Firebase Console](https://console.firebase.google.com/)
2. Ative o Firestore Database
3. Baixe as credenciais do Service Account (Admin SDK)
4. Configure as variáveis de ambiente

### 3. Backend

```bash
cd backend
npm install
```

Crie `.env` baseado em `.env.example`:
```env
PORT=3001
NODE_ENV=development

FIREBASE_PROJECT_ID=seu-project-id
FIREBASE_PRIVATE_KEY="sua-private-key"
FIREBASE_CLIENT_EMAIL=seu-client-email

JWT_SECRET=seu-secret-aleatorio-seguro
FRONTEND_URL=http://localhost:3000
```

Inicie o backend:
```bash
npm run dev
```

### 4. Frontend

```bash
cd frontend
npm install
```

Crie `.env` baseado em `.env.example`:
```env
VITE_API_URL=http://localhost:3001/api
VITE_FIREBASE_API_KEY=sua-api-key
VITE_FIREBASE_AUTH_DOMAIN=seu-app.firebaseapp.com
VITE_FIREBASE_PROJECT_ID=seu-project-id
VITE_FIREBASE_STORAGE_BUCKET=seu-app.appspot.com
VITE_FIREBASE_MESSAGING_SENDER_ID=seu-sender-id
VITE_FIREBASE_APP_ID=seu-app-id
```

Inicie o frontend:
```bash
npm run dev
```

Acesse: http://localhost:3000

## 🚀 Deploy no Render

### Preparação

1. Faça commit do código para um repositório Git (GitHub, GitLab, etc)
2. Crie uma conta no [Render](https://render.com)

### Deploy

1. No Render Dashboard, clique em "New +" → "Blueprint"
2. Conecte seu repositório
3. O Render detectará automaticamente o `render.yaml`
4. Configure as variáveis de ambiente:
   - Firebase credentials (backend)
   - Firebase config (frontend)
   - JWT_SECRET (será gerado automaticamente)
5. Clique em "Apply" para iniciar o deploy

### Variáveis de Ambiente (Render)

**Backend:**
- `FIREBASE_PROJECT_ID`
- `FIREBASE_PRIVATE_KEY`
- `FIREBASE_CLIENT_EMAIL`
- `JWT_SECRET` (auto-gerado)

**Frontend:**
- `VITE_FIREBASE_API_KEY`
- `VITE_FIREBASE_AUTH_DOMAIN`
- `VITE_FIREBASE_PROJECT_ID`
- `VITE_FIREBASE_STORAGE_BUCKET`
- `VITE_FIREBASE_MESSAGING_SENDER_ID`
- `VITE_FIREBASE_APP_ID`

## 📚 Estrutura do Projeto

```
jammaster/
├── backend/
│   ├── src/
│   │   ├── config/          # Configuração Firebase
│   │   ├── controllers/     # Lógica de negócio
│   │   ├── middleware/      # Auth middleware
│   │   ├── routes/          # Rotas da API
│   │   └── server.js        # Servidor principal
│   └── package.json
├── frontend/
│   ├── src/
│   │   ├── components/      # Componentes React
│   │   ├── contexts/        # Context API (Auth)
│   │   ├── pages/           # Páginas principais
│   │   ├── services/        # API client
│   │   ├── App.jsx
│   │   └── main.jsx
│   ├── public/
│   │   └── logo.png         # Logo do JamMaster
│   └── package.json
└── render.yaml              # Configuração de deploy
```

## 🎯 Como Usar

### 1. Criar Conta
- Acesse a página de registro
- Preencha email, username e senha
- Faça login

### 2. Criar Equipe
- Vá para "Equipes"
- Clique em "Nova Equipe"
- Configure nome e duração da jam
- Escolha preset ou horário personalizado

### 3. Convidar Membros
- Entre na equipe criada
- Clique em "Convidar"
- Digite o username do membro
- O membro receberá notificação

### 4. Criar Tarefas
- Na página da equipe
- Clique em "Nova Tarefa"
- Preencha título, descrição, prioridade, prazo
- Atribua a um membro (opcional)
- A tarefa será automaticamente priorizada!

### 5. Gerenciar Tarefas
- Arraste entre colunas do Kanban
- Veja o score de prioridade em cada tarefa
- Tarefas são reordenadas automaticamente por prioridade

### 6. Receber Notificações
- Verifique a aba "Notificações"
- Aceite/recuse convites de equipe
- Veja lembretes de tarefas
- Alertas de fim de jam

## 🔐 Segurança

- Senhas com hash bcrypt
- Autenticação JWT
- Proteção de rotas
- Validação de dados
- Firebase Admin SDK seguro

## 🤝 Contribuindo

Pull requests são bem-vindos! Para mudanças maiores, abra uma issue primeiro.

## 📝 Licença

ISC

## 👨‍💻 Autor

Desenvolvido com ❤️ para gamejammers

---

**Boa jam! 🎮🚀**
