# Arena Medieval

Jogo simples de 2 jogadores em uma arena, feito em HTML, CSS e
JavaScript puro (sem frameworks). Hoje toda a lógica roda no
navegador; o projeto já está organizado para receber, depois, um
backend em Python que assuma as regras do jogo.

## Arquivos

| Arquivo       | Responsabilidade                                              |
|---------------|-----------------------------------------------------------------|
| `arena.html`  | Estrutura da página: painel de status, arena, instruções        |
| `arena.css`   | Aparência: layout, cores, tamanho da arena e dos personagens     |
| `arena.js`    | Toda a lógica do front-end: movimento local, colisão, e a ponte com o backend |
| `img/`        | Imagens de fundo e dos personagens                               |
| `backend/`    | API em Python (Flask) que pode assumir as regras do jogo         |
| `banco_dados.sql` | Script para criar o banco MySQL usado pelo backend           |

## Como rodar

Basta abrir `arena.html` num navegador. Não precisa de servidor nem
de instalar nada — é só HTML/CSS/JS estático.

## Controles

- **Joaquim:** `W` `A` `S` `D`
- **Pedro:** setas do teclado (`↑ ↓ ← →`) ou `4` `5` `6` `8`

## Como o `arena.js` está organizado

O arquivo é dividido em 8 seções, nessa ordem, cada uma comentada:

1. **Configuração** (`CONFIG`) — tamanho da arena, velocidade,
   dano de combate. Números fixos do jogo, tudo num só lugar.
2. **Estado** (`estado`) — posição (`x`, `y`) e vida de cada
   personagem. É o "estado atual do jogo" e o único lugar que a
   renderização lê.
3. **Referências ao DOM** — os elementos HTML pegos uma única vez.
4. **Entrada do jogador** — só registra teclas pressionadas.
5. **Atualização** — movimento, colisão simples entre os dois
   personagens (dano por contato) e checagem de fim de jogo.
6. **Renderização** — aplica `estado` no HTML (`style.left/top`,
   texto de vida, mensagem de fim de jogo).
7. **Loop principal** — roda a cada frame via `requestAnimationFrame`.
8. **Integração com Python** — funções prontas, mas ainda não
   ativadas (ver próxima seção).

A regra geral: **só a seção 5 muda o `estado`; a seção 6 só lê**.
Isso é o que permite trocar "quem decide o estado" (hoje é o
JavaScript, no futuro pode ser o servidor Python) sem tocar na
renderização.

## Backend em Python + banco de dados MySQL (via XAMPP)

O projeto agora tem um backend real, na pasta `backend/`, que assume
as regras do jogo e salva o resultado de cada partida num banco MySQL
hospedado pelo XAMPP.

### Arquivos novos

| Arquivo               | Responsabilidade                                                   |
|------------------------|---------------------------------------------------------------------|
| `banco_dados.sql`      | Cria o banco `arena_jogo` e as tabelas (`jogadores`, `partidas`)     |
| `backend/config.py`    | Dados de conexão com o MySQL (host, usuário, senha)                  |
| `backend/conexao.py`   | Abre a conexão com o banco; é o único arquivo que sabe "como" conectar |
| `backend/banco.py`     | Funções prontas: salvar resultado de partida, ler o placar           |
| `backend/servidor.py`  | API Flask: recebe teclas, calcula o jogo, devolve o novo estado      |
| `backend/requirements.txt` | Lista de bibliotecas Python que o backend precisa               |

### Passo a passo para colocar tudo pra rodar

1. **Ligar o MySQL no XAMPP**
   Abra o XAMPP Control Panel e clique em "Start" ao lado de **MySQL**.
   (O Apache só é necessário se você quiser abrir o `arena.html` por
   ele; abrir o arquivo direto no navegador também funciona.)

2. **Criar o banco de dados**
   Acesse `http://localhost/phpmyadmin`, vá na aba **Importar** e
   selecione o arquivo `banco_dados.sql` (ou abra a aba **SQL** e
   cole o conteúdo do arquivo). Isso cria o banco `arena_jogo`, as
   tabelas e já cadastra "Joaquim" e "Pedro" como jogadores.

3. **Instalar as dependências do backend**
   Num terminal, dentro da pasta `backend/`:
   ```bash
   pip install -r requirements.txt
   ```

4. **Conferir `backend/config.py`**
   Se o seu MySQL do XAMPP usa usuário/senha diferentes do padrão
   (`root` sem senha), ajuste esse arquivo antes de continuar.

5. **Rodar o backend**
   Ainda dentro de `backend/`:
   ```bash
   python servidor.py
   ```
   A API sobe em `http://localhost:5000`. Para testar rapidamente,
   basta abrir `http://localhost:5000/estado` no navegador — deve
   aparecer o estado inicial do jogo em JSON.

6. **Ligar o front-end ao backend**
   Em `arena.js`, troque:
   ```js
   const MODO_ONLINE = false;
   ```
   por:
   ```js
   const MODO_ONLINE = true;
   ```
   Recarregue `arena.html`: agora quem calcula o movimento e a vida
   é o `backend/servidor.py`, não mais o navegador.

### Rotas da API

| Rota          | Método | O que faz                                                        |
|---------------|--------|--------------------------------------------------------------------|
| `/entrada`    | POST   | Recebe `{ "teclas": {...} }`, avança o jogo e devolve o novo estado |
| `/estado`     | GET    | Devolve o estado atual, sem alterar nada                            |
| `/placar`     | GET    | Devolve o número de vitórias de cada jogador (lido do MySQL)        |
| `/reiniciar`  | POST   | Zera posições e vida para uma nova partida                          |

### Se algo der errado

- **`arena.js` não muda nada na tela / erro no console do navegador
  (F12) mencionando "Failed to fetch":** o `backend/servidor.py` não
  está rodando, ou está numa porta diferente de 5000.
- **Erro ao rodar `servidor.py` mencionando conexão com o MySQL:**
  confira se o módulo MySQL está "Running" no XAMPP e se
  `backend/config.py` está correto.
- **Erro dizendo que a tabela ou o banco não existe:** o passo 2
  (importar `banco_dados.sql`) não foi feito ainda.

## Possíveis próximos passos

- Sistema de ataque (não só dano por encostar).
- Botão para chamar `/reiniciar` sem precisar recarregar a página.
- Tela de placar consumindo a rota `/placar`.
- Diferentes personagens/imagens selecionáveis.
