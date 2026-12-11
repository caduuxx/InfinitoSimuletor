# Infinito RPG — Mapa 01

Abra esta pasta no IntelliJ como projeto Gradle e selecione o JDK 21.
No terminal do Windows, execute `.\gradlew.bat run`. No menu inicial, escolha
**Biblioteca de mapas** e abra **Mapa 01 - Casa de Lantern Hollow**.

O mapa inclui os modelos e as texturas extraídos do protótipo 3D. Use **Objetos**
para selecionar e mover paredes e móveis. Para gravar suas alterações, escolha
**Salvar**. Depois, abra a cópia pelo botão **Abrir cena**. Os modelos do mapa
estão embutidos no aplicativo, e as cenas salvas os referenciam pelo nome.

A câmera começa na posição do protótipo. As luzes foram adaptadas para o
jMonkeyEngine. Os peões e rótulos de teste do protótipo ficaram de fora para que
você possa usar seus próprios tokens. A comparação visual em uma janela OpenGL
fica pendente.

## Ambiente e catálogo

No editor, abra **Ambiente** para escolher **Dia**, **Entardecer** ou **Noite**.
Os botões de luzes internas e sombras são independentes. As luzes internas
controlam as luminárias e a iluminação da TV no Mapa 01. A varanda tem luz
própria. A cena salva inclui as três configurações.

Para adicionar um mapa já convertido, crie `src/main/resources/Maps/Mapa02/`
com `scene.json`, os modelos `map02-NNN.glb` referenciados pela cena e uma
`thumbnail.png` opcional. Acrescente a entrada ao `Maps/catalog.json` usando
`folder`, `title` e `thumbnail`. A biblioteca usa esse catálogo para abrir os
mapas. Protótipos em HTML precisam ser convertidos em cena e modelos.

## Notas da versão original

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

## Mapa 13 — Câmara das Três Tigelas

Execute `.\gradlew.bat run` no Windows ou `./gradlew run` no Linux/macOS. No
menu **Biblioteca**, selecione **Câmara das Três Tigelas** e clique em **Abrir
mapa**. A cena é um mapa nativo do editor. Use **Sessão → Salvar** para guardar
a edição e abra o mesmo mapa na biblioteca para retomá-la.

A troca de mapa é manual. No **Mapa 12 → Primeiro patamar**, a saída da
passarela é a rota 5 e a porta baixa é a rota 6 na referência. Ao abrir a
câmara, posicione os tokens nas áreas marcadas no piso. As coordenadas abaixo
estão no plano da cena, com o eixo Z positivo em direção às entradas.

| Saída do Mapa 12 | Chegada no Mapa 13 (X, Z) | Caminhada |
| --- | --- | --- |
| Passarela | Esquerda, em frente à marca **PASSARELA**, (-6,10; 7,75) | Marque o centro do desembarque (-6,10; 3,05) e o espaço diante da parede dos desaparecidos (-6,10; -2,70). |
| Porta baixa | Direita, em frente à marca **PORTA BAIXA**, (6,85; 7,75) | Marque o centro do corredor (6,85; 2,40) e o espaço ao lado do encaixe vazio (3,75; 0,65). |

Selecione o token, use **Traçar caminhada**, clique nos pontos da rota e
escolha **Controlar caminhada → Andar**. Na passarela, mantenha os pontos no
centro do tablado. Há espaço à frente da fenda azul para posicionar Kyoshi
(nas proximidades de X=0, Z=-5,2).

A tigela intacta começa no encaixe do fundo e a rachada no encaixe inferior
esquerdo. A terceira está no nicho lateral direito, fora do círculo. Em
**Objetos**, selecione a terceira tigela, clique em **Mover objeto** e clique
no centro do encaixe vazio do lado da porta (aproximadamente X=2,77, Z=0,75).
Use **Girar ±15** na rachada e **Remover objeto** para retirar uma peça.

Os recursos da cena estão em `src/main/resources/Maps/Mapa13`. Os GLBs
podem ser recriados com `python tools/generate-map13.py` (Pillow e fontes
DejaVu). `verification/Map13Check.java` exercita o catálogo, o carregamento
dos GLBs, a caminhada e o salvamento das alterações sem exigir uma janela.
Execute com `gradlew verifyMap13`.

## Mapa 14 — Base da Fênix

