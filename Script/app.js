/* =========================
   ESTADO
========================= */

let transactions =
    getTransactions();

let investments =
    getInvestments();


let currentDate =
    new Date();


/* =========================
   ELEMENTOS
========================= */

const incomeForm =
    document.getElementById(
        "incomeForm"
    );

const expenseForm =
    document.getElementById(
        "expenseForm"
    );

const investmentForm =
    document.getElementById(
        "investmentForm"
    );


/* =========================
   FORMATAÇÃO
========================= */

function formatMoney(value) {

    return value.toLocaleString(
        "pt-BR",
        {
            style: "currency",
            currency: "BRL"
        }
    );

}


function getMonthKey(date) {

    const year =
        date.getFullYear();

    const month =
        String(
            date.getMonth() + 1
        ).padStart(2, "0");

    return `${year}-${month}`;

}


function getCurrentMonthKey() {

    return getMonthKey(
        currentDate
    );

}


/* =========================
   MÊS
========================= */

function updateMonthDisplay() {

    const element =
        document.getElementById(
            "currentMonth"
        );

    element.textContent =
        currentDate.toLocaleDateString(
            "pt-BR",
            {
                month: "long",
                year: "numeric"
            }
        );

}


/* =========================
   FILTRAR MÊS
========================= */

function getCurrentTransactions() {

    const month =
        getCurrentMonthKey();

    return transactions.filter(
        transaction =>
            transaction.date.startsWith(
                month
            )
    );

}


/* =========================
   RESUMO
========================= */

function updateSummary() {

    const current =
        getCurrentTransactions();


    const income =
        current

            .filter(
                item =>
                    item.type === "income"
            )

            .reduce(
                (sum, item) =>
                    sum + item.amount,
                0
            );


    const expenses =
        current

            .filter(
                item =>
                    item.type === "expense"
            )

            .reduce(
                (sum, item) =>
                    sum + item.amount,
                0
            );


    const balance =
        income - expenses;


    document.getElementById(
        "totalIncome"
    ).textContent =
        formatMoney(income);


    document.getElementById(
        "totalExpenses"
    ).textContent =
        formatMoney(expenses);


    document.getElementById(
        "totalBalance"
    ).textContent =
        formatMoney(balance);

}


/* =========================
   LISTA DE TRANSAÇÕES
========================= */

function renderTransactions() {

    const current =
        getCurrentTransactions();


    const incomeList =
        document.getElementById(
            "incomeList"
        );

    const expenseList =
        document.getElementById(
            "expenseList"
        );


    incomeList.innerHTML = "";

    expenseList.innerHTML = "";


    current
        .filter(
            item =>
                item.type === "income"
        )
        .forEach(
            item => {

                incomeList.innerHTML +=
                    createTransactionHTML(
                        item
                    );

            }
        );


    current
        .filter(
            item =>
                item.type === "expense"
        )
        .forEach(
            item => {

                expenseList.innerHTML +=
                    createTransactionHTML(
                        item
                    );

            }
        );

}


function createTransactionHTML(
    transaction
) {

    const isIncome =
        transaction.type === "income";


    return `

        <div class="transaction-item">

            <div class="transaction-info">

                <strong>
                    ${escapeHTML(
                        transaction.description ||
                        transaction.category
                    )}
                </strong>

                <span>
                    ${escapeHTML(
                        transaction.category
                    )}
                </span>

            </div>

            <div>

                <span
                    class="transaction-value
                    ${
                        isIncome
                            ? "income-value"
                            : "expense-value"
                    }"
                >

                    ${
                        isIncome
                            ? "+"
                            : "-"
                    }

                    ${formatMoney(
                        transaction.amount
                    )}

                </span>

                <button class="delete-button" data-delete-transaction="${escapeHTML(transaction.id)}" aria-label="Excluir lançamento">
                    ×
                </button>

            </div>

        </div>

    `;

}


/* =========================
   DELETAR TRANSAÇÃO
========================= */

