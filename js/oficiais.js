// Quem é quem: o endereço de verdade de cada marca, conferido contra os sites que existem e são visitados no Brasil.
// Uma marca por linha. O primeiro endereço é o principal, o que aparece no aviso.
const abre = t => Object.fromEntries(t.trim().split('\n').map(l => { const i = l.indexOf(': '); return [l.slice(0, i), l.slice(i + 2).split(' ').filter(Boolean)]; }));
export const OFICIAL = abre(`
Correios: correios.com.br correioscelular.com.br correiosnet.int maiscorreios.com.br
Receita Federal: gov.br
Governo: gov.br jus.br leg.br mp.br def.br mil.br
INSS: gov.br
Detran: gov.br
Banco Central: gov.br
Caixa: caixa.gov.br caixaseguradora.com.br caixavidaeprevidencia.com.br
FGTS: caixa.gov.br gov.br
Serasa: serasa.com.br serasaexperian.com.br serasaempreendedor.com.br experian.com
SPC: spcbrasil.org.br spcbrasil.com.br
Itaú: itau.com.br itau itaucorretora.com.br itaucultural.org.br itauculturalplay.com.br itausaude.com.br fundacaoitau.org.br credlineitau.com.br itau.com.py itau.com.uy itau.co itaulink.com.uy itauunibancoclube.com.br itauassetmanagement.com.br itauprivatebank.com itausa.com.br itausocial.org.br itaueducacaoetrabalho.org.br itaubeneficios.com.br itauautoeresidencia.com.br itauseguroautoeresidencia.com.br itaucustodia.com.br itaumulherempreendedora.com.br bikeitau.com.br
Bradesco: bradesco.com.br banco.bradesco bradescoseguranca.com.br bradesco.com bradescosaude.com.br bradescoseguros.com.br bradescoautore.com.br bradescodental.com.br bradescofinanciamentos.com.br bradescovidaeprevidencia.com.br bradescovp.com.br campanhasbradesco.com.br pesquisabradesco.com.br meiosdepagamentobradesco.com.br bradescoasset.com.br bradescobank.com bradescocartoespj.com.br bradescocelular.com.br bradescori.com.br casabradesco.com.br teatrobradesco.com.br vitrinebradesco.com.br bradescobacflorida.com bradescobbi.com.br
Santander: santander.com.br santanderfinanciamentos.com.br santanderopenacademy.com santandercorretora.com.br parceirosantander.com.br santanderinvestimentos.com.br santandernetibe.com.br teatrosantander.com.br farolsantander.com.br santanderglobalcards.com santanderimoveis.com.br santanderx.com bancosantander.es santander.com santanderassetmanagement.com.br santanderauto.com.br santanderimprensa.com.br santandernegocioseempresas.com.br santanderportalrh.com.br zurich-santander.com.br gruposantander.es santanderbank.com
Banco do Brasil: bb.com.br bancodobrasil.com.br bbseguros.com.br ccbb.com.br fbb.org.br
Nubank: nubank.com.br nu.com.br nubank.com.mx nu.com.mx nu.com.co
Banco Inter: inter.co bancointer.com.br
C6 Bank: c6bank.com.br c6bank.info c6auto.com.br c6consig.com.br
PicPay: picpay.com picpay.com.br
PagBank: pagbank.com.br pagseguro.com.br pagbank.com pagseguro.com traineepagbank.com.br
Mercado Pago: mercadopago.com.br mercadopago.com mpago.la mpago.li mercadopago.com.ar mercadopago.cl mercadopago.com.mx mercadopago.com.uy mercadopago.com.co mercadopago.com.pe
Mercado Livre: mercadolivre.com.br mercadolivre.com mercadolibre.com mercadolibre.com.ar mercadolibre.com.mx mercadolibre.com.co mercadolibre.cl mercadolibre.com.uy mercadolibre.com.pe mercadolivrearenapacaembu.com
Sicredi: sicredi.com.br sicredi.io
Sicoob: sicoob.com.br sicoobconsorcios.com.br sicoobnet.com.br portalsicoob.com.br institutosicoob.org.br
Neon: neon.com.br
Banco Pan: bancopan.com.br
Will Bank: willbank.com.br
Banrisul: banrisul.com.br banrisulconsorcio.com.br pregaobanrisul.com.br banrisulcorretora.com.br banrisulcultural.com.br banrisulseguros.com.br pregaoonlinebanrisul.com.br
BMG: bancobmg.com.br
BTG: btgpactual.com
Safra: safra.com.br
Agibank: agibank.com.br
Crefisa: crefisa.com.br crefisamais.com.br
Binance: binance.com binance.info binance.us binance.bh binance.vision bnbchain.org
Mercado Bitcoin: mercadobitcoin.com.br mb.com.br
Coinbase: coinbase.com
Foxbit: foxbit.com.br
NovaDAX: novadax.com.br
Bitso: bitso.com
Kraken: kraken.com
Bybit: bybit.com
OKX: okx.com
KuCoin: kucoin.com
Crypto.com: crypto.com
MetaMask: metamask.io
Trust Wallet: trustwallet.com
Ledger: ledger.com
XP: xpi.com.br xp.com.br xpeducacao.com.br xpempresas.com.br
Rico: rico.com.vc
Clear: clear.com.br
Toro: toroinvestimentos.com.br
Avenue: avenue.us
Wise: wise.com transferwise.com
Nomad: nomadglobal.com
B3: b3.com.br investidor.b3.com.br tesourodireto.com.br
Livelo: livelo.com.br pontoslivelo.com.br liveloempresarial.com
Esfera: esfera.com.vc
Dotz: dotz.com.br
Smiles: smiles.com.br shoppingsmiles.com.br smilesviagens.com.br smiles.com.ar
Amazon: amazon.com.br amazon.com amzn.to a.co amazon.ca amazon.com.mx amazon.ae amazon.co.jp amazon.co.uk amazon.com.au amazon.de amazon.dev amazon.es amazon.fr amazon.in amazon.it amazon.jobs amazon.work amazon.ie amazon.nl amazon.sg amazonlogistics.com amazonoperations.app aboutamazon.com aboutamazon.com.br amazonaws.com primevideo.com audible.com.br kindle.com
Magalu: magazineluiza.com.br magalu.com magazinevoce.com.br magalu.com.br consorciomagalu.com.br consorciomagalu.tec.br magaluempresas.com.br magaluentregas.com.br parceiromagalu.com.br parceiromagalu.com magalu.io magalu.cloud magalupay.com.br fintechmagalu.com.br magaluconecta.com.br influenciadormagalu.com.br magaluads.com.br luizalabs.com
Shopee: shopee.com.br shopee.com shp.ee shopee.co.id shopee.com.my shopee.ph shopee.vn shopee.cn shopee.co.th shopee.sg shopee.tw shopee.com.mx shopee.cl shopee.com.co shopee.io shopeexpress.com.br shopeepay.com.br spx.com.br
Shein: shein.com shein.com.br shein.top shein.co.uk shein.com.co shein.com.mx shein.se shein.tw sheingroup.com sheincorp.com sheincorp.cn
AliExpress: aliexpress.com aliexpress.us aliexpress.ru alibaba.com alipay.com
Americanas: americanas.com.br americanas.io lojasamericanas.com.br americanasmarketplace.com.br
Casas Bahia: casasbahia.com.br casasbahiapay.com.br grupocasasbahia.com.br casasbahia-imagens.com.br
Carrefour: carrefour.com.br carrefour.com carrefoursolucoes.com.br carrefour.es carrefour.fr
Havan: havan.com.br
Havaianas: havaianas.com.br havaianas.com
O Boticário: boticario.com.br e-boticario.com.br grupoboticario.com.br oboticario.com.br fundacaogrupoboticario.org.br boticarioprev.com.br boticario.com
Natura: natura.com.br natura.com natura.net naturaeco.com avon.com.br
KaBuM: kabum.com.br
Netshoes: netshoes.com.br
Samsung: samsung.com samsung.com.br samsungcloud.com samsungscl.com samsungconsent.com samsungmobile.com samsungcsportal.com samsungempresas.com.br parceirosamsung.com.br samsungknox.com
OLX: olx.com.br olx.com olx.pt
iFood: ifood.com.br ifoodcorp.com.br ifoodpago.com.br lojadoentregadorifood.com.br ifoodmove.com.br
Uber: uber.com ubereats.com ub.er
Netflix: netflix.com netflix.net nflxvideo.net netflixstudios.com
Spotify: spotify.com spoti.fi atspotify.com byspotify.com lifeatspotify.com spotifycodes.com spotify.link
Temu: temu.com
WhatsApp: whatsapp.com whatsapp.net whatsappbusiness.com wa.me wa.link
Instagram: instagram.com ig.me cdninstagram.com instagr.am
Facebook: facebook.com fb.com fb.me meta.com facebookblueprint.com messenger.com m.me fbcdn.net meta.ai workplace.com
TikTok: tiktok.com tiktokshop.com tiktokglobalshop.com lifeattiktok.com tiktokcdn.com tiktokv.com tiktoklinksafety.com
Google: google.com google.com.br youtube.com youtu.be goo.gl g.co gmail.com google.pt google.es google.com.ar google.com.mx google.co.uk google.fr google.it google.de google.com.co google.cl google.com.uy google.com.py google.co.jp google.ca google.us google.dev googleusercontent.com googleapis.com withgoogle.com gemini.google blog.google android.com chrome.com youtubekids.com youtube-nocookie.com ytimg.com blogger.com goo.gle googleblog.com
Apple: apple.com icloud.com apple.co me.com mzstatic.com
Microsoft: microsoft.com live.com outlook.com office.com cloud.microsoft static.microsoft windows.com azure.com office365.com microsoftonline.com sharepoint.com skype.com bing.com msn.com aka.ms hotmail.com onedrive.com xbox.com minecraft.net office.net
Vivo: vivo.com.br telefonica.com.br simplifiquevivoemp.com.br vivopay.com.br
Claro: claro.com.br clarotvmais.com.br clarowifi.com.br clarocadastro.com.br embratel.com.br netcombo.com.br claropay.com.br
TIM: tim.com.br timbrasil.com.br tim-brasil.com timnegocia.com.br lojavirtualtim.com.br
Enel: enel.com.br enel.com eneldistribuicao.com.br enelx.com
Sabesp: sabesp.com.br sabesprev.com.br
CPFL: cpfl.com.br cpfltotal.com.br cpflempresas.com.br cpflsolucoes.com.br institutocpfl.org.br
Cemig: cemig.com.br cemigsim.com.br cemigsaude.org.br
Copel: copel.com fcopel.org.br
Equatorial: equatorialenergia.com.br grupoequatorial.com.br equatorialservicos.com.br equatorialtelecom.com.br csa-equatorial.com.br
Light: light.com.br
Sem Parar: semparar.com.br sempararempresas.com.br sempararmais.com.br
Veloe: veloe.com.br
ConectCar: conectcar.com
Latam: latamairlines.com latam.com latamcargo.com
Booking: booking.com booking.cn
Airbnb: airbnb.com.br airbnb.com
Jadlog: jadlog.com.br jadlog.com
Loggi: loggi.com
Gás do Povo: gov.br
Meu SUS Digital: gov.br
Bolsa do Povo: gov.br
Zara: zara.com
H&M: hm.com.br hm.com
Lego: lego.com
Philips: philips.com.br philips.com
BV: bv.com.br
Daycoval: daycoval.com.br
Creditas: creditas.com
Simplic: simplic.com.br
SuperSim: supersim.com.br
meutudo: meutudo.com.br
Facta: facta.com.br
Banco Original: original.com.br
Digio: digio.com.br
Banco Next: next.me
Banco Mercantil: mercantil.com.br bancomercantil.com.br mercantildobrasil.com.br
BRB: brb.com.br
Banestes: banestes.com.br banestes.b.br
Banpará: banpara.b.br
Banco do Nordeste: bnb.gov.br
Cresol: cresol.com.br cresol.coop.br
Unicred: unicred.com.br
Ailos: ailos.coop.br
Sofisa: sofisadireto.com.br sofisa.com.br
Stone: stone.com.br
Ton: ton.com.br
Cielo: cielo.com.br
Rede: userede.com.br
Getnet: getnet.com.br
SumUp: sumup.com
InfinitePay: infinitepay.io
Asaas: asaas.com
RecargaPay: recargapay.com.br
Méliuz: meliuz.com.br
PayPal: paypal.com
iti: iti.br iti.itau
Porto: portoseguro.com.br
SulAmérica: sulamerica.com.br sulamericaseguros.com.br
Amil: amil.com.br
Bradesco Seguros: bradescoseguros.com.br bradescosaude.com.br
Alelo: alelo.com.br
Pluxee: pluxee.com.br pluxee.app
Ticket: ticket.com.br edenred.com
Tesouro Direto: tesourodireto.com.br
Acordo Certo: acordocerto.com.br
Quero Quitar: queroquitar.com.br
Consumidor Positivo: consumidorpositivo.com.br
Caixa Seguridade: caixaseguradora.com.br caixavidaeprevidencia.com.br caixaseguridade.com.br
Embracon: embracon.com.br embraconnet.com.br
Cenprot: cenprotnacional.org.br pesquisaprotesto.com.br protestosp.com.br cenprot.org.br
Registro Civil: registrocivil.org.br
Cacau Show: cacaushow.com.br institutocacaushow.org.br incentivocacaushow.com.br
Renner: lojasrenner.com.br
Riachuelo: riachuelo.com.br
C&A: cea.com.br
Centauro: centauro.com.br
Nike: nike.com.br nike.com
Adidas: adidas.com.br adidas.com
Decathlon: decathlon.com.br
Leroy Merlin: leroymerlin.com.br leroymerlin.fr leroymerlin.pt leroymerlin.es
Ponto: pontofrio.com.br
Fast Shop: fastshop.com.br
Pichau: pichau.com.br
Terabyte: terabyteshop.com.br
Dafiti: dafiti.com.br
Zattini: zattini.com.br
Hering: hering.com.br
Arezzo: arezzo.com.br
Melissa: melissa.com.br
Enjoei: enjoei.com.br
Marisa: marisa.com.br
Pernambucanas: pernambucanas.com.br
Lojas Torra: lojastorra.com.br
Lojas CEM: lojascem.com.br
Ferreira Costa: ferreiracosta.com
MadeiraMadeira: madeiramadeira.com.br
Mobly: mobly.com.br
Tok&Stok: tokstok.com.br
Camicado: camicado.com.br
Kalunga: kalunga.com.br
Ri Happy: rihappy.com.br
Polishop: polishop.com.br
Telhanorte: telhanorte.com.br
Sodimac: sodimac.com.br
Oscar Calçados: oscarcalcados.com.br
Bemol: bemol.com.br
Gazin: gazin.com.br
Koerich: koerich.com.br
Novo Mundo: novomundo.com.br
Colombo: colombo.com.br
Trocafone: trocafone.com.br trocafone.com
iPlace: iplace.com.br
Assaí: assai.com.br
Atacadão: atacadao.com.br
Sam's Club: samsclub.com.br
Pão de Açúcar: paodeacucar.com
Supermercados Guanabara: supermercadosguanabara.com.br
Mateus: mateusmais.com.br
Drogasil: drogasil.com.br rd.com.br
Droga Raia: drogaraia.com.br
Pague Menos: paguemenos.com.br
Drogaria São Paulo: drogariasaopaulo.com.br
Drogarias Pacheco: drogariaspacheco.com.br
Drogaria Araujo: araujo.com.br
Ultrafarma: ultrafarma.com.br
Panvel: panvel.com
Venancio: drogariavenancio.com.br
Petz: petz.com.br
Cobasi: cobasi.com.br
Petlove: petlove.com.br
Sephora: sephora.com.br sephora.com
Avon: avon.com.br
Eudora: eudora.com.br
Quem Disse, Berenice?: quemdisseberenice.com.br
Beleza na Web: belezanaweb.com.br
Época Cosméticos: epocacosmeticos.com.br
Granado: granado.com.br
WePink: wepink.com.br
Growth: gsuplementos.com.br
Vivara: vivara.com.br
Pandora: pandora.net
Brastemp: brastemp.com.br
Consul: consul.com.br
Electrolux: electrolux.com.br
Dyson: dyson.com.br
Philco: philco.com.br
Britânia: britania.com.br
Tramontina: tramontina.com.br tramontina.com tramontina.cloud
Stanley: stanley1913.com.br stanley1913.com
JBL: jbl.com.br jbl.com
LG: lg.com
Intelbras: intelbras.com intelbras.com.br
Motorola: motorola.com.br motorola.com
Xiaomi: mi.com mibrasil.com.br xiaomi.com
Garmin: garmin.com
GoPro: gopro.com
New Balance: newbalance.com.br
Asics: asics.com.br
Mizuno: mizuno.com.br
Olympikus: olympikus.com.br
Puma: puma.com
Crocs: crocs.com.br
Oakley: oakley.com
Ray-Ban: ray-ban.com
Lacoste: lacoste.com
Under Armour: underarmour.com.br
Futfanatics: futfanatics.com.br
Farm Rio: farmrio.com.br
Reserva: usereserva.com
Insider: insiderstore.com.br
Gocase: gocase.com.br
Loccitane: loccitaneaubresil.com loccitane.com
McDonald's: mcdonalds.com.br
Burger King: burgerking.com.br
Coca-Cola: coca-cola.com.br coca-cola.com coca-cola-femsa.com.br
Nestlé: nestle.com.br receitasnestle.com.br nestle.com
Bauducco: bauducco.com.br
Heineken: heineken.com
Zé Delivery: ze.delivery
Outback: outback.com.br
Swift: swift.com.br
Nespresso: nespresso.com
Dolce Gusto: nescafe-dolcegusto.com.br
Ypê: ype.ind.br promocaoype.com.br
Azul: voeazul.com.br azulviagens.com.br azulfidelidade.com.br
GOL: voegol.com.br
Decolar: decolar.com
CVC: cvc.com.br
123milhas: 123milhas.com
MaxMilhas: maxmilhas.com.br
Buser: buser.com.br buser.io
ClickBus: clickbus.com.br
99: 99app.com
inDrive: indrive.com
Localiza: localiza.com
Movida: movida.com.br
Unidas: unidas.com.br
Webmotors: webmotors.com.br
Kavak: kavak.com
Copart: copart.com.br
Sodré Santoro: sodresantoro.com.br
Freitas Leiloeiro: freitasleiloeiro.com.br
Honda: honda.com.br consorcionacionalhonda.com.br bancohonda.com.br
Yamaha: yamaha-motor.com.br yamaha.com
Fiat: fiat.com.br fiat.com
Volkswagen: vw.com.br
Chevrolet: chevrolet.com.br
Hyundai: hyundai.com.br
Toyota: toyota.com.br
Beto Carrero: betocarrero.com.br
Beach Park: beachpark.com.br
Hopi Hari: hopihari.com.br
Total Express: totalexpress.com.br
J&T Express: jtexpress.com.br
DHL: dhl.com express.dhl
FedEx: fedex.com
Melhor Envio: melhorenvio.com.br
Lalamove: lalamove.com
Braspress: braspress.com
Oi: oi.com.br
Sky: sky.com.br skymais.com.br
Algar: algar.com.br algartelecom.com.br
Brisanet: brisanet.com.br brisanet.net.br
Starlink: starlink.com
Telegram: telegram.org t.me telegram.me telegra.ph
Discord: discord.com discord.gg discordapp.com
Kwai: kwai.com
LinkedIn: linkedin.com
Threads: threads.com threads.net
Tinder: tinder.com
Privacy: privacy.com.br
OnlyFans: onlyfans.com
Disney+: disneyplus.com
HBO Max: hbomax.com max.com
Prime Video: primevideo.com
Globoplay: globoplay.com globo.com
Crunchyroll: crunchyroll.com
Paramount+: paramountplus.com
Deezer: deezer.com
Steam: steampowered.com steamcommunity.com
Roblox: roblox.com
Epic Games: epicgames.com fortnite.com unrealengine.com
PlayStation: playstation.com sonyentertainmentnetwork.com
Xbox: xbox.com xboxlive.com
Nintendo: nintendo.com
Free Fire: garena.com freefiremobile.com ff.garena.com
Riot Games: riotgames.com leagueoflegends.com playvalorant.com
Minecraft: minecraft.net minecraft.wiki
ChatGPT: chatgpt.com openai.com
Canva: canva.com
Adobe: adobe.com
G1: g1.globo.com globo.com
Globo: globo.com
UOL: uol.com.br
R7: r7.com
SBT: sbt.com.br
Telesena: telesena.com.br
Viva Sorte: vivasorte.com.br
Neoenergia: neoenergia.com neoenergiabrasilia.com.br neoenergiapernambuco.com.br
Energisa: energisa.com.br
EDP: edp.com.br
Celesc: celesc.com.br
RGE: rge-rs.com.br
Copasa: copasa.com.br
Sanepar: sanepar.com.br
Saneago: saneago.com.br
Compesa: compesa.com.br
Embasa: embasa.ba.gov.br
Cagece: cagece.com.br
Corsan: corsan.com.br
Comgás: comgas.com.br
Naturgy: naturgy.com.br minhanaturgy.com.br
Ultragaz: ultragaz.com.br
Liquigás: copaenergia.com.br
Aegea: aegea.com.br aguasdorio.com.br
Petrobras: petrobras.com.br
Desenrola: gov.br
Pé-de-Meia: gov.br caixa.gov.br
CadÚnico: gov.br cadunico.rio
Enem: gov.br
Minha Casa Minha Vida: gov.br caixa.gov.br
Loterias Caixa: caixa.gov.br
Título de Eleitor: jus.br
MEI: gov.br
Carteira de Trabalho: gov.br
Poupatempo: gov.br
Concursos: gov.br
QuintoAndar: quintoandar.com.br
Zap Imóveis: zapimoveis.com.br
Viva Real: vivareal.com.br
Loft: loft.com.br
Ticketmaster: ticketmaster.com.br ticketmaster.com
Eventim: eventim.com.br
Sympla: sympla.com.br
Ingresso.com: ingresso.com
Ticket360: ticket360.com.br
Gupy: gupy.io
Catho: catho.com.br
InfoJobs: infojobs.com.br infojobs.net
Indeed: indeed.com
Vakinha: vakinha.com.br
Reclame Aqui: reclameaqui.com.br
Procon: gov.br
Nota Paulista: gov.br
Mondial: mondial.com.br emondial.com
`);

