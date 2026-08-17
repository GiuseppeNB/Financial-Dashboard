const STORAGE_KEYS = {

    transactions:
        "financeiro_transactions",

    investments:
        "financeiro_investments"

};


function getTransactions() {

    const data =
        localStorage.getItem(
            STORAGE_KEYS.transactions
        );

    return data
        ? JSON.parse(data)
        : [];
}


function saveTransactions(transactions) {

    localStorage.setItem(
        STORAGE_KEYS.transactions,
        JSON.stringify(transactions)
    );

}


function getInvestments() {

    const data =
        localStorage.getItem(
            STORAGE_KEYS.investments
        );

    return data
        ? JSON.parse(data)
        : [];
}


function saveInvestments(investments) {

    localStorage.setItem(
        STORAGE_KEYS.investments,
        JSON.stringify(investments)
    );

}