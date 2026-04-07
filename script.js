"use strict";

const API_BASE = "";
const CURRENT_USER_KEY = "aprendendoCurrentUser";

const menuSections = {
    inicio: {
        title: "Início",
        icon: "fas fa-home",
        description: "Bem-vindo ao seu painel. Use o menu para navegar entre as seções e explorar as informações.",
    },
    sobre: {
        title: "Sobre",
        icon: "fas fa-info-circle",
        description: "Este projeto demonstra login protegido e um painel administrativo simples, usando um backend para persistência.",
    },
    servicos: {
        title: "Serviços",
        icon: "fas fa-cogs",
        description: "Oferecemos uma interface moderna e intuitiva com recursos como controle de acesso e gerenciamento de usuários.",
    },
    projetos: {
        title: "Projetos",
        icon: "fas fa-project-diagram",
        description: "Veja exemplos de ideias que podem ser criadas com HTML, CSS e JavaScript, todas fáceis de ampliar e manter.",
    },
    contato: {
        title: "Contato",
        icon: "fas fa-envelope",
        description: "Entre em contato pelo Instagram ou WhatsApp para receber suporte e continuar desenvolvendo seu projeto.",
        extra: [
            { icon: "fab fa-instagram", label: "Instagram", value: "@guh._mello", href: "https://instagram.com/guh._mello" },
            { icon: "fab fa-whatsapp", label: "WhatsApp", value: "+55 44 99891-0963", href: "https://wa.me/5544998910963" }
        ]
    }
};

const state = {
    users: [],
    currentUser: null
};

const elements = {
    loginPanel: document.getElementById("loginPanel"),
    mainPanel: document.getElementById("mainPanel"),
    loginUser: document.getElementById("loginUser"),
    loginPassword: document.getElementById("loginPassword"),
    loginStatus: document.getElementById("loginStatus"),
    logoutBtn: document.getElementById("logoutBtn"),
    titulo: document.getElementById("titulo"),
    descricao: document.getElementById("descricao"),
    menu: document.getElementById("menu"),
    menuToggle: document.getElementById("menuToggle"),
    menuContent: document.getElementById("menuContent"),
    adminPanel: document.getElementById("adminPanel"),
    newUserLogin: document.getElementById("newUserLogin"),
    newUserPassword: document.getElementById("newUserPassword"),
    newUserMenuAccess: document.getElementById("newUserMenuAccess"),
    newUserManageUsers: document.getElementById("newUserManageUsers"),
    addUserButton: document.getElementById("addUserButton"),
    adminStatus: document.getElementById("adminStatus"),
    userList: document.getElementById("userList"),
    loginButton: document.getElementById("loginButton")
};

const api = {
    async request(path, options = {}) {
        const response = await fetch(`${API_BASE}${path}`, {
            headers: { "Content-Type": "application/json" },
            ...options
        });

        if (!response.ok) {
            const errorData = await response.json().catch(() => ({}));
            throw new Error(errorData.error || "Erro ao conectar com o servidor.");
        }

        return response.json();
    },

    getUsers() {
        return this.request("/api/users");
    },

    login(username, password) {
        return this.request("/api/login", {
            method: "POST",
            body: JSON.stringify({ username, password })
        });
    },

    createUser(user) {
        return this.request("/api/users", {
            method: "POST",
            body: JSON.stringify(user)
        });
    },

    updateUser(username, payload) {
        return this.request(`/api/users/${encodeURIComponent(username)}`, {
            method: "PUT",
            body: JSON.stringify(payload)
        });
    },

    deleteUser(username) {
        return this.request(`/api/users/${encodeURIComponent(username)}`, {
            method: "DELETE"
        });
    }
};

function showMessage(element, message, type = "neutral") {
    element.textContent = message;
    if (!message) {
        return;
    }

    switch (type) {
        case "success":
            element.style.color = "#2f7a31";
            break;
        case "error":
            element.style.color = "#d23c3c";
            break;
        default:
            element.style.color = "#3d5486";
            break;
    }
}

function saveCurrentUser(user) {
    if (!user) {
        localStorage.removeItem(CURRENT_USER_KEY);
        return;
    }
    localStorage.setItem(CURRENT_USER_KEY, JSON.stringify(user));
}

