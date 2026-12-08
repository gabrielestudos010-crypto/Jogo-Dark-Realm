# =========================================================================
# banco.py
# Funções de acesso ao banco de dados. Quem chama essas funções (o
# servidor.py) não precisa saber nada de SQL — só chama, por exemplo,
# salvar_resultado_partida(...) e pronto.
# =========================================================================

from vscode.projetos.files.backend.conexao import obter_conexao


def _obter_ou_criar_jogador(cursor, nome):
    """
    Função interna (por isso o "_" na frente): devolve o id do jogador
    com esse nome, criando um registro novo se ele ainda não existir.
    Recebe um cursor já aberto para reaproveitar a mesma conexão/transação.
    """
    cursor.execute("SELECT id FROM jogadores WHERE nome = %s", (nome,))
    resultado = cursor.fetchone()
    if resultado:
        return resultado[0]

    cursor.execute("INSERT INTO jogadores (nome) VALUES (%s)", (nome,))
    return cursor.lastrowid


def salvar_resultado_partida(nome_jogador1, nome_jogador2, vida_final1, vida_final2, nome_vencedor):
    """
    Registra o resultado de uma partida encerrada.
    Chamada pelo servidor.py assim que a vida de algum jogador chega a 0.
    """
    conexao = obter_conexao()
    try:
        cursor = conexao.cursor()

        id_jogador1 = _obter_ou_criar_jogador(cursor, nome_jogador1)
        id_jogador2 = _obter_ou_criar_jogador(cursor, nome_jogador2)
        id_vencedor = _obter_ou_criar_jogador(cursor, nome_vencedor) if nome_vencedor else None

        cursor.execute(
            """
            INSERT INTO partidas
                (jogador1_id, jogador2_id, vencedor_id, vida_final_jogador1, vida_final_jogador2)
            VALUES (%s, %s, %s, %s, %s)
            """,
            (id_jogador1, id_jogador2, id_vencedor, vida_final1, vida_final2),
        )
        conexao.commit()
    finally:
        conexao.close()


def obter_placar():
    """Devolve o número de vitórias de cada jogador, do maior para o menor."""
    conexao = obter_conexao()
    try:
        cursor = conexao.cursor(dictionary=True)
        cursor.execute("SELECT nome, vitorias FROM placar")
        return cursor.fetchall()
    finally:
        conexao.close()
