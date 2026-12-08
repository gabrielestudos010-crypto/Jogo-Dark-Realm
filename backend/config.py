# =========================================================================
# config.py
# Dados de conexão com o MySQL.
#
# O XAMPP, por padrão, cria o MySQL rodando em "localhost", porta 3306,
# com o usuário "root" e SEM senha. Se você mudou isso no seu XAMPP
# (definiu uma senha para o root, por exemplo), ajuste só aqui embaixo.
# =========================================================================

CONFIG_BANCO = {
    "host": "localhost",
    "port": 3306,
    "user": "root",
    "password": "",           # senha padrão do XAMPP é vazia
    "database": "arena_jogo",  # precisa ser o mesmo nome do banco_dados.sql
}
