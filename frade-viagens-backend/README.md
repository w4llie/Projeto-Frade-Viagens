# Frade Viagens — API

Back-end do Frade Viagens (caronas intermunicipais em Itapajé e região).
**FastAPI + Pydantic v2 + SQLAlchemy 2 + Alembic + PostgreSQL**, servido com Uvicorn.
Implementa exatamente o contrato que o front (`../frade-viagens-pwa`) já espera, então não é preciso mexer nas chamadas do front.

## Rodando

```bash
python -m venv .venv && source .venv/bin/activate     # Windows: .venv\Scripts\activate
pip install -r requirements.txt
cp .env.example .env                                  # ajuste DATABASE_URL e SECRET_KEY

# crie o banco (uma vez):   createdb frade_viagens     (ou pelo pgAdmin)
alembic upgrade head                                  # cria as tabelas
uvicorn app.main:app --reload                         # http://localhost:8000  (docs: /docs)
```

Front: em `../frade-viagens-pwa`, `npm install && npm run dev` (http://localhost:5173). O `.env` do front já aponta para `http://localhost:8000`. Se o front rodar em outra origem (IP do PC no celular, domínio da Vercel...), inclua-a em `CORS_ORIGINS`.

Testes (usam SQLite em memória, não precisam do Postgres): `pip install -r requirements-dev.txt && pytest`

## Endpoints

| Método e caminho | Quem | O que faz |
|---|---|---|
| `POST /auth/register` | público | Cria conta (passageiro, ou motorista com `veiculo`) |
| `POST /auth/login` | público | `{email, senha}` → `{access_token}` (JWT, 7 dias) |
| `GET /users/me` | logado | Dados da conta e veículo |
| `GET /trips?origem=&destino=&data=` | logado | Viagens futuras; busca parcial, sem acento/maiúscula |
| `GET /trips/{id}` | logado | Detalhe da viagem |
| `POST /trips` | motorista | Publica viagem (vagas ≤ lugares do veículo; data no futuro) |
| `POST /trips/{id}/requests` | passageiro | Solicita vaga (status `pendente`) |
| `GET /me/requests` | passageiro | Solicitações que fez |
| `GET /requests/received` | motorista | Solicitações recebidas nas suas viagens |
| `PATCH /requests/{id}` | motorista | `{status: "aceita" \| "recusada"}` |
| `GET /health` | público | Verificação para o deploy |

Regras de negócio: aceitar uma solicitação desconta as vagas da viagem (com trava de linha no banco, então duas respostas simultâneas não estouram a lotação) e a viagem vira `lotada` ao zerar; uma pessoa só solicita uma vez por viagem; só o motorista dono da viagem responde; só solicitações `pendente` podem ser respondidas. Erros saem em `{"detail": "mensagem em português"}` (ou lista com `msg`), que é o que o front exibe.

## Ajustes no modelo de dados

Resumo (detalhes no topo de `app/models.py`):

- **CLIENTES + MOTORISTAS → `usuarios` + `motoristas`.** O app tem login único e o front muda a experiência pelo tipo da conta; com tabelas separadas, o login teria que procurar nas duas. `usuarios` guarda dados pessoais, senha (hash bcrypt) e `tipo`; `motoristas` guarda o veículo (modelo, cor, placa, lugares).
- **`corridas`:** + `vagas_total`; + `origem_busca`/`destino_busca` (texto normalizado para busca sem acento, sem depender de extensão do Postgres); data e hora ficam em um `data_horario_saida` com fuso (UTC no banco, convertido para America/Fortaleza na API).
- **`solicitacoes_corrida`:** + `vagas`; `id_cliente` virou `id_passageiro`; unicidade (corrida, passageiro).
- **Mantidos como opcionais** (o front ainda não usa): `idade`, `localidade`, `tipo_veiculo`, `localidade_atuacao`, horários de atuação, `tempo_estimado_minutos`, embarque/desembarque. `percurso_corrida` aceita `paradas` opcionais em `POST /trips`.
- Enums são `VARCHAR` + `CHECK` (mais simples de evoluir com o Alembic).

Novas mudanças no esquema: altere `app/models.py` e rode `alembic revision --autogenerate -m "descrição"` e depois `alembic upgrade head`.

## Deploy (Render / Railway / Fly...)

Defina `AMBIENTE=producao`, `SECRET_KEY`, `DATABASE_URL` (a que o provedor der), `CORS_ORIGINS` (URL HTTPS do front). Comando de start: `alembic upgrade head && uvicorn app.main:app --host 0.0.0.0 --port $PORT`.

## Limitações conhecidas

- Sem recuperação de senha, edição de perfil, cancelamento de viagem/solicitação, avaliações nem contato (telefone) entre motorista e passageiro após o aceite — o front também ainda não tem essas telas. As avaliações aparecem como "Novo".
- Sem limite de tentativas de login (considere `slowapi` ou um proxy com rate limit antes de abrir ao público).
- O token JWT fica no `localStorage` do front (como já estava); em contrapartida não há cookies/CSRF.
