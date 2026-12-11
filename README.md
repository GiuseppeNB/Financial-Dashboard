# Minha Vida Financeira

O dashboard funciona como antes: a interface grava lançamentos e investimentos no `localStorage` do navegador, sem exigir autenticação. O back-end Python está disponível separadamente como base opcional para uma futura integração; a interface atual não chama a API nem sincroniza os dados com o SQLite.

🔗 **Acesse o projeto online:** [Clique aqui para visualizar]([https://github.io](https://giuseppenb.github.io/Financial-Dashboard/))

## Executar localmente

Para executar a interface local com o servidor Python (requer Python 3.10 ou superior):

```powershell
python backend/server.py
```

Abra <http://127.0.0.1:8000>. O banco `data/finance.db` só é criado se a API for iniciada; os dados do dashboard permanecem no armazenamento do navegador.

## Implantação

O back-end opcional fica em `backend/server.py`, usa SQLite, hash de senha e sessões protegidas. A autenticação da interface está comentada em `index.html`; `Script/auth.js` não é carregado. A API não está conectada aos dados exibidos no dashboard.

## Controles incluídos e limites

- Sessões aleatórias armazenadas como hash no banco, cookie `HttpOnly`, `SameSite=Strict`, expiração de 8 horas e logout que invalida a sessão.
- Token CSRF para gravações; `SameSite=Strict` e API same-origin.
- Limite simples de tentativas de login/cadastro por IP, validação de payload e limites de tamanho.
- Consultas SQL parametrizadas, chaves estrangeiras, CSP, proteção contra framing e MIME sniffing.
- A API não registra corpos com dados financeiros e rejeita acesso HTTP a diretórios internos.

Como o dashboard usa `localStorage`, os dados existem apenas naquele navegador e perfil e não são sincronizados nem protegidos por uma conta. O limitador do back-end opcional reside em memória e é apropriado apenas para uma única instância. Para uso público, configure proxy com TLS, proteção contra abuso e gestão operacional. Segurança depende da configuração de hospedagem e não pode ser garantida só pelo código.
