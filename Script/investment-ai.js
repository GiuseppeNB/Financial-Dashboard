/// Função para analisar o investimento localmente com base no valor, risco e horizonte fornecidos.
function analyzeInvestmentLocally(
    amount,
    risk,
    horizon
) {

    amount = Number(amount);


    let title = "";
    let text = "";


    if (risk === "conservador") {

        title =
            "Perfil conservador";

        text = `
Para um perfil conservador, normalmente
faz sentido estudar investimentos que priorizem
preservação do patrimônio e menor volatilidade.

Algumas classes que podem ser estudadas:

• Renda fixa
• Títulos públicos
• CDBs
• Produtos com liquidez adequada ao seu objetivo

Como você pretende investir
R$ ${amount.toLocaleString("pt-BR", {
            minimumFractionDigits: 2
        })},
o ideal é analisar também sua reserva de emergência
antes de assumir riscos maiores.

Horizonte informado:
${horizon}.
        `;

    }


    else if (risk === "moderado") {

        title =
            "Perfil moderado";

        text = `
Para um perfil moderado, pode fazer sentido estudar
uma combinação de classes de ativos.

Possíveis classes para estudar:

• Renda fixa
• Títulos públicos
• Fundos
• ETFs
• Renda variável em proporção compatível com seu perfil

A diversificação pode ajudar a reduzir a dependência
de um único tipo de investimento.

Valor informado:
R$ ${amount.toLocaleString("pt-BR", {
            minimumFractionDigits: 2
        })}

Horizonte:
${horizon}.
        `;

    }


    else {

        title =
            "Perfil arrojado";

        text = `
Para um perfil arrojado, o investidor normalmente
aceita maior volatilidade buscando potencial de
crescimento no longo prazo.

Classes que podem ser estudadas:

• Ações
• ETFs
• Fundos
• Renda fixa para diversificação
• Ativos internacionais

É importante entender que maior potencial de retorno
também significa possibilidade de perdas maiores.

Valor informado:
R$ ${amount.toLocaleString("pt-BR", {
            minimumFractionDigits: 2
        })}

Horizonte:
${horizon}.
        `;

    }


    return {
        title,
        text
    };

}


document
    .getElementById("analyzeInvestment")
    .addEventListener(
        "click",
        function () {

            const amount =
                document.getElementById(
                    "aiAmount"
                ).value;

            const risk =
                document.getElementById(
                    "aiRisk"
                ).value;

            const horizon =
                document.getElementById(
                    "aiHorizon"
                ).value;


            if (!amount || Number(amount) <= 0) {

                alert(
                    "Informe quanto deseja investir."
                );

                return;

            }


            const result =
                analyzeInvestmentLocally(
                    amount,
                    risk,
                    horizon
                );


            document.getElementById(
                "aiResult"
            ).innerHTML = `

                <div class="ai-response">

                    <h4>
                        ✦ ${result.title}
                    </h4>

                    <p>
                        ${result.text}
                    </p>

                </div>

            `;

        }
    );