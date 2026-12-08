/* =========================================================================
   ARENA.JS
   Jogo simples de movimentação de 2 personagens dentro de uma arena.

   ESTRUTURA DO ARQUIVO (nessa ordem):
     1. Configuração (constantes fixas do jogo)
     2. Estado (dados que mudam durante o jogo)
     3. Referências ao DOM
     4. Entrada do jogador (teclado)
     5. Atualização (física / regras de movimento)
     6. Renderização (aplica o estado no HTML)
     7. Loop principal do jogo
     8. Integração com backend em Python (pronta para ser ligada)

   A ideia é que cada bloco possa ser lido e alterado de forma isolada,
   sem precisar entender o arquivo inteiro.
========================================================================= */


/* =========================================================================
   1. CONFIGURAÇÃO
   Valores fixos que definem as regras do jogo. Ficam num único objeto
   (CONFIG) para não espalhar "números mágicos" pelo código.
========================================================================= */
const CONFIG = {
  arena: {
    largura: 800,
    altura: 750,
  },
  personagem: {
    tamanho: 40,
    velocidade: 5,
  },
  combate: {
    // Dano por frame enquanto os dois personagens estão encostados.
    // É só um placeholder simples — a ideia é que o servidor Python
    // substitua isso por regras de combate de verdade (ataques,
    // cooldown, tipos de dano, etc.).
    danoPorContato: 1,
  },
};

/* Liga/desliga a integração com o servidor Python.
   - false (padrão atual): o jogo roda 100% no navegador, como já rodava.
   - true: o loop passa a enviar/receber estado do servidor
     (ver seção 8, mais abaixo). */
const MODO_ONLINE = true;


/* =========================================================================
   2. ESTADO
   Tudo que muda durante a partida vive aqui, num único objeto por
   jogador. Isso facilita expandir depois (ex: vida, pontos, status)
   e também facilita mandar/receber esse objeto de um servidor Python
   (basta serializar em JSON).
========================================================================= */
const estado = {
  joaqui: {
    x: 100,
    y: 250,
    vida: 100,
  },
  pedro: {
    x: 650,
    y: 150,
    vida: 100,
  },
};

/* Registra qual tecla está pressionada no momento.
   Ex: teclas['w'] === true enquanto a tecla W estiver pressionada. */
const teclas = {};

/* true assim que algum jogador perde toda a vida; usado para
   parar o movimento e mostrar a mensagem de fim de jogo. */
let jogoEncerrado = false;


/* =========================================================================
   3. REFERÊNCIAS AO DOM
   Pega os elementos uma única vez e reutiliza, em vez de buscar
   no HTML a cada frame (mais rápido e mais organizado).
========================================================================= */
const elementoJoaqui = document.getElementById('joaqui');
const elementoPedro = document.getElementById('pedro');
const elementoVidaJoaqui = document.getElementById('vida-joaqui');
const elementoVidaPedro = document.getElementById('vida-pedro');
const elementoMensagemFim = document.getElementById('mensagem-fim');


/* =========================================================================
   4. ENTRADA DO JOGADOR (TECLADO)
   Só marca quais teclas estão ativas; quem decide o que fazer com
   isso é a função atualizarMovimento(), na seção 5.
========================================================================= */
window.addEventListener('keydown', (evento) => {
  teclas[evento.key] = true;
});

window.addEventListener('keyup', (evento) => {
  teclas[evento.key] = false;
});


/* =========================================================================
   5. ATUALIZAÇÃO (FÍSICA / REGRAS DE MOVIMENTO)
========================================================================= */

/**
 * Garante que um personagem não saia dos limites da arena.
 * @param {number} valor - posição atual (x ou y)
 * @returns {number} posição corrigida dentro dos limites
 */
function limitarNaArena(valor, limiteMaximo) {
  return Math.max(0, Math.min(valor, limiteMaximo));
}

/**
 * Move o jogador 1 (Joaquim) de acordo com as teclas pressionadas:
 * setas OU W A S D.
 */
