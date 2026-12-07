# Frade Viagens — PWA (front-end)

Front-end do Frade Viagens baseado nas telas do Figma.

**Stack (a mesma do plano tecnológico):** React, TypeScript, Vite, Tailwind CSS, React Router e Axios, falando com a API FastAPI (PostgreSQL no back-end).

## Rodando

```bash
npm install
cp .env.example .env      
npm run dev               
npm run build && npm run preview
```

No celular (mesma rede Wi-Fi): abra `http://IP-DO-SEU-PC:5173`. Para testar a instalação do PWA no celular é preciso HTTPS (deploy na Vercel/Netlify serve).

## Telas

| Rota | Tela do Figma |
|---|---|
| `/` | 01 Início |
| `/login` | 02 Login |
| `/cadastro` | 03 Cadastro (passageiro) |
| `/cadastro/motorista` | 04 Cadastro (motorista + veículo) |
| `/perfil` | 05 Perfil do usuário / 06 Área do motorista (muda conforme o tipo da conta) |
| `/publicar` | 07 Publicar viagem (só motorista) |
| `/buscar` | 08 Viagens disponíveis (com filtros) |
| `/viagem/:id` | 09 Confirmar e solicitar vaga |
| `/solicitacoes` | 10 Aceitar / recusar (motorista) |
| `/inicio`, `/viagens` | Menu inferior: painel inicial; passageiro vê "Minhas solicitações", motorista vê as recebidas |

**Pagamento somente pessoalmente** aparece em: Início, Buscar, Confirmar carona, Publicar viagem, Minhas solicitações (quando aceita) e Solicitações recebidas.

## Contrato com a API (FastAPI)

O back-end que implementa este contrato está na pasta irmã `frade-viagens-backend/` (veja o README dela). Para rodar tudo junto: suba a API em `http://localhost:8000` e o front com `npm run dev`.

Tudo está isolado em `src/lib/api.ts` (chamadas) e `src/lib/types.ts` (formatos). Se o seu back-end usa outros caminhos ou nomes de campos, ajuste só esses dois arquivos.

| Método e caminho | Envia | Devolve |
|---|---|---|
| `POST /auth/register` | `{nome, cpf, email, telefone, senha, tipo, veiculo?}` | qualquer 2xx |
| `POST /auth/login` | `{email, senha}` | `{access_token}` (JWT, enviado depois como `Bearer`) |
| `GET /users/me` | — | `Usuario` |
| `GET /trips?origem=&destino=&data=AAAA-MM-DD` | — | `Viagem[]` |
| `GET /trips/{id}` | — | `Viagem` |
| `POST /trips` | `{origem, destino, data, horario, preco, vagas}` | `Viagem` |
| `POST /trips/{id}/requests` | `{vagas}` | `Solicitacao` |
| `GET /me/requests` | — | `Solicitacao[]` (do passageiro) |
| `GET /requests/received` | — | `Solicitacao[]` (do motorista) |
| `PATCH /requests/{id}` | `{status: "aceita" \| "recusada"}` | `Solicitacao` |

Erros: o front mostra o campo `detail` do FastAPI (texto ou lista do Pydantic).

**CORS:** no FastAPI, libere a origem do front:

```python
from fastapi.middleware.cors import CORSMiddleware
app.add_middleware(CORSMiddleware, allow_origins=["http://localhost:5173"],
                   allow_methods=["*"], allow_headers=["*"])
```

## Diferenças em relação ao Figma

- **Cadastro do motorista:** incluí os campos **Senha**, **Cor** e **Lugares para passageiros**, porque o cadastro e a tela "Meu veículo" precisam deles. Se vier do passo 1, os dados já chegam preenchidos.
- **Login:** sem o botão "Continuar com Google" (o novo design não tem).
- **Editar perfil** e **Esqueci minha senha** mostram um aviso de "ainda não disponível" (não há endpoint para isso).
- O CPF aparece sempre mascarado no perfil.

## PWA

`vite-plugin-pwa` gera o manifesto (nome, cores, ícones em `public/`) e o service worker. No Chrome/Android aparece "Instalar app"; no iPhone, Safari → Compartilhar → "Adicionar à Tela de Início". No computador a tela fica numa coluna de celular centralizada.

## Deploy

Vercel ou Netlify: comando `npm run build`, pasta `dist`. Já estão incluídos `vercel.json` e `public/_redirects` para as rotas do React Router funcionarem ao recarregar a página. Defina `VITE_API_URL` apontando para a API publicada (em HTTPS).
