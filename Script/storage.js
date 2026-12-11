/* Persistência local preservada como no funcionamento original do projeto. */
const STORAGE_KEYS = {
    transactions: "financeiro_transactions",
    investments: "financeiro_investments"
};

// Função para ler dados do armazenamento local, retornando um array vazio em caso de erro ou dados inválidos.
function readStorage(key) {
    try {
        const data = localStorage.getItem(key);
        const parsed = data ? JSON.parse(data) : [];
        return Array.isArray(parsed) ? parsed : [];
    } catch (error) {
        console.error("Não foi possível ler os dados locais.", error);
        return [];
    }
}

function getTransactions() {
    return readStorage(STORAGE_KEYS.transactions);
}

function saveTransactions(transactions) {
    localStorage.setItem(STORAGE_KEYS.transactions, JSON.stringify(transactions));
}

function getInvestments() {
    return readStorage(STORAGE_KEYS.investments);
}

function saveInvestments(investments) {
    localStorage.setItem(STORAGE_KEYS.investments, JSON.stringify(investments));
}
