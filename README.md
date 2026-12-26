# É golpe?

Cole a mensagem, o link, o boleto ou o Pix, ou mande o print. A resposta sai na hora, com o que entregou e o que fazer.

**Abrir:** https://oveelhafps-bit.github.io/e-golpe/

## O que faz

- Procura os sinais dos golpes catalogados pelo Ministério da Justiça: site que imita marca, pedido de código, pressa, dinheiro antes de receber.
- Lê o texto do print, o QR code do Pix e o código de barras do boleto.
- Refaz a conta dos dígitos do boleto e do Pix e mostra quem recebe.
- Tem o passo a passo pra quem já caiu, com os canais oficiais.
- No Android instalado, recebe mensagem e print pelo botão Compartilhar.

Tudo é analisado dentro do aparelho. Nada é enviado nem guardado.

## Limites

Não achar sinal não é garantia. Golpe novo aparece todo dia. O site é uma segunda opinião, não substitui o banco nem a polícia, e não tem ligação com governo, banco ou marca citada.

## Por dentro

Site estático, sem etapa de montagem: é só publicar a pasta.

| Arquivo | O que é |
| --- | --- |
| `js/motor.js` | Os sinais e os pesos |
| `js/boleto.js` | Confere e lê o boleto |
| `js/leitor.js` | Lê print, QR code e código de barras |
| `js/resposta.js` | Monta a resposta |
| `js/socorro.js` | O que fazer depois que aconteceu |
| `js/placa.js` | A placa em 3D |

Testes do motor: `npm run teste`.

Feito por oveelhagod. Licenças do que foi usado em [LICENCAS.md](LICENCAS.md).
