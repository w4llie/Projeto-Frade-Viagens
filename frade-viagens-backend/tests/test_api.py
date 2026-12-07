from .conftest import cadastrar, cpf_valido_n, data_futura, nova_viagem


def test_cadastro_login_e_me(client):
    c = cadastrar(client, 1)
    assert c["user"]["tipo"] == "passageiro" and c["user"]["veiculo"] is None
    assert c["user"]["telefone"] == "(85) 99999-8888"
    me = client.get("/users/me", headers=c["headers"])
    assert me.status_code == 200 and me.json()["email"] == "pessoa1@exemplo.com"


def test_cadastro_motorista_traz_veiculo(client):
    m = cadastrar(client, 2, "motorista")
    assert m["user"]["veiculo"] == {"modelo": "Fiat Argo", "cor": "Prata", "placa": "ABC1D23", "lugares": 3}


def test_motorista_sem_veiculo_e_422(client):
    r = client.post("/auth/register", json={
        "nome": "Sem Carro", "cpf": cpf_valido_n(7), "email": "a@b.com", "telefone": "85999998888",
        "senha": "123456", "tipo": "motorista"})
    assert r.status_code == 422
    assert "veículo" in r.json()["detail"][0]["msg"]


def test_cpf_invalido_e_duplicidades(client):
    c = cadastrar(client, 3)
    base = {**c["payload"]}
    assert client.post("/auth/register", json={**base, "cpf": "111.111.111-11", "email": "x@x.com"}).status_code == 422
    r = client.post("/auth/register", json={**base, "cpf": cpf_valido_n(9)})
    assert r.status_code == 409 and "e-mail" in r.json()["detail"]
    r = client.post("/auth/register", json={**base, "email": "outro@x.com"})
    assert r.status_code == 409 and "CPF" in r.json()["detail"]


def test_login_errado_e_sem_token(client):
    c = cadastrar(client, 4)
    assert client.post("/auth/login", json={"email": c["payload"]["email"], "senha": "errada"}).status_code == 401
    assert client.post("/auth/login", json={"email": "nao@existe.com", "senha": "x"}).status_code == 401
    assert client.get("/users/me").status_code == 401
    assert client.get("/trips", headers={"Authorization": "Bearer lixo"}).status_code == 401


# ---------- viagens ----------
def test_so_motorista_publica(client):
    p = cadastrar(client, 5)
    r = client.post("/trips", headers=p["headers"], json={
        "origem": "A", "destino": "B", "data": data_futura(), "horario": "07:30", "preco": 10, "vagas": 1})
    assert r.status_code == 403


def test_publicar_validacoes(client):
    m = cadastrar(client, 6, "motorista")
    h = m["headers"]
    base = {"origem": "Itapajé", "destino": "Fortaleza", "data": data_futura(), "horario": "07:30", "preco": 25, "vagas": 2}
    assert client.post("/trips", headers=h, json={**base, "vagas": 4}).status_code == 422  # carro tem 3 lugares
    assert client.post("/trips", headers=h, json={**base, "data": "2020-01-01"}).status_code == 422  # passado
    assert client.post("/trips", headers=h, json={**base, "destino": "itapaje"}).status_code == 422  # origem == destino
    assert client.post("/trips", headers=h, json={**base, "preco": 0}).status_code == 422


def test_publicar_e_buscar_sem_acento(client):
    m = cadastrar(client, 7, "motorista")
    p = cadastrar(client, 8)
    v = nova_viagem(client, m)
    assert v["horario"] == "07:30" and v["data"] == data_futura() and v["preco"] == 25 and v["vagas"] == 2
    assert v["motorista"]["veiculo"] == "Fiat Argo • Prata"

    ids = lambda **q: [x["id"] for x in client.get("/trips", params=q, headers=p["headers"]).json()]  # noqa: E731
    assert ids() == [v["id"]]
    assert ids(origem="itapaje") == [v["id"]]
    assert ids(origem="ITAPAJÉ", destino="fortal") == [v["id"]]
    assert ids(destino="Sobral") == []
    assert ids(data=data_futura()) == [v["id"]]
    assert ids(data=data_futura(10)) == []
    assert ids(origem="%") == []  # curinga do LIKE é tratado como texto

    assert client.get(f"/trips/{v['id']}", headers=p["headers"]).json()["destino"] == "Fortaleza"
    assert client.get("/trips/999", headers=p["headers"]).status_code == 404


