# =========================================================================
# conexao.py
# Único lugar do projeto que sabe COMO abrir uma conexão com o MySQL.
# O resto do backend (banco.py) só chama obter_conexao() e usa o
# resultado; ninguém mais precisa saber os detalhes de host/porta/senha.
# =========================================================================

import mysql.connector
from mysql.connector import Error

from vscode.projetos.files.backend.config import CONFIG_BANCO


def obter_conexao():
    """
    Abre e retorna uma conexão com o banco MySQL configurado em config.py.

    Levanta um erro com uma mensagem em português, fácil de entender,
    caso a conexão falhe — o motivo mais comum é o módulo MySQL do
    XAMPP estar desligado.
    """
    try:
        return mysql.connector.connect(**CONFIG_BANCO)
    except Error as erro:
        raise RuntimeError(
            "Não foi possível conectar ao MySQL. Verifique se:\n"
            "  1. O módulo MySQL está com status 'Running' no XAMPP Control Panel;\n"
            "  2. O banco 'arena_jogo' foi criado (rode o banco_dados.sql no phpMyAdmin);\n"
            "  3. Os dados em backend/config.py (usuário/senha) estão corretos."
        ) from erro
