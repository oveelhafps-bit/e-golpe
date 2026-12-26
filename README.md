# É golpe?

Cole a mensagem, o link, o boleto ou o Pix, ou mande o print. A resposta sai na hora, com o que entregou e o que fazer.

**Abrir:** https://oveelhafps-bit.github.io/e-golpe/

## O que faz

- Diz se é golpe, qual golpe é e o que fazer. Conhece mais de 30 tipos.
- Olha o que a mensagem pede (dinheiro, senha, código, dado, clique) e qual é a isca (susto, prêmio, pena, pressa). Entende abreviação, erro de digitação, letra trocada e história contada por você.
- Quando a mensagem sozinha não decide, faz uma pergunta e a resposta decide.
- Lê o texto do print, o QR code do Pix e o código de barras do boleto.
- Refaz a conta dos dígitos do boleto e do Pix e mostra quem recebe.
- Já vem com 695 mil endereços denunciados, 742 mil sites que o Brasil abre e 1.822 endereços oficiais conferidos. A consulta é dentro do aparelho.
- Tem um faro próprio pra endereço que ainda ninguém denunciou.
- Tem o passo a passo pra quem já caiu, com os canais oficiais.
- No Android instalado, recebe mensagem e print pelo botão Compartilhar.

Tudo é analisado dentro do aparelho. Nada é enviado nem guardado.

## Limites

Não achar sinal não é garantia. Golpe novo aparece todo dia. O site é uma segunda opinião, não substitui o banco nem a polícia, e não tem ligação com governo, banco ou marca citada.

## Por dentro

Site estático, sem etapa de montagem: é só publicar a pasta.

| Arquivo | O que é |
| --- | --- |
| `js/motor.js` | A entrada de tudo: descobre o que é e dá o veredito |
| `js/texto.js` | Deixa o texto num jeito só: acento, abreviação, erro, letra trocada |
| `js/golpes.js` | Os fatos, as regras e os passos de cada golpe |
| `js/links.js` | Confere endereços |
| `js/oficiais.js` | O endereço de verdade de 391 marcas e mais mil sites sérios |
| `js/base.js` | Consulta a lista de denunciados e de visitados |
| `js/faro.js` | O modelo que desconfia do nome do endereço |
| `js/gratis.js` | Onde qualquer um cria página de graça |
| `js/datas.js` | O que muda com o tempo, como a proibição das bets |
| `js/vistoria.js` | A vistoria: até 31 testes próprios no link e no texto, com placar |
| `js/duvidas.js` | As perguntas que decidem |
| `js/boleto.js` | Confere e lê o boleto |
| `js/leitor.js` | Lê print, QR code e código de barras |
| `js/resposta.js` | Monta a resposta |
| `js/socorro.js` | O que fazer depois que aconteceu |
| `js/placa.js` | A placa em 3D |

Testes do motor: `npm run teste`.

### A lista e o faro

`python3 base/monta.py <pasta> baixa` baixa as listas abertas, tira os sites sérios e gera os arquivos de `base/`. `python3 base/faro/faro.py` treina o faro de novo.

O faro nunca viu os endereços da prova. Resultado no corte usado pelo app:

| Prova | Quantos | Acusados |
| --- | --- | --- |
| Sites .br de verdade | 37.859 | 0 |
| Outros sites que o Brasil abre | 34.736 | 0,04% |
| Endereços de golpe, das mesmas fontes do treino | 69 mil | 43% |
| Endereços de golpe de fontes que ele nunca viu | 16 mil | 3% |

Ou seja: ele quase não acusa à toa, mas não pega tudo. Por isso é um teste entre os 31, e não a resposta sozinho.

### Como foi conferido

Além das frases em `testes/frases`, o motor foi medido em bases públicas de mensagens brasileiras, que não estão copiadas aqui: [golpes-texto](https://github.com/ManoelVictorD/golpes-texto) (MIT), [golpes no Telegram](https://github.com/WebMeireSantos/dataset-golpes-telegram-tcc) (CC BY 4.0) e [FraudWhatsApp.Br e FraudTelegram.Br](https://github.com/jmmfilho/sec-fraudimabr) (Nascimento e outros, SBSeg 2023).

| Base | Mensagens de golpe | Acusadas |
| --- | --- | --- |
| golpes-texto (SMS, WhatsApp e e-mail) | 120 | 100% |
| FraudWhatsApp.Br | 84 | 88% |
| FraudTelegram.Br (quase tudo grupo de investimento) | 2.924 | 91% |

Nas 3.847 mensagens comuns dessas mesmas bases, 7% foram acusadas. Boa parte é propaganda de aposta e renda extra.

Feito por oveelhagod. Licenças do que foi usado em [LICENCAS.md](LICENCAS.md).