Abra **Biblioteca → Base da Fênix → Abrir mapa**. A base tem um pavimento.
Na Cena 17, use **Sessão → Efeitos → Reproduzir momento → Reunião com
Webber** para enquadrar o gabinete. O momento **Vista geral da base** retorna
às cinco áreas de circulação. As duas câmeras funcionam com **TV ao vivo**.

Em **Objetos → Buscar na cena**, procure **Pasta de Roma**, selecione o
resultado e use **Mostrar objeto** no momento da revelação. A pasta fica
sobre a mesa da reunião e pode ser movida ou ocultada pelo mesmo painel.
As cadeiras e os dossiês estão disponíveis individualmente. Use **Sessão →
Arquivo → Salvar** e reabra o mapa pela biblioteca para retomar a edição.

As rotas abaixo usam X, Z em metros. Z positivo aponta para a recepção.
No painel **Tokens**, selecione o token, clique em **Traçar caminhada** e
marque os trechos antes de escolher **Controlar caminhada → Andar**.

| Destino | Pontos de passagem |
| --- | --- |
| Recepção ao salão | Entre pelo eixo central e contorne o balcão pela esquerda. Pontos (0; 11,76), (0; 11,05), (-1,51; 11,05), (-1,51; 7,22), (0; 7,22). |
| Gabinete | Do salão, contorne os sofás pelo corredor direito. Pontos (3,49; 7,22), (3,49; -0,23), (0; -0,23), (0; -4,55). |
| Armazém e preparação | Pelo corredor esquerdo, X=-8,04. Os vãos estão em Z=-1,43 e Z=4,50, respectivamente. Cruze a porta até X=-10,65. |
| Enfermaria e feiticeiros | Pelo corredor direito, X=8,04. Os vãos estão em Z=-1,43 e Z=4,50, respectivamente. Cruze a porta até X=10,65. |

Os GLBs, a cena e as luzes ficam em `src/main/resources/Maps/Mapa14`.
O gerador é `tools/generate-map14.py` (Python, Pillow e fontes DejaVu).
Execute `gradlew verifyMap14` para conferir rotas, colisões e persistência.

## Acabamento dos mapas de Lantern Hollow

Os mapas 01 a 12 receberam novas vistas iniciais, luz de preenchimento
ajustada por local e microtexturas nos materiais antes lisos. O primeiro
patamar da casa de bombas tem água animada e fundo sem céu. As plantas,
GLBs, posições de objetos e regras de edição e colisão são os mesmos.
Cenas existentes continuam abrindo com a câmera que foi salva e usam
os novos acabamentos nos modelos originais.

As microtexturas podem ser recriadas com
`python tools/generate-map-finishes.py` (Python e Pillow).

### Revisão dos modelos

As paredes da Casa de Lantern Hollow receberam rodapés, frisos e tampas em
madeira. O piso da casa ganhou tábuas e juntas desencontradas. Nos mapas
01 a 12, as copas esféricas selecionadas foram remodeladas dentro de suas
dimensões originais. Os scripts de geração ficam em `tools/`.

### Mapa 02 — Universidade Whitlock

O pátio, o térreo e o segundo andar receberam novos acabamentos. A fachada
tem tijolo e cantaria nos vãos, as paredes internas têm lambris e frisos,
e as salas receberam piso de carvalho e carteiras com tampos emoldurados.
As três vistas da universidade usam os mesmos modelos revisados. O
script `tools/remodel-whitlock.py` registra a geração desses acabamentos.

### Mapa 03 — Biblioteca de Lantern Hollow

A fachada recebeu peitoris de arenito e tijolo revisado. O térreo e o
apartamento têm frisos de nogueira, lambris vinho e pisos renovados.
As estantes receberam acabamento de madeira e filetes nas lombadas.
O script de geração é `tools/remodel-library.py`.

### Importação de modelos GLB

Use **Objetos → Importar objeto GLB**. O editor carrega GLB 2.0 com recursos
incorporados. Quando necessário, ele prepara uma cópia: decodifica Draco ou
Meshopt, converte atributos quantizados para float e decodifica texturas WebP
para PNG. A conversão não simplifica a malha. A cena referencia a cópia
compatível para que possa ser reaberta normalmente.

O projeto já inclui o conversor para **Windows x64**. Em outras plataformas,
instale Node.js 22 ou posterior e deixe o comando `node` no PATH para importar
modelos que precisam de conversão. Modelos compatíveis diretamente com o
motor dispensam o conversor. Extensões obrigatórias fora da cobertura, como
`KHR_texture_basisu` (KTX2/Basis) e `MSFT_texture_dds`, exigem reexportação.
Arquivos de entrada têm limite de 100 MB e cópias convertidas, de 512 MB.