def test_fluxo_solicitar_aceitar_e_lotar(client):
    m = cadastrar(client, 10, "motorista")
    p1, p2, p3 = (cadastrar(client, n) for n in (11, 12, 13))
    v = nova_viagem(client, m, vagas=2)

    r = client.post(f"/trips/{v['id']}/requests", json={"vagas": 1}, headers=p1["headers"])
    assert r.status_code == 201 and r.json()["status"] == "pendente"
    sid1 = r.json()["id"]
    assert client.post(f"/trips/{v['id']}/requests", json={"vagas": 1}, headers=p1["headers"]).status_code == 409  # duplicada
    sid2 = client.post(f"/trips/{v['id']}/requests", json={"vagas": 1}, headers=p2["headers"]).json()["id"]
    sid3 = client.post(f"/trips/{v['id']}/requests", json={"vagas": 1}, headers=p3["headers"]).json()["id"]

    recebidas = client.get("/requests/received", headers=m["headers"]).json()
    assert [s["id"] for s in recebidas] == [sid1, sid2, sid3]
    assert [s["id"] for s in client.get("/me/requests", headers=p1["headers"]).json()] == [sid1]


    assert client.patch(f"/requests/{sid1}", json={"status": "aceita"}, headers=m["headers"]).json()["status"] == "aceita"
    assert client.get(f"/trips/{v['id']}", headers=p1["headers"]).json()["vagas"] == 1
    assert client.patch(f"/requests/{sid2}", json={"status": "aceita"}, headers=m["headers"]).status_code == 200
    assert client.get(f"/trips/{v['id']}", headers=p1["headers"]).json()["vagas"] == 0


    assert client.patch(f"/requests/{sid3}", json={"status": "aceita"}, headers=m["headers"]).status_code == 409
    assert client.patch(f"/requests/{sid3}", json={"status": "recusada"}, headers=m["headers"]).json()["status"] == "recusada"

    assert client.patch(f"/requests/{sid3}", json={"status": "aceita"}, headers=m["headers"]).status_code == 409

    p4 = cadastrar(client, 14)
    assert client.post(f"/trips/{v['id']}/requests", json={"vagas": 1}, headers=p4["headers"]).status_code == 409


def test_permissoes_das_solicitacoes(client):
    m1, m2 = cadastrar(client, 20, "motorista"), cadastrar(client, 21, "motorista")
    p = cadastrar(client, 22)
    v = nova_viagem(client, m1)

    assert client.post(f"/trips/{v['id']}/requests", json={}, headers=m2["headers"]).status_code == 403
    sid = client.post(f"/trips/{v['id']}/requests", json={}, headers=p["headers"]).json()["id"]

    assert client.patch(f"/requests/{sid}", json={"status": "aceita"}, headers=m2["headers"]).status_code == 404
    assert client.patch(f"/requests/{sid}", json={"status": "aceita"}, headers=p["headers"]).status_code == 403
    assert client.patch(f"/requests/{sid}", json={"status": "pendente"}, headers=m1["headers"]).status_code == 422

    assert client.get("/requests/received", headers=p["headers"]).status_code == 403
    assert client.get("/me/requests", headers=m1["headers"]).status_code == 403
    assert client.get("/requests/received", headers=m2["headers"]).json() == []


def test_nao_pede_mais_vagas_do_que_existem(client):
    m, p = cadastrar(client, 30, "motorista"), cadastrar(client, 31)
    v = nova_viagem(client, m, vagas=1)
    assert client.post(f"/trips/{v['id']}/requests", json={"vagas": 2}, headers=p["headers"]).status_code == 409
