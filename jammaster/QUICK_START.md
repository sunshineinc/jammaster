# 🔥 Firebase Firestore Schema - JamMaster

## Collections e Documentos

### 📁 Collection: `users`
Armazena informações dos usuários registrados.

**Document ID:** Auto-gerado

```javascript
{
  userId: string,              // ID do documento
  email: string,               // Email único
  username: string,            // Username único
  password: string,            // Hash bcrypt
  isAdmin: boolean,            // Se é administrador
  createdAt: string,           // ISO timestamp
  teams: [string],             // Array de teamIds
  notifications: [string]      // Array de notificationIds
}
```

**Exemplo:**
```javascript
{
  userId: "abc123",
  email: "joao@example.com",
  username: "joao_dev",
  password: "$2a$10$...",
  isAdmin: false,
  createdAt: "2024-01-15T10:30:00.000Z",
  teams: ["team_xyz", "team_abc"],
  notifications: ["notif_1", "notif_2"]
}
```

---

### 📁 Collection: `teams`
Armazena informações das equipes.

**Document ID:** Auto-gerado

```javascript
{
  teamId: string,              // ID do documento
  name: string,                // Nome da equipe
  jamId: string | null,        // ID da jam (opcional)
  jamEndDate: string | null,   // ISO timestamp de fim da jam
  createdBy: string,           // userId do criador
  members: [                   // Array de membros
    {
      userId: string,
      role: "owner" | "member",
      joinedAt: string         // ISO timestamp
    }
  ],
  tasks: [string],             // Array de taskIds
  createdAt: string            // ISO timestamp
}
```

**Exemplo:**
```javascript
{
  teamId: "team_xyz",
  name: "Pixel Warriors",
  jamId: "ludumdare52",
  jamEndDate: "2024-01-20T23:59:59.000Z",
  createdBy: "abc123",
  members: [
    {
      userId: "abc123",
      role: "owner",
      joinedAt: "2024-01-15T10:30:00.000Z"
    },
    {
      userId: "def456",
      role: "member",
      joinedAt: "2024-01-15T11:00:00.000Z"
    }
  ],
  tasks: ["task_1", "task_2", "task_3"],
  createdAt: "2024-01-15T10:30:00.000Z"
}
```

---

### 📁 Collection: `tasks`
Armazena as tarefas das equipes.

**Document ID:** Auto-gerado

```javascript
{
  taskId: string,              // ID do documento
  teamId: string,              // ID da equipe
  title: string,               // Título da tarefa
  description: string,         // Descrição detalhada
  priority: "low" | "medium" | "high" | "critical",
  deadline: string | null,     // ISO timestamp (opcional)
  assignedTo: string | null,   // userId (opcional)
  category: string,            // "general" | "art" | "programming" | "audio" | "design"
  status: "todo" | "in_progress" | "done",
  createdBy: string,           // userId do criador
  createdAt: string,           // ISO timestamp
  updatedAt: string,           // ISO timestamp
  completedAt: string | null,  // ISO timestamp (quando concluída)
  dependencies: [string],      // Array de taskIds que bloqueiam esta
  priorityScore: number        // Score calculado automaticamente
}
```

**Exemplo:**
```javascript
{
  taskId: "task_1",
  teamId: "team_xyz",
  title: "Criar sprite do personagem principal",
  description: "Pixel art 32x32, 4 direções de movimento",
  priority: "high",
  deadline: "2024-01-18T18:00:00.000Z",
  assignedTo: "def456",
  category: "art",
  status: "in_progress",
  createdBy: "abc123",
  createdAt: "2024-01-15T12:00:00.000Z",
  updatedAt: "2024-01-16T09:30:00.000Z",
  completedAt: null,
  dependencies: [],
  priorityScore: 15  // Calculado: priority + urgency + jam proximity
}
```

---

### 📁 Collection: `notifications`
Armazena notificações dos usuários.

**Document ID:** Auto-gerado

#### Tipo: Team Invite
```javascript
{
  notificationId: string,
  userId: string,              // Quem recebe
  type: "team_invite",
  teamId: string,
  teamName: string,
  invitedBy: string,           // userId de quem convidou
  invitedByUsername: string,
  status: "pending" | "accepted" | "rejected",
  createdAt: string            // ISO timestamp
}
```

#### Tipo: Task Reminder
```javascript
{
  notificationId: string,
  userId: string,
  type: "task_reminder",
  taskId: string,
  taskTitle: string,
  teamId: string,
  teamName: string,
  deadline: string,
  hoursRemaining: number,
  status: "unread" | "read",
  createdAt: string
}
```