function deleteTransaction(id) {

    transactions =
        transactions.filter(
            item =>
                item.id !== id
        );


    saveTransactions(transactions);


    updateAll();

}


/* =========================
   FORMULÁRIO GANHOS
========================= */

incomeForm.addEventListener(
    "submit",
    function (event) {

        event.preventDefault();


        const category =
            document.getElementById(
                "incomeCategory"
            ).value;


        const description =
            document.getElementById(
                "incomeDescription"
            ).value;


        const amount =
            Number(
                document.getElementById(
                    "incomeAmount"
                ).value
            );


        if (!amount || amount <= 0) {

            alert(
                "Digite um valor válido."
            );

            return;

        }


        transactions.push({

            id:
                crypto.randomUUID(),

            type:
                "income",

            category,

            description,

            amount,

            date:
                getDateForCurrentMonth()

        });


        saveTransactions(transactions);


        incomeForm.reset();


        updateAll();

    }
);


/* =========================
   FORMULÁRIO GASTOS
========================= */

expenseForm.addEventListener(
    "submit",
    function (event) {

        event.preventDefault();


        const category =
            document.getElementById(
                "expenseCategory"
            ).value;


        const description =
            document.getElementById(
                "expenseDescription"
            ).value;


        const amount =
            Number(
                document.getElementById(
                    "expenseAmount"
                ).value
            );


        if (!amount || amount <= 0) {

            alert(
                "Digite um valor válido."
            );

            return;

        }


        transactions.push({

            id:
                crypto.randomUUID(),

            type:
                "expense",

            category,

            description,

            amount,

            date:
                getDateForCurrentMonth()

        });


        saveTransactions(transactions);


        expenseForm.reset();


        updateAll();

    }
);


/* =========================
   INVESTIMENTOS
========================= */

investmentForm.addEventListener(
    "submit",
    function (event) {

        event.preventDefault();


        const name =
            document.getElementById(
                "investmentName"
            ).value;


        const invested =
            Number(
                document.getElementById(
                    "investmentAmount"
                ).value
            );


        const profit =
            Number(
                document.getElementById(
                    "investmentProfit"
                ).value || 0
            );


        if (
            !name ||
            !invested ||
            invested <= 0
        ) {

            alert(
                "Preencha o investimento e o valor."
            );

            return;

        }


        investments.push({

            id:
                crypto.randomUUID(),

            name,

            invested,

            profit,

            date:
                new Date().toISOString()

        });


        saveInvestments(investments);


        investmentForm.reset();


        updateInvestments();

    }
);


/* =========================
   INVESTIMENTOS
========================= */

function updateInvestments() {

    const totalInvested =
        investments.reduce(
            (sum, item) =>
                sum + item.invested,
            0
        );


    const totalProfit =
        investments.reduce(
            (sum, item) =>
                sum + item.profit,
            0
        );


    const patrimony =
        totalInvested +
        totalProfit;


    document.getElementById(
        "totalInvested"
    ).textContent =
        formatMoney(
            totalInvested
        );


    document.getElementById(
        "totalInvestmentProfit"
    ).textContent =
        formatMoney(
            totalProfit
        );


    document.getElementById(
        "totalPatrimony"
    ).textContent =
        formatMoney(
            patrimony
        );


    const list =
        document.getElementById(
            "investmentList"
        );


    list.innerHTML = "";


    investments.forEach(
        investment => {

            list.innerHTML += `

                <div
                    class="investment-item"
                >

                    <div>

                        <strong>
                            ${escapeHTML(
                                investment.name
                            )}
                        </strong>

                        <span>
                            Investido:
                            ${formatMoney(
                                investment.invested
                            )}
                        </span>

                    </div>

                    <div>

                        <span
                            class="investment-profit"
                        >
                            +${formatMoney(
                                investment.profit
                            )}
                        </span>

                        <button class="delete-button" data-delete-investment="${escapeHTML(investment.id)}" aria-label="Excluir investimento">
                            ×
                        </button>

                    </div>

                </div>

            `;

        }
    );

}


