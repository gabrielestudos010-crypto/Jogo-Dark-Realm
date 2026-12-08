# =========================================================================
# servidor.py
# API do jogo. Recebe as teclas que o jogador está apertando, atualiza
# a posição/vida dos dois personagens e devolve o novo estado — as
# mesmas regras que hoje vivem em arena.js (seções 5 e 6), só que aqui
# do lado do servidor.
#
# Como rodar:
#   pip install -r requirements.txt
#   python servidor.py
# A API sobe em http://localhost:5000
# =========================================================================

from flask import Flask, jsonify, request
from flask_cors import CORS

from banco import salvar_resultado_partida, obter_placar

app = Flask(__name__)

# CORS liberado: arena.html é aberto direto como arquivo (ou por um
# servidor estático) e precisa poder chamar esta API em outra origem.
CORS(app)


# =========================================================================
# CONFIGURAÇÃO
# Precisa ficar igual ao CONFIG de arena.js para o jogo se comportar
# do mesmo jeito visto no navegador.
# =========================================================================
LARGURA_ARENA = 800
ALTURA_ARENA = 750
TAMANHO_PERSONAGEM = 40
VELOCIDADE = 5
DANO_POR_CONTATO = 1


# =========================================================================
# ESTADO
# Guardado em memória (reinicia se o servidor reiniciar). Para um jogo
# maior, isso poderia virar uma sessão por partida em vez de uma
# variável global única.
# =========================================================================
def estado_inicial():
    return {
        "joaqui": {"x": 100, "y": 250, "vida": 100},
        "pedro": {"x": 650, "y": 150, "vida": 100},
    }


estado = estado_inicial()
jogo_encerrado = False


# =========================================================================
# REGRAS DO JOGO (equivalentes às da seção 5 de arena.js)
# =========================================================================
def limitar_na_arena(valor, limite_maximo):
    return max(0, min(valor, limite_maximo))


def mover_joaqui(teclas):
    jogador = estado["joaqui"]
    if teclas.get("ArrowRight") or teclas.get("d"):
        jogador["x"] += VELOCIDADE
    if teclas.get("ArrowLeft") or teclas.get("a"):
        jogador["x"] -= VELOCIDADE
    if teclas.get("ArrowDown") or teclas.get("s"):
        jogador["y"] += VELOCIDADE
    if teclas.get("ArrowUp") or teclas.get("w"):
        jogador["y"] -= VELOCIDADE

    jogador["x"] = limitar_na_arena(jogador["x"], LARGURA_ARENA - TAMANHO_PERSONAGEM)
    jogador["y"] = limitar_na_arena(jogador["y"], ALTURA_ARENA - TAMANHO_PERSONAGEM)


def mover_pedro(teclas):
    jogador = estado["pedro"]
    if teclas.get("ArrowRight") or teclas.get("6"):
        jogador["x"] += VELOCIDADE
    if teclas.get("ArrowLeft") or teclas.get("4"):
        jogador["x"] -= VELOCIDADE
    if teclas.get("ArrowDown") or teclas.get("5"):
        jogador["y"] += VELOCIDADE
    if teclas.get("ArrowUp") or teclas.get("8"):
        jogador["y"] -= VELOCIDADE

    jogador["x"] = limitar_na_arena(jogador["x"], LARGURA_ARENA - TAMANHO_PERSONAGEM)
    jogador["y"] = limitar_na_arena(jogador["y"], ALTURA_ARENA - TAMANHO_PERSONAGEM)


def verificar_colisao():
    """Colisão simples de retângulos (AABB); mesma regra do arena.js."""
    j, p, t = estado["joaqui"], estado["pedro"], TAMANHO_PERSONAGEM

    se_encostam = (
        j["x"] < p["x"] + t
        and j["x"] + t > p["x"]
        and j["y"] < p["y"] + t
        and j["y"] + t > p["y"]
    )

    if se_encostam:
        j["vida"] = max(0, j["vida"] - DANO_POR_CONTATO)
        p["vida"] = max(0, p["vida"] - DANO_POR_CONTATO)


def verificar_fim_de_jogo():
    """Se algum jogador zerou a vida, salva o resultado no MySQL."""
    global jogo_encerrado

    if jogo_encerrado:
        return

    if estado["joaqui"]["vida"] <= 0 or estado["pedro"]["vida"] <= 0:
        jogo_encerrado = True
        vencedor = "Pedro" if estado["joaqui"]["vida"] <= 0 else "Joaquim"

        salvar_resultado_partida(
            nome_jogador1="Joaquim",
            nome_jogador2="Pedro",
            vida_final1=estado["joaqui"]["vida"],
            vida_final2=estado["pedro"]["vida"],
            nome_vencedor=vencedor,
        )


# =========================================================================
# ROTAS DA API
# =========================================================================
@app.route("/entrada", methods=["POST"])
def receber_entrada():
    """
    Recebe { "teclas": {...} }, avança o jogo em um "frame" e devolve
    o novo estado. É essa rota que o front-end chama continuamente
    (ver sincronizarComServidor() em arena.js).
    """
    dados = request.get_json(force=True) or {}
    teclas = dados.get("teclas", {})

    if not jogo_encerrado:
        mover_joaqui(teclas)
        mover_pedro(teclas)
        verificar_colisao()
        verificar_fim_de_jogo()

    return jsonify(estado)


@app.route("/estado", methods=["GET"])
def ler_estado():
    """Devolve o estado atual sem alterar nada (útil para debug)."""
    return jsonify(estado)


@app.route("/placar", methods=["GET"])
def ler_placar():
    """Devolve o número de vitórias de cada jogador, vindo do MySQL."""
    return jsonify(obter_placar())


@app.route("/reiniciar", methods=["POST"])
def reiniciar():
    """Zera posições e vida para começar uma partida nova."""
    global estado, jogo_encerrado
    estado = estado_inicial()
    jogo_encerrado = False
    return jsonify(estado)


if __name__ == "__main__":
    app.run(host="0.0.0.0", port=5000, debug=True)
