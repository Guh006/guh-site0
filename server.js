const express = require("express");
const cors = require("cors");
const fs = require("fs").promises;
const path = require("path");

const app = express();
const PORT = process.env.PORT || 3000;
const DB_FILE = path.join(__dirname, "users.json");

const defaultUsers = [
  { username: "admin", password: "admin123", canAccessMenu: true, manageUsers: true },
  { username: "guh", password: "1234", canAccessMenu: true, manageUsers: false }
];

app.use(cors());
app.use(express.json());
app.use(express.static(path.join(__dirname)));

async function loadUsers() {
  try {
    const raw = await fs.readFile(DB_FILE, "utf8");
    const users = JSON.parse(raw);
    if (!Array.isArray(users)) {
      throw new Error("Formato inválido de usuários");
    }
    return users;
  } catch (error) {
    await saveUsers(defaultUsers);
    return [...defaultUsers];
  }
}

async function saveUsers(users) {
  await fs.writeFile(DB_FILE, JSON.stringify(users, null, 2), "utf8");
}

function sanitizeUser(user) {
  return {
    username: user.username,
    canAccessMenu: user.canAccessMenu,
    manageUsers: user.manageUsers
  };
}

app.get("/api/users", async (req, res) => {
  const users = await loadUsers();
  res.json(users.map(sanitizeUser));
});

app.post("/api/login", async (req, res) => {
  const { username, password } = req.body;
  if (!username || !password) {
    return res.status(400).json({ error: "Usuário e senha são necessários." });
  }

  const users = await loadUsers();
  const user = users.find(u => u.username === username && u.password === password);
  if (!user) {
    return res.status(401).json({ error: "Usuário ou senha incorretos." });
  }

  return res.json(sanitizeUser(user));
});

app.post("/api/users", async (req, res) => {
  const { username, password, canAccessMenu, manageUsers } = req.body;

  if (!username || !password) {
    return res.status(400).json({ error: "Usuário e senha são obrigatórios." });
  }

  const users = await loadUsers();
  const exists = users.some(u => u.username.toLowerCase() === username.toLowerCase());
  if (exists) {
    return res.status(409).json({ error: "Este usuário já existe." });
  }

  const newUser = {
    username,
    password,
    canAccessMenu: Boolean(canAccessMenu),
    manageUsers: Boolean(manageUsers)
  };

  users.push(newUser);
  await saveUsers(users);
  res.status(201).json(sanitizeUser(newUser));
});

app.put("/api/users/:username", async (req, res) => {
  const { username } = req.params;
  const { password, canAccessMenu, manageUsers } = req.body;

  const users = await loadUsers();
  const user = users.find(u => u.username === username);
  if (!user) {
    return res.status(404).json({ error: "Usuário não encontrado." });
  }

  if (typeof password === "string" && password.trim().length > 0) {
    user.password = password.trim();
  }
  if (typeof canAccessMenu === "boolean") {
    user.canAccessMenu = canAccessMenu;
  }
  if (typeof manageUsers === "boolean") {
    user.manageUsers = manageUsers;
  }

  await saveUsers(users);
  return res.json(sanitizeUser(user));
});

app.delete("/api/users/:username", async (req, res) => {
  const { username } = req.params;

  const users = await loadUsers();
  const index = users.findIndex(u => u.username === username);
  if (index === -1) {
    return res.status(404).json({ error: "Usuário não encontrado." });
  }

  users.splice(index, 1);
  await saveUsers(users);
  return res.json({ success: true });
});

app.listen(PORT, () => {
  console.log(`Servidor iniciado em http://localhost:${PORT}`);
});
