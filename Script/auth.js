const authPanel = document.getElementById("authPanel");
const authForm = document.getElementById("authForm");
const authTitle = document.getElementById("authTitle");
const authError = document.getElementById("authError");
const authSubmit = authForm.querySelector("button[type=submit]");
let registrationMode = false;

/// Função para exibir o painel de autenticação e ocultar o conteúdo principal da aplicação.
function showAuth(message = "") {
    authPanel.hidden = false;
    document.querySelector("main").hidden = true;
    document.querySelector("footer").hidden = true;
    authError.textContent = message;
}

/// Função para entrar na aplicação após autenticação bem-sucedida, exibindo o conteúdo principal e o e-mail do usuário.
function enterApp(email) {
    authPanel.hidden = true;
    document.querySelector("main").hidden = false;
    document.querySelector("footer").hidden = false;
    document.getElementById("accountEmail").textContent = email;
    document.dispatchEvent(new Event("finance:ready"));
}

document.getElementById("showRegister").addEventListener("click", () => {
    registrationMode = !registrationMode;
    authTitle.textContent = registrationMode ? "Criar conta" : "Minha Vida Financeira";
    authSubmit.textContent = registrationMode ? "Criar conta" : "Entrar";
    document.getElementById("showRegister").textContent = registrationMode ? "Já tenho uma conta" : "Criar conta";
    document.getElementById("authPassword").setAttribute("autocomplete", registrationMode ? "new-password" : "current-password");
    authError.textContent = "";
});

authForm.addEventListener("submit", async event => {
    event.preventDefault();
    authSubmit.disabled = true;
    try {
        const result = await authenticate(registrationMode ? "register" : "login", document.getElementById("authEmail").value, document.getElementById("authPassword").value);
        enterApp(result.email);
    } catch (error) {
        authError.textContent = error.message;
    } finally {
        authSubmit.disabled = false;
    }
});

document.getElementById("logoutButton").addEventListener("click", async () => {
    try { await logout(); } finally { window.location.reload(); }
});

checkSession().then(session => {
    if (session.authenticated) enterApp(session.email);
    else showAuth();
}).catch(() => showAuth("Não foi possível conectar ao servidor."));
