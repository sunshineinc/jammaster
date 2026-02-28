# 🚀 Guia Completo de Setup - JamMaster

## Passo 1: Configurar Firebase

### 1.1 Criar Projeto Firebase
1. Acesse [Firebase Console](https://console.firebase.google.com/)
2. Clique em "Adicionar projeto"
3. Nomeie como "JamMaster" (ou o que preferir)
4. Desabilite Google Analytics (opcional)
5. Clique em "Criar projeto"

### 1.2 Ativar Firestore
1. No menu lateral, clique em "Firestore Database"
2. Clique em "Criar banco de dados"
3. Escolha "Iniciar no modo de produção"
4. Selecione uma localização (ex: southamerica-east1)
5. Clique em "Ativar"

### 1.3 Configurar Regras de Segurança do Firestore
Cole as seguintes regras:

```
rules_version = '2';
service cloud.firestore {
  match /databases/{database}/documents {
    match /{document=**} {
      allow read, write: if true;
    }
  }
}
```

**IMPORTANTE:** Estas regras são para desenvolvimento. Em produção, configure regras mais restritivas!

### 1.4 Obter Credenciais do Service Account (Backend)
1. Clique no ícone de engrenagem ⚙️ → "Configurações do projeto"
2. Vá para a aba "Contas de serviço"
3. Clique em "Gerar nova chave privada"
4. Baixe o arquivo JSON
5. Abra o arquivo e copie:
   - `project_id` → FIREBASE_PROJECT_ID
   - `private_key` → FIREBASE_PRIVATE_KEY
   - `client_email` → FIREBASE_CLIENT_EMAIL

### 1.5 Obter Configuração Web (Frontend)
1. Nas "Configurações do projeto"
2. Role até "Seus apps" e clique no ícone Web (</>)
3. Registre o app com o nome "JamMaster Web"
4. Copie os valores do firebaseConfig:
   - apiKey → VITE_FIREBASE_API_KEY
   - authDomain → VITE_FIREBASE_AUTH_DOMAIN
   - projectId → VITE_FIREBASE_PROJECT_ID
   - storageBucket → VITE_FIREBASE_STORAGE_BUCKET
   - messagingSenderId → VITE_FIREBASE_MESSAGING_SENDER_ID
   - appId → VITE_FIREBASE_APP_ID

## Passo 2: Configurar Backend

### 2.1 Criar arquivo .env no backend
```bash
cd backend
cp .env.example .env
```

### 2.2 Editar backend/.env
```env
PORT=3001
NODE_ENV=development

# Valores do Step 1.4
FIREBASE_PROJECT_ID=seu-project-id
FIREBASE_PRIVATE_KEY="-----BEGIN PRIVATE KEY-----\n...\n-----END PRIVATE KEY-----\n"
FIREBASE_CLIENT_EMAIL=firebase-adminsdk-xxxxx@seu-project.iam.gserviceaccount.com

# Gere um secret aleatório forte
JWT_SECRET=sua_chave_super_secreta_aqui_1234567890

FRONTEND_URL=http://localhost:3000
```

**DICA:** Para gerar JWT_SECRET:
```bash
node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"
```

### 2.3 Instalar dependências
```bash
npm install
```

### 2.4 Testar backend
```bash
npm run dev
```

Deve aparecer: "JamMaster server running on port 3001"

## Passo 3: Configurar Frontend

### 3.1 Adicionar a logo
1. Copie a imagem da logo para `frontend/public/logo.png`

### 3.2 Criar arquivo .env no frontend
```bash
cd frontend
cp .env.example .env
```

### 3.3 Editar frontend/.env
```env
VITE_API_URL=http://localhost:3001/api

# Valores do Step 1.5
VITE_FIREBASE_API_KEY=AIzaSy...
VITE_FIREBASE_AUTH_DOMAIN=seu-app.firebaseapp.com
VITE_FIREBASE_PROJECT_ID=seu-project-id
VITE_FIREBASE_STORAGE_BUCKET=seu-app.appspot.com
VITE_FIREBASE_MESSAGING_SENDER_ID=123456789
VITE_FIREBASE_APP_ID=1:123456789:web:abc123
```

### 3.4 Instalar dependências
```bash
npm install
```

### 3.5 Testar frontend
```bash
npm run dev
```

Acesse: http://localhost:3000

## Passo 4: Testar Sistema Completo

### 4.1 Criar primeira conta
1. Acesse http://localhost:3000
2. Clique em "Registre-se"
3. Crie uma conta com:
   - Username: admin
   - Email: admin@jammaster.com
   - Senha: senha123

### 4.2 Tornar usuário Admin
1. Acesse Firebase Console → Firestore
2. Encontre a collection "users"
3. Encontre o documento do usuário criado
4. Adicione/edite o campo: `isAdmin: true`
5. Recarregue a página no navegador
6. Agora você verá o menu "Admin"!

### 4.3 Testar funcionalidades
- ✅ Criar equipe
- ✅ Convidar membro (crie outra conta para testar)
- ✅ Criar tarefas
- ✅ Ver priorização automática
- ✅ Receber notificações
- ✅ Verificar timer da jam
- ✅ Acessar painel admin

## Passo 5: Deploy no Render

### 5.1 Preparar repositório Git
```bash
cd jammaster
git init
git add .
git commit -m "Initial commit - JamMaster"
```

### 5.2 Fazer push para GitHub/GitLab
```bash
# Crie um repositório no GitHub primeiro
git remote add origin https://github.com/seu-usuario/jammaster.git
git branch -M main
git push -u origin main
```

### 5.3 Deploy no Render
1. Acesse [Render.com](https://render.com)
2. Faça login/cadastro
3. Clique em "New +" → "Blueprint"
4. Conecte seu repositório GitHub/GitLab
5. Selecione o repositório "jammaster"
6. O Render detectará o `render.yaml`
7. Configure as variáveis de ambiente:

**Backend Environment:**
```
FIREBASE_PROJECT_ID=seu-project-id
FIREBASE_PRIVATE_KEY="sua-private-key-completa"
FIREBASE_CLIENT_EMAIL=seu-client-email
```

**Frontend Environment:**
```
VITE_FIREBASE_API_KEY=sua-api-key
VITE_FIREBASE_AUTH_DOMAIN=seu-app.firebaseapp.com
VITE_FIREBASE_PROJECT_ID=seu-project-id
VITE_FIREBASE_STORAGE_BUCKET=seu-app.appspot.com
VITE_FIREBASE_MESSAGING_SENDER_ID=seu-sender-id
VITE_FIREBASE_APP_ID=seu-app-id
```

8. Clique em "Apply"
9. Aguarde o build e deploy (5-10 minutos)
10. Seu app estará disponível em URLs do Render!

### 5.4 Configurar CORS
Após o deploy, atualize a variável `FRONTEND_URL` no backend para a URL real do frontend.

## 🎉 Pronto!

Seu JamMaster está configurado e rodando!

## ⚠️ Troubleshooting

### Erro: "Firebase connection failed"
- Verifique se as credenciais estão corretas
- Confirme que o Firestore está ativado
- Verifique se a private key está com as quebras de linha (`\n`)

### Erro: "CORS blocked"
- Verifique se FRONTEND_URL está configurado corretamente no backend
- No Render, as URLs são auto-configuradas

### Erro: "Invalid token"
- Limpe o localStorage do navegador
- Faça logout e login novamente
- Verifique se JWT_SECRET está configurado

### Tarefas não aparecem priorizadas
- As tarefas são priorizadas a cada update
- Crie tarefas com diferentes prioridades e prazos
- Aguarde alguns segundos e recarregue

## 📞 Suporte

Encontrou algum problema? Abra uma issue no GitHub!

---

**Boa jam! 🎮🚀**
