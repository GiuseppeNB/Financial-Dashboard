let monthlyChart = null;
let expenseChart = null;
let comparisonChart = null;


/// Função para criar o gráfico mensal de ganhos e gastos, destruindo o gráfico anterior se existir.
function createMonthlyChart(data) {

    const canvas =
        document.getElementById("monthlyChart");

    if (monthlyChart) {

        monthlyChart.destroy();

    }


    monthlyChart = new Chart(canvas, {

        type: "bar",

        data: {

            labels: data.labels,

            datasets: [

                {

                    label: "Ganhos",

                    data: data.income,

                    backgroundColor:
                        "#22c55e",

                    borderRadius: 6

                },

                {

                    label: "Gastos",

                    data: data.expenses,

                    backgroundColor:
                        "#ef4444",

                    borderRadius: 6

                }

            ]

        },

        options: {

            responsive: true,

            maintainAspectRatio: false,

            plugins: {

                legend: {

                    labels: {

                        color: "#cbd5e1"

                    }

                }

            },

            scales: {

                x: {

                    ticks: {
                        color: "#8fa1b8"
                    },

                    grid: {
                        color:
                            "rgba(255,255,255,.04)"
                    }

                },

                y: {

                    ticks: {
                        color: "#8fa1b8"
                    },

                    grid: {
                        color:
                            "rgba(255,255,255,.04)"
                    }

                }

            }

        }

    });

}


/// Função para criar o gráfico de despesas por categoria, destruindo o gráfico anterior se existir.
function createExpenseChart(data) {

    const canvas =
        document.getElementById("expenseChart");

    if (expenseChart) {

        expenseChart.destroy();

    }


    expenseChart = new Chart(canvas, {

        type: "doughnut",

        data: {

            labels: data.labels,

            datasets: [

                {

                    data: data.values,

                    backgroundColor: [

                        "#3b82f6",
                        "#22c55e",
                        "#f59e0b",
                        "#ef4444",
                        "#8b5cf6",
                        "#06b6d4",
                        "#ec4899",
                        "#84cc16",
                        "#f97316"

                    ],

                    borderWidth: 0

                }

            ]

        },

        options: {

            responsive: true,

            maintainAspectRatio: false,

            plugins: {

                legend: {

                    position: "bottom",

                    labels: {

                        color: "#cbd5e1",

                        padding: 15

                    }

                }

            }

        }

    });

}


/// Função para criar o gráfico de comparação de ganhos e gastos ao longo do tempo, destruindo o gráfico anterior se existir.
function createComparisonChart(data) {

    const canvas =
        document.getElementById(
            "comparisonChart"
        );

    if (comparisonChart) {

        comparisonChart.destroy();

    }


    comparisonChart = new Chart(canvas, {

        type: "line",

        data: {

            labels: data.labels,

            datasets: [

                {

                    label: "Ganhos",

                    data: data.income,

                    borderColor:
                        "#22c55e",

                    backgroundColor:
                        "rgba(34,197,94,.1)",

                    fill: true,

                    tension: .35

                },

                {

                    label: "Gastos",

                    data: data.expenses,

                    borderColor:
                        "#ef4444",

                    backgroundColor:
                        "rgba(239,68,68,.1)",

                    fill: true,

                    tension: .35

                }

            ]

        },

        options: {

            responsive: true,

            maintainAspectRatio: false,

            plugins: {

                legend: {

                    labels: {

                        color: "#cbd5e1"

                    }

                }

            },

            scales: {

                x: {

                    ticks: {
                        color: "#8fa1b8"
                    },

                    grid: {
                        color:
                            "rgba(255,255,255,.04)"
                    }

                },

                y: {

                    ticks: {
                        color: "#8fa1b8"
                    },

                    grid: {
                        color:
                            "rgba(255,255,255,.04)"
                    }

                }

            }

        }

    });

}