#### Tipo: Jam Ending
```javascript
{
  notificationId: string,
  userId: string,
  type: "jam_ending",
  teamId: string,
  teamName: string,
  jamEndDate: string,
  hoursRemaining: number,
  status: "unread" | "read",
  createdAt: string
}
```

**Exemplo:**
```javascript
{
  notificationId: "notif_1",
  userId: "def456",
  type: "team_invite",
  teamId: "team_xyz",
  teamName: "Pixel Warriors",
  invitedBy: "abc123",
  invitedByUsername: "joao_dev",
  status: "pending",
  createdAt: "2024-01-15T10:45:00.000Z"
}
```

---

## 🔍 Índices Recomendados

Para melhor performance, crie estes índices no Firestore:

### users
- `email` (ascending)
- `username` (ascending)

### tasks
- `teamId` (ascending) + `status` (ascending)
- `teamId` (ascending) + `priorityScore` (descending)

### notifications
- `userId` (ascending) + `createdAt` (descending)
- `userId` (ascending) + `status` (ascending)

## 🔐 Regras de Segurança (Produção)

```javascript
rules_version = '2';
service cloud.firestore {
  match /databases/{database}/documents {

    // Helper functions
    function isSignedIn() {
      return request.auth != null;
    }

    function isOwner(userId) {
      return request.auth.uid == userId;
    }

    function isAdmin() {
      return isSignedIn() &&
             get(/databases/$(database)/documents/users/$(request.auth.uid)).data.isAdmin == true;
    }

    function isTeamMember(teamId) {
      return isSignedIn() &&
             request.auth.uid in get(/databases/$(database)/documents/teams/$(teamId)).data.members[].userId;
    }

    // Users collection
    match /users/{userId} {
      allow read: if isSignedIn();
      allow create: if true;  // Anyone can register
      allow update: if isOwner(userId) || isAdmin();
      allow delete: if isAdmin();
    }

    // Teams collection
    match /teams/{teamId} {
      allow read: if isSignedIn();
      allow create: if isSignedIn();
      allow update: if isTeamMember(teamId);
      allow delete: if isAdmin() ||
                       resource.data.createdBy == request.auth.uid;
    }

    // Tasks collection
    match /tasks/{taskId} {
      allow read: if isSignedIn() &&
                     isTeamMember(resource.data.teamId);
      allow create: if isSignedIn() &&
                       isTeamMember(request.resource.data.teamId);
      allow update: if isSignedIn() &&
                       isTeamMember(resource.data.teamId);
      allow delete: if isAdmin() ||
                       isTeamMember(resource.data.teamId);
    }

    // Notifications collection
    match /notifications/{notificationId} {
      allow read: if isOwner(resource.data.userId);
      allow create: if isSignedIn();
      allow update: if isOwner(resource.data.userId);
      allow delete: if isOwner(resource.data.userId) || isAdmin();
    }
  }
}
```

## 📊 Queries Comuns

### Buscar usuário por email
```javascript
db.collection('users')
  .where('email', '==', 'joao@example.com')
  .get()
```

### Buscar tarefas de uma equipe ordenadas por prioridade
```javascript
db.collection('tasks')
  .where('teamId', '==', 'team_xyz')
  .orderBy('priorityScore', 'desc')
  .get()
```

### Buscar notificações pendentes de um usuário
```javascript
db.collection('notifications')
  .where('userId', '==', 'abc123')
  .where('status', '==', 'pending')
  .orderBy('createdAt', 'desc')
  .get()
```

### Buscar tarefas atrasadas
```javascript
db.collection('tasks')
  .where('status', '!=', 'done')
  .where('deadline', '<', new Date().toISOString())
  .get()
```

---

## 💡 Dicas

1. **Auto-incremento de IDs**: Use `doc().id` do Firebase para IDs únicos
2. **Timestamps**: Sempre use ISO strings para facilitar comparações
3. **Arrays**: Use `arrayUnion` e `arrayRemove` para operações atômicas
4. **Transações**: Para operações que afetam múltiplas collections
5. **Batches**: Para múltiplas escritas simultâneas (limite: 500 ops)

## 🔄 Migrations Futuras

Se precisar adicionar campos novos:

```javascript
// Exemplo: Adicionar campo 'avatar' em users
const batch = db.batch();
const usersSnapshot = await db.collection('users').get();

usersSnapshot.forEach(doc => {
  batch.update(doc.ref, { avatar: null });
});

await batch.commit();
```

---

**Estrutura otimizada para game jams! 🎮🔥**
