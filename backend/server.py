"""Secure, dependency-free API and static server for Minha Vida Financeira."""
from __future__ import annotations

import hashlib
import hmac
import json
import math
import os
import re
import secrets
import sqlite3
import time
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
from urllib.parse import urlparse

ROOT = Path(__file__).resolve().parent.parent
DB_PATH = Path(os.environ.get("FINANCE_DB", ROOT / "data" / "finance.db"))
HOST = os.environ.get("HOST", "127.0.0.1")
PORT = int(os.environ.get("PORT", "8000"))
COOKIE_SECURE = os.environ.get("COOKIE_SECURE", "0") == "1"
SESSION_SECONDS = 60 * 60 * 8
PBKDF2_ROUNDS = 600_000
MAX_BODY = 16_384
RATE_LIMIT: dict[str, list[float]] = {}


# Inicialização do banco de dados SQLite com suporte a chaves estrangeiras e modo WAL.
def connect():
    DB_PATH.parent.mkdir(parents=True, exist_ok=True)
    db = sqlite3.connect(DB_PATH, timeout=10)
    db.row_factory = sqlite3.Row
    db.execute("PRAGMA foreign_keys = ON")
    db.execute("PRAGMA journal_mode = WAL")
    return db


# Criação das tabelas necessárias para usuários, sessões e registros financeiros.
def initialize():
    with connect() as db:
        db.executescript("""
            CREATE TABLE IF NOT EXISTS users (
                id TEXT PRIMARY KEY, email TEXT NOT NULL UNIQUE,
                password_hash TEXT NOT NULL, salt TEXT NOT NULL,
                created_at INTEGER NOT NULL
            );
            CREATE TABLE IF NOT EXISTS sessions (
                token_hash TEXT PRIMARY KEY, user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
                csrf TEXT NOT NULL, expires_at INTEGER NOT NULL
            );
            CREATE TABLE IF NOT EXISTS records (
                id TEXT PRIMARY KEY, user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
                kind TEXT NOT NULL CHECK(kind IN ('transaction','investment')),
                payload TEXT NOT NULL, created_at INTEGER NOT NULL
            );
            CREATE INDEX IF NOT EXISTS records_user_kind ON records(user_id, kind);
        """)