function loadCurrentUser() {
    try {
        const stored = localStorage.getItem(CURRENT_USER_KEY);
        return stored ? JSON.parse(stored) : null;
    } catch {
        return null;
    }
}

async function initializeApp() {
    state.currentUser = loadCurrentUser();
    await loadUsers();
    elements.loginUser.focus();
    updateUIForUser();
}

async function loadUsers() {
    try {
        state.users = await api.getUsers();
    } catch (error) {
        state.users = [];
        showMessage(elements.adminStatus, error.message, "error");
    }
    renderUserList();
}

function renderUserList() {
    elements.userList.innerHTML = state.users
        .map((user, index) => {
            const roleLabel = user.manageUsers ? "Administrador" : "Usuário";
            return `
                <div class="user-card">
                    <div>
                        <strong>${user.username}</strong>
                        <p>${roleLabel} • Acesso ao menu: ${user.canAccessMenu ? "Sim" : "Não"}</p>
                    </div>
                    <div class="user-actions">
                        <button class="edit-btn" data-index="${index}"><i class="fas fa-edit"></i> Editar</button>
                        <button class="delete-btn" data-index="${index}"><i class="fas fa-trash"></i> Remover</button>
                    </div>
                </div>
            `;
        })
        .join("");
}

function updateUIForUser() {
    const hasUser = Boolean(state.currentUser);

    elements.loginPanel.style.display = hasUser ? "none" : "block";
    elements.mainPanel.style.display = hasUser ? "block" : "none";
    elements.menuContent.style.display = "none";
    elements.menu.classList.remove("menu-open");
    elements.menuToggle.setAttribute("aria-expanded", false);
    elements.menu.setAttribute("aria-hidden", true);
    elements.menuToggle.innerHTML = "<i class='fas fa-bars'></i> Menu";

    if (!hasUser) {
        elements.loginUser.focus();
        showMessage(elements.loginStatus, "", "neutral");
        showMessage(elements.adminStatus, "", "neutral");
        return;
    }

    elements.titulo.innerHTML = `<i class='fas fa-user-circle'></i> Bem-vindo, ${state.currentUser.username}!`;
    elements.descricao.textContent = state.currentUser.canAccessMenu
        ? "Escolha uma das opções do menu para navegar no painel."
        : "Você não tem permissão para ver o menu. Use o painel de administração se tiver acesso.";
    elements.menuToggle.style.display = state.currentUser.canAccessMenu ? "inline-flex" : "none";
    elements.adminPanel.style.display = state.currentUser.manageUsers ? "block" : "none";
}

async function login() {
    const username = elements.loginUser.value.trim();
    const password = elements.loginPassword.value.trim();

    if (!username || !password) {
        showMessage(elements.loginStatus, "Informe usuário e senha para continuar.", "error");
        return;
    }

    try {
        const user = await api.login(username, password);
        state.currentUser = user;
        saveCurrentUser(user);
        elements.loginUser.value = "";
        elements.loginPassword.value = "";
        showMessage(elements.loginStatus, "", "neutral");
        await loadUsers();
        updateUIForUser();
    } catch (error) {
        showMessage(elements.loginStatus, error.message, "error");
    }
}

function logout() {
    state.currentUser = null;
    saveCurrentUser(null);
    elements.menu.classList.remove("menu-open");
    elements.menuToggle.setAttribute("aria-expanded", false);
    elements.menu.setAttribute("aria-hidden", true);
    elements.menuToggle.innerHTML = "<i class='fas fa-bars'></i> Menu";
    elements.loginUser.value = "";
    elements.loginPassword.value = "";
    showMessage(elements.loginStatus, "", "neutral");
    showMessage(elements.adminStatus, "", "neutral");
    updateUIForUser();
}

async function addUser() {
    const username = elements.newUserLogin.value.trim();
    const password = elements.newUserPassword.value.trim();
    const canAccessMenu = elements.newUserMenuAccess.checked;
    const manageUsers = elements.newUserManageUsers.checked;

    if (!username || !password) {
        showMessage(elements.adminStatus, "Informe usuário e senha para criar a conta.", "error");
        return;
    }

    try {
        await api.createUser({ username, password, canAccessMenu, manageUsers });
        elements.newUserLogin.value = "";
        elements.newUserPassword.value = "";
        elements.newUserMenuAccess.checked = true;
        elements.newUserManageUsers.checked = false;
        showMessage(elements.adminStatus, "Usuário criado com sucesso.", "success");
        await loadUsers();
    } catch (error) {
        showMessage(elements.adminStatus, error.message, "error");
    }
}

