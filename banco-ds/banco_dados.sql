-- =========================================================================
-- BANCO_DADOS.SQL
-- Script de criação do banco usado pelo backend (backend/servidor.py).
--
-- Como usar no XAMPP:
--   1. Inicie o módulo MySQL no XAMPP Control Panel.
--   2. Abra http://localhost/phpmyadmin no navegador.
--   3. Aba "Importar" -> selecione este arquivo -> "Executar".
--   (Ou, se preferir, cole o conteúdo inteiro na aba "SQL" do phpMyAdmin.)
-- =========================================================================

-- Cria o banco só se ele ainda não existir.
CREATE DATABASE IF NOT EXISTS arena_jogo
  CHARACTER SET utf8mb4
  COLLATE utf8mb4_general_ci;

USE arena_jogo;

-- -------------------------------------------------------------------------
-- Tabela: jogadores
-- Cada nome de jogador só existe uma vez (é criado automaticamente pelo
-- backend na primeira vez que aparece numa partida).
-- -------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS jogadores (
  id   INT AUTO_INCREMENT PRIMARY KEY,
  nome VARCHAR(50) NOT NULL UNIQUE
);

-- Joaquim e Pedro já entram cadastrados, já que são os personagens fixos
-- do jogo hoje.
INSERT IGNORE INTO jogadores (nome) VALUES ('Joaquim'), ('Pedro');

-- -------------------------------------------------------------------------
-- Tabela: partidas
-- Um registro por partida encerrada: quem jogou, quem venceu e com
-- quanta vida cada um terminou.
-- -------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS partidas (
  id                   INT AUTO_INCREMENT PRIMARY KEY,
  jogador1_id          INT NOT NULL,
  jogador2_id          INT NOT NULL,
  vencedor_id          INT NULL,
  vida_final_jogador1  INT NOT NULL,
  vida_final_jogador2  INT NOT NULL,
  criada_em            TIMESTAMP DEFAULT CURRENT_TIMESTAMP,

  FOREIGN KEY (jogador1_id) REFERENCES jogadores(id),
  FOREIGN KEY (jogador2_id) REFERENCES jogadores(id),
  FOREIGN KEY (vencedor_id) REFERENCES jogadores(id)
);

-- -------------------------------------------------------------------------
-- View: placar
-- Número de vitórias por jogador, já pronta para o endpoint /placar.
-- -------------------------------------------------------------------------
CREATE OR REPLACE VIEW placar AS
  SELECT
    j.id,
    j.nome,
    COUNT(p.id) AS vitorias
  FROM jogadores j
  LEFT JOIN partidas p ON p.vencedor_id = j.id
  GROUP BY j.id, j.nome
  ORDER BY vitorias DESC;