# Implementação do manipulador HTTP para servir arquivos estáticos e lidar com rotas de API.
class Handler(SimpleHTTPRequestHandler):
    # Configuração do manipulador para servir arquivos do diretório raiz e adicionar cabeçalhos de segurança.
    def __init__(self, *args, **kwargs):
        super().__init__(*args, directory=str(ROOT), **kwargs)

    # Adição de cabeçalhos de segurança para proteger contra ataques comuns e melhorar a privacidade.
    def end_headers(self):
        self.send_header("X-Content-Type-Options", "nosniff")
        self.send_header("X-Frame-Options", "DENY")
        self.send_header("Referrer-Policy", "no-referrer")
        self.send_header("Permissions-Policy", "camera=(), microphone=(), geolocation=()")
        self.send_header("Content-Security-Policy", "default-src 'self'; script-src 'self' https://cdn.jsdelivr.net; style-src 'self' 'unsafe-inline'; img-src 'self' data:; connect-src 'self'; object-src 'none'; base-uri 'self'; frame-ancestors 'none'; form-action 'self'")
        self.send_header("Cache-Control", "no-store")
        super().end_headers()

    # Implementação do envio de respostas JSON com tratamento apropriado de cabeçalhos.
    def send_json(self, status, data, headers=()):
        body = json.dumps(data, ensure_ascii=False).encode()
        self.send_response(status)
        self.send_header("Content-Type", "application/json; charset=utf-8")
        self.send_header("Content-Length", str(len(body)))
        for name, value in headers:
            self.send_header(name, value)
        self.end_headers()
        self.wfile.write(body)

    # Implementação da leitura de dados JSON do corpo da requisição.
    def read_json(self):
        length = int(self.headers.get("Content-Length", "0"))
        if length <= 0 or length > MAX_BODY:
            raise ValueError("Tamanho da requisição inválido.")
        body = json.loads(self.rfile.read(length))
        if not isinstance(body, dict):
            raise ValueError("Formato inválido.")
        return body

    # Implementação da criação de cookies de sessão com atributos de segurança.
    def cookie(self, value, max_age):
        secure = "; Secure" if COOKIE_SECURE else ""
        return ("Set-Cookie", f"finance_session={value}; HttpOnly; SameSite=Strict; Path=/; Max-Age={max_age}{secure}")

    # Implementação da verificação de sessão do usuário com base no cookie de sessão.
    def session(self):
        found = re.search(r"(?:^|; )finance_session=([A-Za-z0-9_-]{40,})", self.headers.get("Cookie", ""))
        if not found:
            return None
        digest = hashlib.sha256(found.group(1).encode()).hexdigest()
        with connect() as db:
            row = db.execute("SELECT s.*, u.email FROM sessions s JOIN users u ON u.id=s.user_id WHERE token_hash=? AND expires_at>?", (digest, int(time.time()))).fetchone()
        return (row, found.group(1)) if row else None

    # Implementação de limitação de taxa para prevenir abuso de endpoints sensíveis.
    def limited(self, bucket, limit=8, period=900):
        now = time.time()
        attempts = [when for when in RATE_LIMIT.get(bucket, []) if now - when < period]
        if len(attempts) >= limit:
            RATE_LIMIT[bucket] = attempts
            return True
        attempts.append(now)
        RATE_LIMIT[bucket] = attempts
        return False

    # Implementação do tratamento de requisições GET, incluindo verificação de rotas permitidas e autenticação de sessão.
    def do_GET(self):
        route = urlparse(self.path).path
        allowed = {"/", "/index.html", "/style.css", "/Script/storage.js", "/Script/charts.js", "/Script/investment-ai.js", "/Script/auth.js", "/Script/app.js"}
        if route not in allowed and not route.startswith("/api/"):
            return self.send_json(404, {"error": "Rota não encontrada."})
        if route == "/api/session":
            current = self.session()
            if not current:
                return self.send_json(200, {"authenticated": False})
            row, _ = current
            return self.send_json(200, {"authenticated": True, "email": row["email"], "csrf": row["csrf"]})
        if route == "/api/records":
            current = self.session()
            if not current:
                return self.send_json(401, {"error": "Autenticação necessária."})
            row, _ = current
            kind = self.headers.get("X-Record-Kind")
            if kind not in ("transaction", "investment"):
                return self.send_json(400, {"error": "Tipo inválido."})
            with connect() as db:
                records = db.execute("SELECT payload FROM records WHERE user_id=? AND kind=? ORDER BY created_at", (row["user_id"], kind)).fetchall()
            return self.send_json(200, {"records": [json.loads(record[0]) for record in records]})
        if route.startswith("/api/"):
            return self.send_json(404, {"error": "Rota não encontrada."})
        return super().do_GET()

    # Implementação do tratamento de requisições POST, incluindo validação de dados e manipulação de sessões.
    def do_POST(self):
        route = urlparse(self.path).path
        try:
            data = self.read_json()
        except (ValueError, json.JSONDecodeError):
            return self.send_json(400, {"error": "Requisição inválida."})
        if route in ("/api/register", "/api/login"):
            ip = self.client_address[0]
            if self.limited(f"{ip}:{route}"):
                return self.send_json(429, {"error": "Muitas tentativas. Aguarde e tente novamente."})
            email = str(data.get("email", "")).strip().lower()
            password = data.get("password", "")
            if not isinstance(password, str) or len(password) < 12 or len(password) > 128 or not re.fullmatch(r"[^\s@]+@[^\s@]+\.[^\s@]+", email) or len(email) > 254:
                return self.send_json(400, {"error": "Informe um e-mail válido e senha com 12 a 128 caracteres."})
            with connect() as db:
                user = db.execute("SELECT * FROM users WHERE email=?", (email,)).fetchone()
                if route.endswith("register"):
                    if user:
                        return self.send_json(409, {"error": "Não foi possível criar a conta com esses dados."})
                    salt = secrets.token_bytes(16)
                    password_hash = hashlib.pbkdf2_hmac("sha256", password.encode(), salt, PBKDF2_ROUNDS)
                    user_id = secrets.token_urlsafe(24)
                    db.execute("INSERT INTO users VALUES (?, ?, ?, ?, ?)", (user_id, email, password_hash.hex(), salt.hex(), int(time.time())))
                    user_id = user_id
                else:
                    if not user or not hmac.compare_digest(hashlib.pbkdf2_hmac("sha256", password.encode(), bytes.fromhex(user["salt"]), PBKDF2_ROUNDS).hex(), user["password_hash"]):
                        return self.send_json(401, {"error": "E-mail ou senha inválidos."})
                    user_id = user["id"]
            token, csrf = secrets.token_urlsafe(36), secrets.token_urlsafe(32)
            with connect() as db:
                db.execute("INSERT INTO sessions VALUES (?, ?, ?, ?)", (hashlib.sha256(token.encode()).hexdigest(), user_id, csrf, int(time.time()) + SESSION_SECONDS))
            return self.send_json(200, {"authenticated": True, "email": email, "csrf": csrf}, [self.cookie(token, SESSION_SECONDS)])
        if route == "/api/logout":
            current = self.session()
            if not current or not hmac.compare_digest(self.headers.get("X-CSRF-Token", ""), current[0]["csrf"]):
                return self.send_json(403, {"error": "Sessão inválida."})
            with connect() as db:
                db.execute("DELETE FROM sessions WHERE token_hash=?", (hashlib.sha256(current[1].encode()).hexdigest(),))
            return self.send_json(200, {"ok": True}, [self.cookie("", 0)])
        if route == "/api/records":
            current = self.session()
            if not current or not hmac.compare_digest(self.headers.get("X-CSRF-Token", ""), current[0]["csrf"]):
                return self.send_json(403, {"error": "Sessão inválida."})
            kind, records = data.get("kind"), data.get("records")
            if kind not in ("transaction", "investment") or not isinstance(records, list) or len(records) > 5000:
                return self.send_json(400, {"error": "Dados inválidos."})
            clean = []
            for item in records:
                if not isinstance(item, dict) or not isinstance(item.get("id"), str) or len(item["id"]) > 80:
                    return self.send_json(400, {"error": "Registro inválido."})
                if kind == "transaction":
                    if item.get("type") not in ("income", "expense") or not isinstance(item.get("amount"), (int, float)) or not math.isfinite(item["amount"]) or not 0 < item["amount"] <= 1_000_000_000 or len(str(item.get("category", ""))) > 80 or len(str(item.get("description", ""))) > 200:
                        return self.send_json(400, {"error": "Lançamento inválido."})
                    shaped = {key: item.get(key) for key in ("id", "type", "category", "description", "amount", "date")}
                else:
                    if not isinstance(item.get("name"), str) or not item["name"].strip() or len(item["name"]) > 120 or not isinstance(item.get("invested"), (int, float)) or not math.isfinite(item["invested"]) or not 0 < item["invested"] <= 1_000_000_000 or not isinstance(item.get("profit", 0), (int, float)) or not math.isfinite(item.get("profit", 0)) or abs(item.get("profit", 0)) > 1_000_000_000:
                        return self.send_json(400, {"error": "Investimento inválido."})
                    shaped = {key: item.get(key) for key in ("id", "name", "invested", "profit", "date")}
                clean.append((item["id"], json.dumps(shaped, ensure_ascii=False, allow_nan=False)))
            user_id = current[0]["user_id"]
            with connect() as db:
                db.execute("DELETE FROM records WHERE user_id=? AND kind=?", (user_id, kind))
                db.executemany("INSERT INTO records(id,user_id,kind,payload,created_at) VALUES(?,?,?,?,?)", [(record_id, user_id, kind, payload, int(time.time())) for record_id, payload in clean])
            return self.send_json(200, {"ok": True})
        return self.send_json(404, {"error": "Rota não encontrada."})

    def log_message(self, fmt, *args):
        # Avoid logging request bodies or other potentially sensitive financial data.
        super().log_message(fmt, *args)


if __name__ == "__main__":
    initialize()
    print(f"Dashboard disponível em http://{HOST}:{PORT}")
    ThreadingHTTPServer((HOST, PORT), Handler).serve_forever()