async function editUser(index) {
    const user = state.users[index];
    if (!user) {
        return;
    }

    const newPassword = prompt(`Altere a senha de ${user.username} (deixe em branco para manter):`, "");
    const canAccessMenu = confirm(`Permitir acesso ao menu para ${user.username}?\nAtual: ${user.canAccessMenu ? "Sim" : "Não"}`);
    const manageUsers = confirm(`Permitir gerenciar usuários para ${user.username}?\nAtual: ${user.manageUsers ? "Sim" : "Não"}`);

    try {
        await api.updateUser(user.username, {
            password: newPassword && newPassword.trim() ? newPassword.trim() : undefined,
            canAccessMenu,
            manageUsers
        });
        showMessage(elements.adminStatus, `Permissões de ${user.username} foram atualizadas.`, "success");
        await loadUsers();
        updateUIForUser();
    } catch (error) {
        showMessage(elements.adminStatus, error.message, "error");
    }
}

async function deleteUser(index) {
    const user = state.users[index];
    if (!user) {
        return;
    }

    const confirmed = confirm(`Tem certeza que deseja remover ${user.username}?`);
    if (!confirmed) {
        return;
    }

    try {
        await api.deleteUser(user.username);
        showMessage(elements.adminStatus, `Usuário ${user.username} removido.`, "error");
        await loadUsers();
    } catch (error) {
        showMessage(elements.adminStatus, error.message, "error");
    }
}

function toggleMenu() {
    const isOpen = elements.menu.classList.toggle("menu-open");
    elements.menuToggle.setAttribute("aria-expanded", isOpen);
    elements.menu.setAttribute("aria-hidden", !isOpen);
    elements.menuToggle.innerHTML = isOpen
        ? "<i class='fas fa-times'></i> Fechar menu"
        : "<i class='fas fa-bars'></i> Menu";
}

function showSection(sectionId) {
    const section = menuSections[sectionId];
    if (!section) {
        return;
    }

    const extraContent = section.extra
        ? `<div class="contact-group">
                ${section.extra
                    .map(item => `<a href="${item.href}" target="_blank"><i class="${item.icon}"></i> ${item.label}: ${item.value}</a>`)
                    .join("")}
           </div>`
        : "";

    elements.menuContent.innerHTML = `
        <div class="menu-panel">
            <h2><i class="${section.icon}"></i> ${section.title}</h2>
            <p>${section.description}</p>
            ${extraContent}
        </div>
    `;
    elements.menuContent.style.display = "block";
}

function handleMenuClick(event) {
    const item = event.target.closest(".menu-item");
    if (!item) {
        return;
    }

    const section = item.dataset.section;
    if (!section) {
        return;
    }

    elements.menu.classList.remove("menu-open");
    elements.menuToggle.setAttribute("aria-expanded", false);
    elements.menu.setAttribute("aria-hidden", true);
    elements.menuToggle.innerHTML = "<i class='fas fa-bars'></i> Menu";
    showSection(section);
}

function bindEvents() {
    elements.loginButton.addEventListener("click", login);

    [elements.loginUser, elements.loginPassword].forEach(input => {
        input.addEventListener("keydown", event => {
            if (event.key === "Enter") {
                login();
            }
        });
    });

    elements.logoutBtn.addEventListener("click", logout);
    elements.addUserButton.addEventListener("click", addUser);
    elements.menuToggle.addEventListener("click", toggleMenu);
    elements.menu.addEventListener("click", handleMenuClick);

    elements.userList.addEventListener("click", event => {
        const button = event.target.closest("button");
        if (!button) {
            return;
        }

        const index = Number(button.dataset.index);
        if (button.classList.contains("edit-btn")) {
            editUser(index);
            return;
        }

        if (button.classList.contains("delete-btn")) {
            deleteUser(index);
        }
    });
}

window.addEventListener("DOMContentLoaded", () => {
    initializeApp();
    bindEvents();
});