Para reconstruir o script do conversor, rode `npm ci` e `npm run build`
em `tools/glb-converter`. As licenças dos componentes ficam em
`src/main/resources/GlbConverter/licenses`.

### Pinheiros de Lantern Hollow

Os mapas 01 a 12 reutilizam o modelo de pinheiro em `src/main/resources/Maps/Shared/pine-tree.glb` nas 120 posições das árvores originais. A versão dos mapas usa uma malha simplificada para as cenas com várias árvores. A conversão das árvores antigas foi feita com `tools/replace-map-trees.py` sobre os GLBs originais dos mapas.

### Importar mapas de outras campanhas

No menu inicial, escolha **Importar mapa**, leia o aviso e clique em **Entendi, escolher arquivo**.
Selecione um GLB (glTF 2.0) de até 100 MB com texturas incorporadas. Para preservar a escala
dos tokens, exporte em metros, com o eixo Y para cima. O nome do arquivo vira o nome do mapa.

A biblioteca seleciona a nova cena e mostra a prévia. O aplicativo guarda uma cópia do modelo
em `InfinitoRPG/models` e a cena original em `InfinitoRPG/imported-maps`, na pasta do usuário.
As edições da mesa são salvas pelo mesmo fluxo dos mapas da biblioteca.

### Lixeira e pacotes de mapas

Na Biblioteca, abra **Opções → Excluir mapa** para enviar um cenário à Lixeira. Isso funciona
também nos mapas de Lantern Hollow. Use **Lixeira → Restaurar mapa** para recuperar o cenário
e voltar a ter acesso aos salvamentos vinculados.

Para compartilhar um mapa importado, escolha **Opções → Exportar pacote**. A exportação usa
o último salvamento da biblioteca, quando existir. Em outro computador, use **Importar mapa →
Entendi, escolher pacote** e selecione o arquivo `.infinito`.

O pacote `.infinito` é um ZIP com `scene.json` (versão 1 do formato de cena) e os GLBs em
`models/`, com os nomes referenciados em `objects[].fileName`. Use GLBs com texturas embutidas,
escala em metros e eixo Y para cima. Para gerar um mapa externo com peças editáveis, crie arquivos
GLB distintos para os objetos que o mestre deve mover individualmente e defina a posição de cada
um no JSON. Um pacote exportado pelo app pode servir de referência. O formato atual transporta
o cenário, câmera, ambiente, paredes e objetos suportados, sem personagens, pistas ou texturas
de edição externas. Cada modelo deve ter até 100 MB e o conjunto até 512 MB.

### Portas interativas e cômodos na TV

Abra **Universidade Whitlock → Térreo** e entre em **Sessão → Apresentação**.
Em **Portas interativas**, escolha **Porta da sala oeste** para abrir, fechar ou trancar.
A porta também responde ao clique direto no cenário enquanto essa aba estiver aberta.
Se houver um token no arco de giro, mova-o antes de mudar a posição da porta.
Em **Gerenciar grupos na TV**, use **Revelar: Sala oeste da Whitlock** para remover a cobertura.
A cobertura é um volume opaco exibido na TV e não afeta a rota dos tokens. O mestre conserva
a visão do cenário no editor e decide quando revelar a área.

Para outros cenários, use **Criar porta** e marque a dobradiça e a outra extremidade de um
vão livre. Escolha o sentido de abertura e nomeie a porta. Para ocultar uma sala, use **Cobrir
cômodo na TV**, clique nos cantos opostos e confirme as dimensões, a cota e a altura. Com um token
selecionado, a marcação usa a cota dele. Sem seleção, usa o nível zero. Use Esc para cancelar.

Se a Whitlock abrir em um salvamento anterior a essa atualização, a versão preparada pode
ser aberta com **Sessão → Arquivo → Restaurar mapa original**. O salvamento anterior continua
disponível em **Carregar**.

### Órbita, enquadramento da TV e PNG traseiro

- Selecione um token e pressione **F** para centralizar a órbita. Para usar um ponto no mapa,
  passe o mouse sobre ele e pressione **O**. Arraste com o botão direito para girar e use a
  rodinha para aproximar. **Home** volta ao enquadramento padrão.
- Em **TV → Enquadramento da TV → Segurar plano na TV**, a saída mantém o enquadramento
  enquanto você prepara outro no editor. Use **Enviar novo plano · corte** ou **suave**.
  Para voltar a acompanhar o editor ao vivo, use **Soltar câmera**.