function moverJoaqui() {
  const { velocidade } = CONFIG.personagem;

  if (teclas['ArrowRight'] || teclas['d']) estado.joaqui.x += velocidade;
  if (teclas['ArrowLeft']  || teclas['a']) estado.joaqui.x -= velocidade;
  if (teclas['ArrowDown']  || teclas['s']) estado.joaqui.y += velocidade;
  if (teclas['ArrowUp']    || teclas['w']) estado.joaqui.y -= velocidade;

  estado.joaqui.x = limitarNaArena(estado.joaqui.x, CONFIG.arena.largura - CONFIG.personagem.tamanho);
  estado.joaqui.y = limitarNaArena(estado.joaqui.y, CONFIG.arena.altura - CONFIG.personagem.tamanho);
}

/**
 * Move o jogador 2 (Pedro) de acordo com as teclas pressionadas:
 * setas OU teclado numérico 4 5 6 8.
 */
function moverPedro() {
  const { velocidade } = CONFIG.personagem;

  if (teclas['ArrowRight'] || teclas['6']) estado.pedro.x += velocidade;
  if (teclas['ArrowLeft']  || teclas['4']) estado.pedro.x -= velocidade;
  if (teclas['ArrowDown']  || teclas['5']) estado.pedro.y += velocidade;
  if (teclas['ArrowUp']    || teclas['8']) estado.pedro.y -= velocidade;

  estado.pedro.x = limitarNaArena(estado.pedro.x, CONFIG.arena.largura - CONFIG.personagem.tamanho);
  estado.pedro.y = limitarNaArena(estado.pedro.y, CONFIG.arena.altura - CONFIG.personagem.tamanho);
}

/**
 * Verifica se os dois personagens estão se tocando (colisão simples
 * de retângulos - AABB). Enquanto estiverem encostados, os dois
 * perdem vida aos poucos.
 *
 * Isso é só um placeholder de combate para o jogo já ter alguma
 * consequência ao encostar; o servidor Python pode substituir esta
 * função inteira por regras mais ricas (ataques, defesa, etc.) sem
 * mexer em mais nada — basta que ele continue atualizando
 * estado.joaqui.vida e estado.pedro.vida.
 */
function verificarColisao() {
  const { tamanho } = CONFIG.personagem;

  const seEncostam =
    estado.joaqui.x < estado.pedro.x + tamanho &&
    estado.joaqui.x + tamanho > estado.pedro.x &&
    estado.joaqui.y < estado.pedro.y + tamanho &&
    estado.joaqui.y + tamanho > estado.pedro.y;

  if (seEncostam) {
    const { danoPorContato } = CONFIG.combate;
    estado.joaqui.vida = Math.max(0, estado.joaqui.vida - danoPorContato);
    estado.pedro.vida  = Math.max(0, estado.pedro.vida - danoPorContato);
  }
}

/**
 * Verifica se algum jogador perdeu toda a vida e, se sim, encerra
 * o jogo e mostra quem venceu.
 */
function verificarFimDeJogo() {
  if (jogoEncerrado) return;

  if (estado.joaqui.vida <= 0 || estado.pedro.vida <= 0) {
    jogoEncerrado = true;

    const vencedor = estado.joaqui.vida <= 0 ? 'Pedro' : 'Joaquim';
    elementoMensagemFim.textContent = `${vencedor} venceu!`;
    elementoMensagemFim.classList.remove('escondido');
  }
}

/**
 * Roda uma "rodada" de física local (usada quando MODO_ONLINE é false,
 * ou como previsão local enquanto se espera resposta do servidor).
 */
function atualizarMovimento() {
  moverJoaqui();
  moverPedro();
  verificarColisao();
  verificarFimDeJogo();
}