function deleteInvestment(id) {

    investments =
        investments.filter(
            item =>
                item.id !== id
        );


    saveInvestments(investments);


    updateInvestments();

}


/* =========================
   GRÁFICOS
========================= */

function updateCharts() {

    const months = {};

    transactions.forEach(
        transaction => {

            const month =
                transaction.date.substring(
                    0,
                    7
                );


            if (!months[month]) {

                months[month] = {

                    income: 0,

                    expenses: 0

                };

            }


            if (
                transaction.type ===
                "income"
            ) {

                months[month].income +=
                    transaction.amount;

            } else {

                months[month].expenses +=
                    transaction.amount;

            }

        }
    );


    const sortedMonths =
        Object.keys(months)
            .sort()
            .slice(-12);


    const labels =
        sortedMonths.map(
            month =>
                formatMonth(month)
        );


    const income =
        sortedMonths.map(
            month =>
                months[month].income
        );


    const expenses =
        sortedMonths.map(
            month =>
                months[month].expenses
        );


    createMonthlyChart({

        labels,

        income,

        expenses

    });


    createComparisonChart({

        labels,

        income,

        expenses

    });


    updateExpenseChart();

}


function updateExpenseChart() {

    const current =
        getCurrentTransactions();


    const categories = {};


    current
        .filter(
            item =>
                item.type === "expense"
        )
        .forEach(
            item => {

                if (
                    !categories[
                        item.category
                    ]
                ) {

                    categories[
                        item.category
                    ] = 0;

                }


                categories[
                    item.category
                ] += item.amount;

            }
        );


    createExpenseChart({

        labels:
            Object.keys(categories),

        values:
            Object.values(categories)

    });

}


/* =========================
   NAVEGAÇÃO DE MESES
========================= */

document
    .getElementById(
        "previousMonth"
    )
    .addEventListener(
        "click",
        function () {

            currentDate.setMonth(
                currentDate.getMonth() - 1
            );

            updateAll();

        }
    );


document
    .getElementById(
        "nextMonth"
    )
    .addEventListener(
        "click",
        function () {

            currentDate.setMonth(
                currentDate.getMonth() + 1
            );

            updateAll();

        }
    );


/* =========================
   DATA
========================= */

function getDateForCurrentMonth() {

    const year =
        currentDate.getFullYear();


    const month =
        String(
            currentDate.getMonth() + 1
        ).padStart(2, "0");


    return `${year}-${month}-15T12:00:00`;

}


function formatMonth(value) {

    const [year, month] =
        value.split("-");


    const date =
        new Date(
            Number(year),
            Number(month) - 1,
            1
        );


    return date.toLocaleDateString(
        "pt-BR",
        {
            month: "short",
            year: "numeric"
        }
    );

}


/* =========================
   SEGURANÇA
========================= */

function escapeHTML(value) {

    return String(value)

        .replace(
            /&/g,
            "&amp;"
        )

        .replace(
            /</g,
            "&lt;"
        )

        .replace(
            />/g,
            "&gt;"
        )

        .replace(
            /"/g,
            "&quot;"
        )

        .replace(
            /'/g,
            "&#039;"
        );

}


/* =========================
   ATUALIZAR TUDO
========================= */

function updateAll() {

    updateMonthDisplay();

    updateSummary();

    renderTransactions();

    updateInvestments();

    updateCharts();

}


/* =========================
   INICIALIZAÇÃO
========================= */

document.addEventListener("click", event => {
    const transactionButton = event.target.closest("[data-delete-transaction]");
    const investmentButton = event.target.closest("[data-delete-investment]");
    if (transactionButton) deleteTransaction(transactionButton.dataset.deleteTransaction);
    if (investmentButton) deleteInvestment(investmentButton.dataset.deleteInvestment);
});

updateAll();