// Como a marca aparece dentro de um endereço falso.
// nome! acusa em qualquer lugar. nome sozinho, só se o resto for palavra de loja ou de isca. nome+ só junto de palavra de governo. nome@ é aplicativo: muita gente séria usa o nome.
export const APELIDO = abre(`
Correios: correios! sedex rastreiocorreio! correiorastre! correiobrasil! alfandega+
Receita Federal: receitafederal! receitacpf! cpfreceita! receitacnpj! receitairpf! receitagov! govreceita! receitafed! regularizacpf! regularizarcpf! regularizecpf! cpfregular! irpf+ restituicaoir!
Governo: govbr! acessogov! gov+
INSS: meuinss! dataprev! inss inss+
Detran: detran detran+ ipva+ cnhdigital cnhsocial cnhdobrasil cnh+ senatran licenciamento+
Banco Central: bancocentral! valoresareceber! registrato! bacen
Caixa: caixaeconomica! caixatem! bancocaixa! auxiliobrasil! bolsafamilia! caixa+
FGTS: saquefgts! fgts fgts+
Serasa: serasa! limpanome!
SPC: spcbrasil!
Itaú: bancoitau! itau
Bradesco: bradesco!
Santander: santander!
Banco do Brasil: bancodobrasil! bancobrasil! bbpontos! pontosbb! bbresgate! bbcliente! bbatendimento! bbseguro bb+
Nubank: nubank!
Banco Inter: bancointer!
C6 Bank: c6bank! bancoc6!
PicPay: picpay!
PagBank: pagbank! pagseguro!
Mercado Pago: mercadopago!
Mercado Livre: mercadolivre! mercadolibre!
Sicredi: sicredi
Sicoob: sicoob
Neon: banconeon!
Banco Pan: bancopan!
Will Bank: willbank!
Banrisul: banrisul
BMG: bancobmg!
BTG: btgpactual!
Safra: bancosafra!
Agibank: agibank!
Crefisa: crefisa!
Binance: binance!
Mercado Bitcoin: mercadobitcoin!
Coinbase: coinbase!
Foxbit: foxbit!
NovaDAX: novadax!
Bitso: bitso
Kraken: kraken
Bybit: bybit
OKX: okx
KuCoin: kucoin!
Crypto.com: cryptocom
MetaMask: metamask!
Trust Wallet: trustwallet!
Ledger: ledger
XP: xpinvestimentos! corretoraxp
Rico: ricocorretora! ricoinvestimentos!
Clear: clearcorretora!
Toro: toroinvestimentos!
Avenue: avenuesecurities!
Wise: wise
Nomad: nomadglobal!
B3: b3investidor
Livelo: livelo
Esfera: esferapontos! pontosesfera!
Dotz: dotz
Smiles: smiles
Amazon: amazon
Magalu: magalu! magazineluiza!
Shopee: shopee!
Shein: shein
AliExpress: aliexpress!
Americanas: americanas
Casas Bahia: casasbahia!
Carrefour: carrefour
Havan: havan
Havaianas: havaianas
O Boticário: boticario!
Natura: natura naturacosmeticos! naturabrasil
KaBuM: kabum
Netshoes: netshoes!
Samsung: samsung
OLX: olx
iFood: ifood
Uber: uber
Netflix: netflix!
Spotify: spotify@
Temu: temu
WhatsApp: whatsapp@
Instagram: instagram@
Facebook: facebook@
TikTok: tiktok@ vtiktok!
Google: google
Apple: appleid! icloud apple
Microsoft: microsoft
Vivo: vivofibra! vivo
Claro: clarotv! claro
TIM: timbrasil timfibra tim+
Enel: enelsp enel
Sabesp: sabesp
CPFL: cpfl
Cemig: cemig
Copel: copel
Equatorial: equatorialenergia! equatorial
Light: lightsa lightrio
Sem Parar: semparar! pedagiofreeflow! pedagio+ freeflow+
Veloe: veloe
ConectCar: conectcar!
Latam: latampass! latampassagens! latam
Booking: booking
Airbnb: airbnb
Jadlog: jadlog
Loggi: loggi
Gás do Povo: gasdopovo! valegas auxiliogas
Meu SUS Digital: conectesus! meususdigital! cartaosus!
Bolsa do Povo: bolsadopovo!
Zara: zara
Lego: legobrasil legostore
Philips: philips
BV: bancobv bvfinanceira
Daycoval: daycoval!
Creditas: creditas!
Simplic: simplic
SuperSim: supersim!
meutudo: meutudo
Facta: facta
Banco Original: bancooriginal!
Digio: digio
Banco Next: banconext
Banco Mercantil: bancomercantil!
BRB: bancobrb
Banestes: banestes!
Banpará: banpara!
Banco do Nordeste: bancodonordeste!
Cresol: cresol!
Unicred: unicred!
Ailos: ailos
Sofisa: sofisa
Stone: stonepagamentos maquininhastone
Ton: tonmaquininha maquininhaton
Cielo: cielomaquininha maquininhacielo cielopagamentos
Rede: userede! maquininharede
Getnet: getnet
SumUp: sumup
InfinitePay: infinitepay!
Asaas: asaas
RecargaPay: recargapay!
Méliuz: meliuz
PayPal: paypal
iti: itiitau
Porto: portoseguro portobank! seguroporto!
SulAmérica: sulamerica sulamericasaude!
Amil: amil
Bradesco Seguros: bradescoseguros!
Alelo: alelo cartaoalelo
Pluxee: pluxee
Ticket: ticketrestaurante ticketalimentacao
Tesouro Direto: tesourodireto!
Acordo Certo: acordocerto!
Quero Quitar: queroquitar!
Consumidor Positivo: consumidorpositivo!
Caixa Seguridade: caixaseguridade
Embracon: embracon
Cenprot: cenprot! pesquisaprotesto! protestonacional cartorioprotesto
Registro Civil: registrocivil certidaoonline
Cacau Show: cacaushow!
Renner: renner
Riachuelo: riachuelo
C&A: ceamodas lojascea
Centauro: centauro
Nike: nike
Adidas: adidas
Decathlon: decathlon
Leroy Merlin: leroymerlin!
Ponto: pontofrio
Fast Shop: fastshop!
Pichau: pichau
Terabyte: terabyte!
Dafiti: dafiti
Zattini: zattini
Hering: hering
Arezzo: arezzo
Melissa: melissa
Enjoei: enjoei
Marisa: lojasmarisa marisa
Pernambucanas: pernambucanas!
Lojas Torra: lojastorra!
Lojas CEM: lojascem!
Ferreira Costa: ferreiracosta!
MadeiraMadeira: madeiramadeira!
Mobly: mobly
Tok&Stok: tokstok!
Camicado: camicado
Kalunga: kalunga
Ri Happy: rihappy
Polishop: polishop!
Telhanorte: telhanorte!
Sodimac: sodimac
Oscar Calçados: oscarcalcados
Bemol: bemol
Gazin: gazin
Koerich: koerich
Novo Mundo: novomundo
Colombo: lojascolombo
Trocafone: trocafone!
iPlace: iplace
Assaí: assai
Atacadão: atacadao
Sam's Club: samsclub!
Pão de Açúcar: paodeacucar!
Supermercados Guanabara: supermercadosguanabara!
Mateus: grupomateus mateusmais
Drogasil: drogasil!
Droga Raia: drogaraia!
Pague Menos: paguemenos
Drogaria São Paulo: drogariasaopaulo!
Drogarias Pacheco: drogariaspacheco!
Drogaria Araujo: drogariaaraujo
Ultrafarma: ultrafarma!
Panvel: panvel
Venancio: venancio
Petz: petz
Cobasi: cobasi
Petlove: petlove
Sephora: sephora
Avon: avon
Eudora: eudora
Quem Disse, Berenice?: quemdisseberenice!
Beleza na Web: belezanaweb!
Época Cosméticos: epocacosmeticos!
Granado: granado
WePink: wepink
Growth: growthsuplementos gsuplementos
Vivara: vivara
Pandora: pandorajoias joiaspandora
Brastemp: brastemp!
Consul: consuleletro
Electrolux: electrolux!
Dyson: dyson
Philco: philco
Britânia: britania
Tramontina: tramontina
Stanley: stanley copostanley!
JBL: jbl
LG: lgbrasil lgstore
Intelbras: intelbras
Motorola: motorola
Xiaomi: xiaomi
Garmin: garmin
GoPro: gopro
New Balance: newbalance
Asics: asics
Mizuno: mizuno
Olympikus: olympikus
Puma: pumaoutlet pumabrasil
Crocs: crocs
Oakley: oakley
Ray-Ban: rayban
Lacoste: lacoste
Under Armour: underarmour
Futfanatics: futfanatics
Farm Rio: farmrio
Reserva: usereserva
Insider: insiderstore
Gocase: gocase
Loccitane: loccitane
McDonald's: mcdonalds! mcdonald mequi
Burger King: burgerking!
Coca-Cola: cocacola!
Nestlé: nestle
Bauducco: bauducco
Heineken: heineken
Zé Delivery: zedelivery
Outback: outback
Swift: swiftcarnes
Nespresso: nespresso
Dolce Gusto: dolcegusto
Ypê: ype
Azul: voeazul! azulviagens azullinhas azulpassagens
GOL: voegol! golsmiles golpassagens
Decolar: decolar
CVC: cvc
123milhas: 123milhas!
MaxMilhas: maxmilhas!
Buser: buser
ClickBus: clickbus!
99: 99app 99pay noventaenove
inDrive: indrive
Localiza: localizarentacar localizaseminovos
Movida: movidaseminovos movidaaluguel
Unidas: unidasaluguel unidasseminovos
Webmotors: webmotors!
Kavak: kavak
Copart: copart
Sodré Santoro: sodresantoro!
Freitas Leiloeiro: freitasleiloeiro!
Honda: hondaconsorcio consorciohonda! hondabrasil
Yamaha: yamaha
Fiat: fiatbrasil
Volkswagen: volkswagen vwbrasil
Chevrolet: chevrolet
Hyundai: hyundai
Toyota: toyota
Beto Carrero: betocarrero!
Beach Park: beachpark!
Hopi Hari: hopihari!
Total Express: totalexpress!
J&T Express: jtexpress! jetexpress
DHL: dhl
FedEx: fedex
Melhor Envio: melhorenvio!
Lalamove: lalamove!
Braspress: braspress
Oi: oifibra oivelox
Sky: skytv skymais
Algar: algar
Brisanet: brisanet!
Starlink: starlink!
Telegram: telegram@
Discord: discord@
Kwai: kwai@
LinkedIn: linkedin@
Tinder: tinder@
Disney+: disneyplus!
HBO Max: hbomax!
Prime Video: primevideo!
Globoplay: globoplay!
Crunchyroll: crunchyroll!
Paramount+: paramountplus
Deezer: deezer
Steam: steamcommunity! steampowered! steamgift
Roblox: roblox@
Epic Games: epicgames
PlayStation: playstation!
Xbox: xbox
Nintendo: nintendo
Free Fire: freefire@ garena@ diamantesff! rewardsff!
Riot Games: riotgames
Minecraft: minecraft@
ChatGPT: chatgpt! openai!
Canva: canvapro
Adobe: adobe
G1: g1noticias g1globo g1news globog1
Globo: globonoticias globonews redeglobo
UOL: uolnoticias uolnews
R7: r7noticias
SBT: sbtnoticias
Telesena: telesena!
Viva Sorte: vivasorte!
Neoenergia: neoenergia!
Energisa: energisa!
EDP: edpsp edpes edpbrasil
Celesc: celesc
RGE: rgesul
Copasa: copasa!
Sanepar: sanepar!
Saneago: saneago
Compesa: compesa
Embasa: embasa
Cagece: cagece
Corsan: corsan
Comgás: comgas
Naturgy: naturgy
Ultragaz: ultragaz
Liquigás: liquigas
Aegea: aguasdorio!
Petrobras: petrobras
Desenrola: desenrolabrasil! desenrolagov! desenrolacpf! desenrolaserasa! serasadesenrola! desenrola+
Pé-de-Meia: pedemeia!
CadÚnico: cadunico! cadastrounico!
Enem: inscricaoenem! eneminscricao! enemgov! govenem! inepenem! enempagamento! pagamentoenem! taxaenem! enemtaxa! boletoenem! enemboleto!
Minha Casa Minha Vida: minhacasaminhavida!
Loterias Caixa: loteriascaixa! loteriasonline! megadavirada! megasena lotofacil
Título de Eleitor: tituloeleitor! titulodeeleitor! tituloeleitoral!
MEI: dasmei portalmei meidas empresasnegocios
Carteira de Trabalho: carteiradetrabalho! ctpsdigital!
Poupatempo: gov.br
QuintoAndar: quintoandar!
Zap Imóveis: zapimoveis
Viva Real: vivareal
Loft: loftimoveis
Ticketmaster: ticketmaster!
Eventim: eventim
Sympla: sympla
Ingresso.com: ingressocom
Ticket360: ticket360
Gupy: gupy
Catho: catho
InfoJobs: infojobs
Indeed: indeed
Vakinha: vakinha
Reclame Aqui: reclameaqui!
Procon: procon
Nota Paulista: gov.br
Mondial: mondialeletro lojamondial
`);