- Na biblioteca de **Tokens**, selecione o personagem e abra **… → PNG traseiro** para
  adicionar, trocar ou remover a imagem. A frente padrão usa o eixo +Z do token. A imagem
  traseira acompanha o cadastro do personagem e é aplicada aos tokens em pé, inclusive
  já colocados no mapa. PNGs sem traseira mantêm o visual anterior.

### Roda de visuais dos tokens

Dê dois cliques no token ou abra **Tokens → Visual / pose**. Passe o mouse pelos setores
e clique na miniatura para aplicar o visual. Use **+ Visual** para cadastrar mais PNGs,
**Importar deitado** para a pose no chão e as setas para navegar entre páginas. O nome do
arquivo importado vira o nome do visual. O original, o alternativo antigo e a pose deitada
continuam disponíveis. Cada token colocado guarda na cena seu próprio visual selecionado.

### Câmera do mestre e controlar personagem

No topo do editor, abra **Câmera** para ativar o voo livre, orbitar um token ou ponto do mapa,
inclinar ou nivelar o quadro e preparar a próxima tomada da TV. No enquadramento, **Acompanhar
câmera do mestre** faz a TV seguir a visão do editor, inclusive ao entrar num personagem.
A hora de publicar um corte ou uma transição continua a cargo do mestre.

Selecione um token em pé e use **Tokens → Entrar · POV** ou **Câmera → Entrar no personagem**.
Use **WASD** para mover o token no piso atual, **mouse** para olhar e **Esc** para voltar à
câmera do mestre. A visão usa um corpo 3D simplificado, visível ao olhar para baixo.

Use **Tokens → Girar token** para rodar 90° ou 180° sem mudar a posição. A direção é salva
na cena e altera o lado do PNG que a câmera vê quando há um visual traseiro cadastrado.

### Telhados dos mapas

Use **Telhados**, no topo do editor, para alternar entre a cobertura e a vista interna.
A Casa de Lantern Hollow, a Casa dos Whitfield, a Pousada, a Casa de Silas, o Casarão e
as construções da Propriedade Marcada têm telhados de duas águas. A Universidade Whitlock
e a Biblioteca têm coberturas planas, com peças em níveis separados no prédio inteiro.

As novas coberturas começam ocultas nos mapas de fábrica. A escolha de visibilidade
é gravada na cena. Para consultar a versão atualizada de um mapa com salvamento antigo,
use **Sessão → Arquivo → Restaurar mapa original**. O salvamento antigo continua acessível
em **Carregar**.

### Momentos da Câmara das Três Tigelas

Abra o **Mapa 13 → Sessão → Efeitos**. Use **Prévia de câmera do momento** para
conferir o quadro no editor enquanto a transmissão está pausada. Em **Reproduzir
momento**, escolha **Chegada**, **A fenda se abre** ou **Kyoshi aparece**. Os dois
últimos reforçam a luz azul e tocam o som da fenda. Para a aparição, coloque um token
com nome de exibição **Kyoshi** e use **Ocultar da TV** antes de disparar o momento.
Os mapas salvos antes dessa atualização podem ser abertos na versão preparada via
**Sessão → Arquivo → Restaurar mapa original**.

Em outros mapas, **Guardar momento** permite associar o token selecionado à ação de
revelar na TV. O momento usa o nome de exibição do token.

### Neblina com profundidade

Em **Ambiente → Luz → Neblina**, escolha **Bruma**, **Neblina densa** ou
**Sem visibilidade**. A neblina acompanha a distância e tem camadas baixas que
se movem com o vento no editor e na saída de TV. **Desligada** remove o efeito,
e **Automática** mantém o comportamento padrão de cada mapa.

A Pousada do Salgueiro abre com **Neblina densa** nas cenas de fábrica. Se
estiver usando um salvamento anterior, selecione o preset manualmente no painel.

### Passagem da Casa de Bombas para a Câmara

No **Mapa 12 → Sessão → Arquivo**, use **Entrar na Câmara das Três Tigelas** e escolha
**Passarela** ou **Porta baixa**. O app salva o mapa de origem, aproveita o último
salvamento da Câmara e posiciona os tokens visíveis em fila na entrada escolhida.
Tokens ocultos no editor ou na TV ficam na origem. A TV fica em espera durante a
troca. Use **Mostrar TV** ou dispare um dos Momentos da Câmara para apresentar a cena.