/* =========================================================================
   6. RENDERIZAÇÃO
   Pega o que está em "estado" e aplica no HTML. Nenhuma regra de jogo
   deveria morar aqui — só leitura de estado e escrita no DOM.
========================================================================= */
function renderizarPersonagens() {
  elementoJoaqui.style.left = estado.joaqui.x + 'px';
  elementoJoaqui.style.top  = estado.joaqui.y + 'px';

  elementoPedro.style.left = estado.pedro.x + 'px';
  elementoPedro.style.top  = estado.pedro.y + 'px';
}

/**
 * Atualiza o painel de vida/placar.
 * Já preparada para ser chamada tanto pela física local quanto
 * por dados vindos do servidor Python (seção 8).
 */
function atualizarPainel() {
  elementoVidaJoaqui.textContent = estado.joaqui.vida;
  elementoVidaPedro.textContent = estado.pedro.vida;
}


/* =========================================================================
   7. LOOP PRINCIPAL DO JOGO
   A cada frame: atualiza posições e redesenha na tela.
========================================================================= */
function gameLoop() {
  if (!jogoEncerrado) {
    if (MODO_ONLINE) {
      // O servidor Python é quem manda no estado agora. A chamada é
      // assíncrona (não trava o loop): "estado" só é atualizado quando
      // a resposta chegar, alguns frames depois.
      sincronizarComServidor();
    } else {
      // Modo atual (padrão): toda a lógica roda no navegador.
      atualizarMovimento();
    }
  }

  renderizarPersonagens();
  atualizarPainel();

  requestAnimationFrame(gameLoop);
}

// Inicia o jogo
requestAnimationFrame(gameLoop);


/* =========================================================================
   8. INTEGRAÇÃO COM O BACKEND EM PYTHON + MYSQL (XAMPP)

   Como funciona, em ordem:
   1. A cada frame, o navegador manda pro servidor Python quais teclas
      estão pressionadas (POST /entrada).
   2. O servidor Python calcula o novo estado (posição, vida, colisão -
      ver backend/servidor.py) e devolve esse estado em JSON.
   3. Quando alguém perde toda a vida, o servidor salva o resultado da
      partida no MySQL (via backend/banco.py), que o XAMPP hospeda.
   4. O navegador só substitui "estado" pelo que o servidor mandou;
      quem desenha na tela (seção 6) nem sabe que mudou.

   Pré-requisitos para ligar (detalhes completos no README.md):
     - XAMPP com o módulo MySQL rodando e o banco "arena_jogo" criado
       (importe banco_dados.sql pelo phpMyAdmin).
     - Backend rodando: dentro da pasta backend/, "pip install -r
       requirements.txt" e depois "python servidor.py".
     - Trocar MODO_ONLINE para true, lá no topo deste arquivo.
========================================================================= */

/* Endereço onde o backend Flask (backend/servidor.py) está rodando. */
const URL_SERVIDOR = 'http://localhost:5000';

/**
 * Manda as teclas atuais para o servidor e substitui "estado" pelo que
 * ele responder. Se o servidor não estiver de pé (Flask ou MySQL
 * desligados), só registra o erro no console — o jogo não trava, mas
 * também não anda, já que ninguém mais está calculando o movimento.
 */
async function sincronizarComServidor() {
  try {
    const resposta = await fetch(`${URL_SERVIDOR}/entrada`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ teclas }),
    });

    if (!resposta.ok) {
      throw new Error(`Servidor respondeu com status ${resposta.status}`);
    }

    const novoEstado = await resposta.json();
    estado.joaqui = novoEstado.joaqui;
    estado.pedro = novoEstado.pedro;

    if (estado.joaqui.vida <= 0 || estado.pedro.vida <= 0) {
      jogoEncerrado = true;
      const vencedor = estado.joaqui.vida <= 0 ? 'Pedro' : 'Joaquim';
      elementoMensagemFim.textContent = `${vencedor} venceu!`;
      elementoMensagemFim.classList.remove('escondido');
    }
  } catch (erro) {
    // Motivos mais comuns: backend/servidor.py não está rodando, ou
    // o MySQL do XAMPP está desligado (ver backend/conexao.py).
    console.error('Não foi possível falar com o servidor Python:', erro);
  }
}