// Sites sérios sem marca pra imitar: jornal, faculdade, loja, serviço.
export const CONHECIDO = new Set(`
imovelweb.com.br icarros.com.br menudino.com goomer.app anota.ai eventbrite.com.br eventbrite.com doctoralia.com.br hotmart.com udemy.com coursera.org duolingo.com tripadvisor.com.br tripadvisor.com hoteis.com trivago.com.br
skyscanner.com.br blablacar.com.br waze.com strava.com imdb.com adorocinema.com twitch.tv extra.com.br dell.com lenovo.com estantevirtual.com.br unimed.com.br hapvida.com.br einstein.br fleury.com.br fgv.br cebraspe.org.br
vunesp.com.br sescsp.org.br tudogostoso.com.br cifraclub.com.br letras.mus.br bibliaonline.com.br jw.org medium.com substack.com trello.com slack.com figma.com calendly.com typeform.com surveymonkey.com zoom.com lattes.cnpq.br
scielo.br poder360.com.br veja.abril.com.br abril.com.br olhardigital.com.br tecmundo.com.br canaltech.com.br ge.globo.com lance.com.br espn.com.br gazetadopovo.com.br correiobraziliense.com.br em.com.br nsctotal.com.br
jovempan.com.br agenciabrasil.ebc.com.br ebc.com.br piaui.folha.uol.com.br theintercept.com aosfatos.org lupa.uol.com.br boatos.org mozilla.org wordpress.org stackoverflow.com python.org infomoney.com.br valor.globo.com exame.com
investing.com br.investing.com tradingview.com coinmarketcap.com coingecko.com cointelegraph.com.br portaldobitcoin.uol.com.br livecoins.com.br vagas.com.br br.indeed.com trabalhabrasil.com.br 99jobs.com ciee.org.br terra.com.br
estadao.com.br folha.uol.com.br cnnbrasil.com.br metropoles.com band.uol.com.br bbc.com wikipedia.org github.com zoom.us x.com twitter.com pinterest.com notion.so dropbox.com wetransfer.com claude.ai anthropic.com sebrae.com.br
senac.br senai.br usp.br unicamp.br ufmg.br ufrj.br agazeta.com.br altotieteweb.com.br atribuna.com.br bandab.com.br bnews.com.br brasil247.com campograndenews.com.br caras.com.br cartacapital.com.br correio24horas.com.br
diariodocentrodomundo.com.br diariodolitoral.com.br gazetasp.com.br iclnoticias.com.br ig.com.br istoedinheiro.com.br itatiaia.com.br jornaldacidadeonline.com.br midiamax.com.br ndmais.com.br oantagonista.com.br omelete.com.br
otempo.com.br ovicio.com.br purepeople.com.br revistaforum.com.br revistaoeste.com techtudo.com.br tudocelular.com verdesmares.com.br portaldozacarias.com.br clicrbs.com.br abcmais.com acidadeon.com acordacidade.com.br
adrenaline.com.br aquinoticias.com arede.info atarde.com.br aventurasnahistoria.com.br bahianoticias.com.br band.com.br bemparana.com.br brasildefato.com.br brasilparalelo.com.br catracalivre.com.br catve.com cgn.inf.br
cidadeverde.com cinepop.com.br cm7brasil.com conjur.com.br contabeis.com.br correiodopovo.com.br dgabc.com.br diariodopoder.com.br diariodorio.com diariodotransporte.com.br dol.com.br elle.com.br engeplus.com.br f1mania.net
folhabv.com.br folhamax.com folhape.com.br folhavitoria.com.br forbes.com.br gazetaesportiva.com gazetaweb.com gaz.com.br gmconline.com.br grandepremio.com hardmob.com.br ibahia.com imirante.com investnews.com.br
jornalcruzeiro.com.br jornalopcao.com.br leouve.com.br maringa.com melhoresdestinos.com.br metsul.com midianews.com.br migalhas.com.br moneytimes.com.br neofeed.com.br netflu.com.br noticiasagricolas.com.br noticiasaominuto.com.br
noticiasautomotivas.com.br noataque.com.br olhardireto.com.br oliberal.com opopular.com.br opovo.com.br patoshoje.com.br portal6.com.br portalcambe.com.br portaldoholanda.com.br radar.news revistabula.com rollingstone.com.br
rondoniaovivo.com sociedademilitar.com.br sonoticiaboa.com.br tecnoblog.net temporealrj.com terceiroz.com tnh1.com.br tribunadejundiai.com.br tribunadepetropolis.com.br tribunadonorte.com.br tribunapr.com.br uai.com.br
xataka.com.br canalrural.com.br comprerural.com agrolink.com.br acheconcursos.com.br jcconcursos.com.br cnn.com theguardian.com nytimes.com reuters.com fieltorcedor.com.br flamengo.com.br flashscore.com.br fogaonet.com
meutimao.com.br netvasco.com.br ogol.com.br placardefutebol.com.br sofascore.com supervasco.com transfermarkt.com.br goal.com colunadofla.com palmeiras.com.br cbf.com.br nba.com ufc.com.br atptour.com futebolinterior.com.br
tenisnews.com.br surfguru.com.br liquipedia.net chess.com lichess.org alura.com.br anhanguera.com atlasedu.com.br avaeduc.com.br colaboraread.com.br concursosfcc.com.br concursosnobrasil.com descomplica.com.br escolagames.com.br
estacio.br estrategia.com estrategiaconcursos.com.br grancursosonline.com.br ibamsp-concursos.org.br ifrs.edu.br jusbrasil.com.br escavador.com matific.com mit.edu pciconcursos.com.br pensador.com qconcursos.com querobolsa.com.br
quizur.com somatematica.com.br tecconcursos.com.br todamateria.com.br tuasaude.com tudosaladeaula.com ufpb.br ufrn.br ufsc.br unicesumar.edu.br uninter.com unip.br uniube.br univesp.br wattpad.com wordwall.net academia.edu
brainly.com.br bibliaon.com cancaonova.com cederj.edu.br cefetmg.br cesgranrio.org.br cruzeirodosul.edu.br cruzeirodosulvirtual.com.br dicio.com.br dicionariodenomesproprios.com.br direito2.com.br buscadordizerodireito.com.br
educacaoadventista.org.br educamaisbrasil.com.br embrapa.br fapesp.br faveni.edu.br fipe.org.br fundatec.org.br furb.br fuvest.br geekie.com.br ifam.edu.br ifb.edu.br ifba.edu.br ifbaiano.edu.br ifc.edu.br ifes.edu.br
iffarroupilha.edu.br ifg.edu.br ifgoiano.edu.br ifma.edu.br ifmg.edu.br ifmt.edu.br ifpa.edu.br ifpb.edu.br ifpi.edu.br ifpr.edu.br ifrn.edu.br ifsc.edu.br ifsp.edu.br ifsudestemg.edu.br ifsuldeminas.edu.br institutoaocp.org.br
instructure.com khanacademy.org mackenzie.br metodista.br microlins.com.br multivix.edu.br nih.gov overleaf.com padlet.com passeidireto.com plurall.net pucminas.br pucrs.br quadrix.org.br recantodasletras.com.br researchgate.net
sae.digital sciencedirect.com sinonimos.com.br studocu.com uece.br uema.br uepb.edu.br uerj.br uern.br uespi.br ufabc.edu.br ufal.br ufam.edu.br ufba.br ufc.br ufcg.edu.br ufersa.edu.br ufg.br ufma.br ufms.br ufpa.br ufpe.br
ufpi.br ufpr.br ufra.edu.br ufrb.edu.br ufrgs.br ufrpe.br ufs.br ufscar.br ufsj.edu.br ufsm.br unb.br unemat.br unesp.br uniasselvi.com.br unifacs.br unifei.edu.br unila.edu.br uninassau.edu.br uninga.br uninove.br unisa.br
unoesc.edu.br unoeste.br unopar.br unopar.com.br kahoot.it colegiodante.com.br cnpq.br qedu.org.br ciebe.com.br certificacaotecnica.com.br portaleduca.com.br estudarfora.org.br englishcentral.com preply.com consultaremedios.com.br
drogal.com.br iclinic.com.br dasa.com.br drconsulta.com grupofleury.com.br genera.com.br hermespardini.com.br sabin.com.br rededorsaoluiz.com.br unimed.coop.br centralnacionalunimed.com.br segurosunimed.com.br unimedbelem.com.br
unimedcampinas.com.br unimedcuiaba.coop.br unimedfortaleza.com.br unimedgoiania.coop.br unimedguarulhos.coop.br unimedjf.coop.br unimedjp.com.br unimeduberaba.com.br unimedsc.com.br portalconectasaude.com.br humanasaude.com.br
cassi.com.br postalsaudeservicos.com.br saudepetrobras.com.br cartaodetodos.com.br cfm.org.br memed.com.br msdmanuals.com minhavida.com.br novocare.com.br invisalign.com farmaciasnissei.com.br farmaciaindiana.com.br
drogariaminasbrasil.com.br saojoaofarmacias.com.br lojasrede.com.br precopopular.com.br oficialfarma.com.br amorsaude.com.br gympass.com wellhub.com smartfit.com.br totalpass.com healthline.com mayoclinic.org who.int clicksign.com
autentique.com.br docusign.com contaazul.com omie.com.br nibo.com.br bling.com.br olist.com tiny.com.br contabilizei.com.br econodata.com.br casadosdados.com.br cnpj.biz registro.br locaweb.com.br hostinger.com kinghost.com.br
nic.br statusinvest.com.br investidor10.com.br suno.com fundamentus.com.br openfinancebrasil.org.br abrtelecom.com.br flashapp.com.br caju.com.br hubspot.com rdstation.com.br zendesk.com salesforce.com sapsf.com successfactors.com
service-now.com totvs.app thomsonreuters.com solides.com.br feedz.com.br pontomais.com.br secullum.com.br iugu.com celcoin.com.br dlocal.com stripe.com kiwify.com kiwify.com.br payt.com.br adp.com zapsign.com.br superlogica.net
jurosbaixos.com.br finanzero.com.br bompracredito.com.br mobills.com.br tokiomarine.com.br hdi.com.br allianznet.com.br zurich.com.br yelumseguros.com.br youse.com.br e-notariado.org.br ridigital.org.br rtdbrasil.org.br
oabsp.org.br creasp.org.br weg.net consorcioservopa.com.br ademicon.com.br portaldecompraspublicas.com.br bllcompras.com bnccompras.com licitanet.com.br sebraesp.com.br sesisp.org.br sestsenat.org.br sesc.com.br nube.com.br
empregos.com.br empregare.com bne.com.br glassdoor.com.br jooble.org jobsora.com workana.com 99freelas.com.br getninjas.com.br riovagas.com.br empregacampinas.com.br buscape.com.br zoom.com.br pelando.com.br promobit.com.br
cuponomia.com.br cupomvalido.com.br comprasparaguai.com.br ebay.com etsy.com farfetch.com lojadomecanico.com.br madesa.com pneustore.com.br pneufree.com.br santalolla.com.br elo7.com.br bestbuy.com made-in-china.com
autozone.com.br mercadocar.com.br obramax.com.br cassol.com.br casaevideo.com.br portaldadrogaria.com.br angeloni.com.br zaffari.com.br tauste.com.br anacapri.com.br aramis.com.br artwalk.com.br authenticfeet.com.br
bagaggio.com.br calvinklein.com.br chicorei.com chillibeans.com.br colcci.com.br colchoesemma.com.br constance.com.br converse.com.br corello.com.br cottonon.com creamy.com.br deca.com.br dengo.com.br dentalcremer.com.br
dentalspeed.com dudalina.com.br fila.com.br flexform.com.br frigelar.com.br giulianaflores.com.br gregory.com.br hinode.com.br hopeoficial.com.br jorgebischoff.com.br kenner.com.br karsten.com.br lecreuset.com.br lepostiche.com.br
leveros.com.br levi.com.br liveoficial.com.br livup.com.br lojaadcos.com.br lojagrendene.com.br lupo.com.br luuna.com.br maccosmetics.com.br malwee.com.br maxtitanium.com.br megaeletronicos.com midea.com.br miess.com.br
minimalclub.com.br multilaser.com.br multi.com.br nestlefamilynes.com.br oqvestir.com.br ortobom.com.br oster.com.br pampili.com.br piccadilly.com.br posthaus.com.br principiaskin.com privalia.com rovitex.com.br
rubyrosemaquiagem.com.br sadia.com.br sallve.com.br salonline.com.br shop2gether.com.br shoulder.com.br simpleorganic.com.br skinceuticals.com.br stihl.com.br suvinil.com.br swarovski.com.br tambasa.com technos.com.br
trocafy.com.br tupperware.com.br usaflex.com.br webcontinental.com.br westwing.com.br wurthdobrasil.com.br xbz.com.br zelo.com.br vans.com.br doterra.com marykayintouch.com.br mantecorpskincare.com.br essentialnutrition.com.br
darklabsuplementos.com.br ricardoeletro.com.br estrela.com.br livrariadavila.com.br martinsfontespaulista.com.br travessa.com.br amigosecreto.com.br drawnames.com.br chezcathy.com bobs.com.br habibs.com.br subway.com
pizzahut.com.br dominos.com.br giraffas.com.br starbucks.com.br receiteria.com.br tudoreceitas.com receitatodahora.com.br panelinha.com.br comidinhasdochef.com guiadacozinha.com.br cookpad.com saboresajinomoto.com.br didi-food.com
mybees.com.br compra-agora.com chavesnamao.com.br dfimoveis.com.br netimoveis.com remax.com.br mrv.com.br casar.com brcondos.com.br leilaoimovel.com.br portalzuk.com.br superbid.net mobiauto.com.br autoconf.com.br
carrosnaserra.com.br carrosp.com.br carrosnaweb.com.br shopcar.com.br seminovos.com.br placafipe.com.br autoracing.com.br nissan.com.br jeep.com.br ford.com.br citroen.com.br peugeot.com.br renault.com.br byd.com jetourbr.com
gwmmotors.com.br geelybrasil.com.br leapmotor.com.br omodajaecoo.com.br bmw.com.br mercedes-benz.com.br volvocars.com caoachery.com.br kia.com.br mitsubishimotors.com.br shineray.com.br mottu.com.br chg.com.br stellantis.com
climatempo.com.br accuweather.com weather.com meteored.com.br climaeradar.com.br windy.com windguru.cz kayak.com.br expedia.com.br momondo.com.br hilton.com accor.com omnibees.com getyourguide.com rentcars.com rome2rio.com
flightaware.com moovitapp.com queropassagem.com.br deonibus.com buson.com.br onibus.online aguiabranca.com.br autoviacao1001.com.br gontijo.com.br viacaocometa.com.br eucatur.com.br flytap.com aerolineas.com.ar costacruzeiros.com
msccruzeiros.com.br todeferias.com.br ticketsports.com.br ingresse.com guicheweb.com.br bilheteriadigital.com clubedoingresso.com eleventickets.com uhuu.com cinemark.com.br cinepolis.com.br cinearaujo.com.br feverup.com
even3.com.br doity.com.br sorteador.com.br sorteonline.com.br brinks.com.br sptrans.com.br metrocptm.com.br riocardmais.com.br melhorrastreio.com.br muambator.com.br linketrack.com superfrete.com frenet.com.br azullogistica.com.br
anjunexpress.com duckduckgo.com yahoo.com ilovepdf.com smallpdf.com pdf24.org invertexto.com 4devs.com.br calculoexato.com.br fast.com speedtest.net minhaconexao.com.br downdetector.com.br archive.org curseforge.com crazygames.com
friv.com poki.com jogos360.com.br clickjogos.com.br rachacuca.com.br geoguessr.com gartic.io garticphone.com habbo.com.br tibia.com supercell.com ea.com ubisoft.com rockstargames.com nuuvem.com hype.games recargajogo.com.br
gamersclub.com.br hltv.org nexusmods.com itch.io letterboxd.com filmow.com last.fm soundcloud.com cifras.com.br bananacifras.com letras.com genius.com suamusica.com.br radios.com.br radiosaovivo.net tudoradio.com deviantart.com
behance.net dribbble.com flaticon.com freepik.com istockphoto.com shutterstock.com gettyimages.com.br pexels.com pixabay.com unsplash.com dafont.com scribd.com slideshare.net reddit.com quora.com tumblr.com character.ai
deepseek.com grok.com elevenlabs.io gamma.app remove.bg capcut.com asus.com hp.com epson.com.br acer.com nvidia.com amd.com intel.com logitech.com kingston.com oficinadanet.com.br androidauthority.com atlassian.com gitlab.com
netlify.com cloudflare.com digitalocean.com mediafire.com mega.nz pluto.tv viki.com dailymotion.com vimeo.com kick.com spiritfanfiction.com goodreads.com myanimelist.net archiveofourown.org fandom.com wikimedia.org wiktionary.org
namemc.com aternos.org modrinth.com familysearch.org churchofjesuschrist.org bible.com biblegateway.com padrepauloricardo.org horoscopovirtual.com.br joaobidu.com.br personare.com.br astro.com fragrantica.com.br ligamagic.com.br
panini.com.br anydesk.com teamviewer.com brave.com opera.com avast.com kaspersky.com.br norton.com malwarebytes.com virustotal.com change.org diariomunicipal.com.br votaenfermagem.org.br bibliotecacatolica.com.br
doutoresdaalegria.org.br apaebrasil.org.br redcross.org unicef.org msf.org.br wwf.org.br greenpeace.org aacd.org.br graacc.org.br cvv.org.br safernet.org.br cert.br idec.org.br proteste.org.br febraban.org.br anbima.com.br
abecs.org.br susep.gov.br prefeitura.rio carioca.rio sei.rio grupodewhatsapp.com pedagiodigital.com uniswap.org etherscan.io bscscan.com mexc.com gate.io htx.com bitget.com blockchain.com phantom.app phantom.com opensea.io
pancakeswap.finance solscan.io bitfinex.com gemini.com bitstamp.net etoro.com cointelegraph.com coindesk.com cryptobubbles.net dexscreener.com trezor.io exodus.com electrum.org bitcoin.org ethereum.org solana.com
polygon.technology tether.to circle.com freefiremania.com.br telegram.im correiodoestado.com.br portalcorreio.com.br correiosudoeste.com.br correiodecarajas.com.br radarmineracao.com.br hostgator.com.br uolhost.uol.com.br
umbler.com nuvemshop.com.br tray.com.br lojaintegrada.com.br yampi.com.br wix.com wordpress.com shopify.com squarespace.com linktr.ee
`.trim().split(/\s+/));
