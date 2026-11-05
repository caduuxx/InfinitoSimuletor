# Infinito RPG — Mesa 3D

Java 21 / jMonkeyEngine 3.8.1-stable / Gradle 8.10.2.

## Abrir
Extraia o ZIP em uma nova pasta. No IntelliJ: File > Open > selecione a pasta com build.gradle.kts. Configure Project SDK e Gradle JVM como JDK 21. Aguarde a sincronizacao e execute br.com.infinitorpg.Main.

PowerShell:
```powershell
.\gradlew.bat run
```
Primeiro download requer internet; dados e imagens ficam locais.

## Tokens
Clique Tokens > Importar PNG. Escolha um PNG, nome e altura em metros (ex.: 1,80). Selecione o cadastro na lista e clique Adicionar ao cenario. Clique no personagem para selecionar; clique no chao para mover por celulas de 1 m. Delete remove apenas a instancia na cena. O cadastro continua disponivel. Use as setas da biblioteca para paginar.

Imagens: PNG ate 25 MB e 4096 pixels por lado. Use fundo transparente e corpo inteiro com os pes na borda inferior. A proporcao e preservada. Margens transparentes fazem parte do tamanho.

Os dados ficam em sua pasta de usuario: InfinitoRPG/tokens. Cada token usa um PNG copiado e um JSON. Cadastros feitos pela versao anterior sao compativeis.

## Controles
- WASD: camera livre; Q/Z: altura.
- Arraste botao direito: olhar.
- Esquerdo: interface, selecionar ou mover token.
- T: importar PNG; Delete: remover selecionado da cena.
- F1: ocultar/mostrar interface para TV.
- Esc: sair.
- Cena: mostrar/esconder todos os tokens.

## Escopo e limites
A biblioteca persiste; posicoes na cena ainda NAO sao salvas ao fechar. Nao ha editor de mapas ou salvar sessao nesta entrega. Ambiente e geometrias simples, sem os modelos/texturas detalhados das referencias. O personagem e um plano com imagem que gira sobre o eixo vertical para acompanhar a camera. Selecionar usa o retangulo inteiro do PNG, incluindo margens transparentes. Obstaculos fixos (mesa e limites da sala) bloqueiam destinos; ainda nao ha pathfinding ou bloqueio entre tokens. A interface tem paginacao, sem previews das imagens nesta versao. Importacao usa seletor nativo Swing; biblioteca e controles sao desenhados na janela 3D.

## Validacao
Fontes compilados contra as dependencias fixadas com compilador Eclipse (nivel Java 17, subconjunto compativel com Java 21). Verificacao automatica: importacao PNG, copia independente do original, recarga JSON, rejeicao de altura NaN e bloqueio de caminho externo. O build completo Gradle/JDK 21 e a janela OpenGL nao foram executados neste ambiente.
