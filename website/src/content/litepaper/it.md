---
title: "PEOPLE Blockchain — documento sintetico"
description: "La blockchain dove ogni utente è una persona verificata. Posseduta da persone, non da VC."
slug: /documento sintetico
version: "1.0"
date: 2026-10
status: public-draft
---

# PEOPLE Blockchain — documento sintetico

> **La blockchain dove ogni utente è una persona verificata.**
> **Posseduta da persone, non da VC.**

*v1.0 · Ottobre 2026 · I numeri sono preliminari e soggetti a governanza comunitaria. Niente in questo documento è una promessa di reddito.*

---

## In breve

| | |
|---|---|
| Fornitura | **1.000.000.000 PPL**, fissa |
| Ogni token lanciato | **10% garantito** al lancio (fino al **27%** totale con resto della curva) della fornitura va al fondo comunitario di quel token |
| Commissioni di rete bruciate | **0%** — ogni commissione è condivisa |
| Chi guadagna ricompense | **Persone verificate** (Telegram con numero di telefono o Human Passport) |
| Finanziamento | **Autofinanziato.** Nessun VC. Nessuna allocazione agli investitori. |
| Rete oggi | PEOPLE Mainnet Beta — Cosmos EVM, id. catena `people_97401-1` / EVM `97401` |

---

## 1. Il problema

**La cripto è stata costruita per gli insider.** La maggior parte delle chain assume che tu possa leggere il codice, gestire frasi seed e riconoscere una truffa autonomamente.

**I bot ottengono le ricompense.** Gli lancio aereo e i programmi di ricompensa sono coltivati da script e account falsi. Le persone reali ottengono una frazione.

**I lanci favoriscono le balene.** I round privati e le allocazioni insider significano che la comunità spesso arriva per ultima e paga il prezzo più alto.

## 2. La nostra risposta

**Una blockchain per persone ordinarie.** Un telefono o un browser è sufficiente. Lancia un token, conia carte club o raccogli fondi per un'idea — con un modulo, non con il codice.

**Persone verificate, non bot.** Le ricompense vanno ad account che hanno superato un controllo umano gratuito. Una persona, un account. Solo l'iscrizione non guadagna nulla.

**Il 10% di ogni nuovo token va al fondo comunitario — garantito.** Al lancio, il creatore può anche inviare il resto invenduto sulla curva (fino a ~17%) al fondo invece di bruciarlo — fino al 27% in totale. Integrato nel protocollo, non promesso in un post. Il fondo è governato dal blocco temporale PEOPLE e pagato alle persone verificate nel tempo, non all'istante; non è una promessa di rendimento. Non si mescola mai con le commissioni di rete.

---

## 3. Prodotto

Quello che puoi fare senza codice:

| Strumento | Cosa fa | Stato |
|---|---|---|
| **Token senza codice** | Nome, simbolo, immagine, fornitura. Il token entra in live sulla sua curva di prezzo; il primo scambio fissa il prezzo. Il 10% della fornitura va al fondo comunitario del token al lancio (fino a ~17% in più dal resto invenduto sulla curva se il creatore lo sceglie); la quota del creatore si accumula in 180 giorni. | Live on PEOPLE Mainnet Beta |
| **Carte club NFT** | Carte di iscrizione per un club, un caffè o una comunità — una per membro, con un'immagine che carichi o generi. | Live on PEOPLE Mainnet Beta |
| **Raccolta fondi** | Raccogli supporto per un progetto con modelli di contratti revisionati: escrow, sblocco graduale, voto ponderato per token. La tua comunità acquista sulla curva, quindi la domanda fissa il prezzo — non un round privato. | Live on PEOPLE Mainnet Beta |
| **Contratti AI** | Descrivi un contratto intelligente a parole. Viene assemblato da modelli OpenZeppelin e vedi il risultato prima di distribuirlo. | Live on PEOPLE Mainnet Beta |
| **Agenti AI comunitari** | Agenti che lavorano per un gruppo: un portafoglio comunitario basato su Safe con limiti di spesa, lista consentita e un blocco di emergenza. I parametri cambiano solo per voto del token; ogni azione è visibile nell'esploratore. | PEOPLE Mainnet Beta: 1 agente comunitario attivo |

---

## 4. Tecnologia

**Cosmos EVM.** People funziona su uno stack Cosmos EVM: contratti intelligenti compatibili con Ethereum e indirizzi 0x su una chain Cosmos.

| Parametro | Valore |
|---|---|
| Id chain Cosmos | `people_97401-1` |
| Id chain EVM | `97401` |
| Moneta nativa | PPL (denom base `appl`, 18 decimali) |
| Prefisso indirizzo | `people1…` (e lo stesso account come `0x…` in EVM) |
| Stato della rete | PEOPLE Mainnet Beta attiva; PEOPLE Mainnet Beta ha aperto il 10 dicembre 2026 |

**Validatori.** I validatori gestiscono la rete e vengono pagati dal fondo pre-allocato dei validatori più il 30% di ogni commissione di rete. I validatori PEOPLE Mainnet Beta funzionano solo per il test; l'apertura della validazione e dello delega al pubblico è una fase successiva della roadmap.

**Verifica — un controllo che sei una persona.** Gratuito, fatto una volta:

- **Livello 1 — Telegram:** condividi il tuo numero di telefono una volta nel nostro bot Telegram. Un numero per fondatore. Guadagna il 50% dei punti base.
- **Livello 2 — Human Passport:** verifica con Human Passport. Guadagna il 100% dei punti base.
- **Nessuna verifica, nessun punto.** Nessun punto fondatore su PEOPLE Mainnet Beta e nessuna ricompensa PPL personale su rete principale senza di essa.

---

## 5. Tokenomics

**Fornitura fissa: 1.000.000.000 PPL.** Anni 1–4: inflazione 0%. Dal quinto anno, qualsiasi nuova emissione è limitata a 2% all'anno e solo per voto comunitario.

### Allocazione genesis

| Bucket | Quota | PPL |
|---|---:|---:|
| Community & rewards | 35% | 350.000.000 |
| Validators & delega | 20% | 200.000.000 |
| Team & founders | 15% | 150.000.000 |
| Ecosystem treasury (DAO) | 15% | 150.000.000 |
| Community sale | 10% | 100.000.000 |
| Liquidity | 5% | 50.000.000 |

- **Sblocco graduale team e fondatori (15% della fornitura):** 0% al lancio, carenza di 6 mesi, poi 18 mesi lineari (24 mesi totali).
- **Nessun bucket per investitori.** Non c'è nessuna allocazione VC o round privato.
- **Le ricompense provengono da fondi esistenti.** Fondatori, incentivo, ambasciatori e lancio aereo vengono pagati solo dal bucket Community & rewards. Non vengono coniate nuove monete per loro.

### Divisione commissioni di rete

Ogni commissione di protocollo, incluse le commissioni frazionarie, viene divisa nello stesso modo:

| Destinatario | Quota |
|---|---:|
| Validators | 30% |
| Fondo comunitario | 25% |
| Treasury | 20% |
| Liquidity | 10% |
| Fondo Growth | 15% |
| Bruciato | 0% |

**Buyback.** Le quote del tesoro (20%) e della liquidità (10%) vengono utilizzate per i buyback pubblici di PPL. Niente viene bruciato per fingere scarsità — le commissioni tornano alla rete e alle sue persone.

**Commissione di lancio token.** Attiva sulla PEOPLE Mainnet Beta: le factory distribuite applicano ancora una commissione fissa in PPL — 1,045005 PPL per lanciare un token e 2,925 PPL per coniare un NFT. Il piano approvato è un importo fisso di **5 USD per il lancio di un token e 10 USD per il mint di un NFT**, pagabile in PPL, USDT o USDC, con uno sconto del 20% pagando in PPL a un prezzo TWAP. L'opzione stablecoin e lo sconto TWAP non sono ancora nel codice distribuito. Il 100% delle commissioni di lancio va al riacquisto pubblico di PPL, e il PPL riacquistato viene diviso 30/25/20/10/15 dal multifirma del tesoro, come ogni altro riacquisto.

---

## 6. Un milione di fondatori

**Sii uno dei primi milioni di persone verificate.** Ottieni un numero fondatore, invita amici e guadagna punti quando *loro* fanno cose reali sulla rete.

**I punti provengono da azioni reali, non da iscrizioni.** Guadagni punti di invito solo dopo che il tuo invitato si è verificato, ha creato un portafoglio e ha eseguito almeno un'azione PEOPLE Mainnet Beta reale (scambio, fondo di liquidità, NFT mint, lancio di token o voto sulla governanza). Solo l'iscrizione = 0.

**Come i punti diventano PPL:**

> **PPL per punto = fondo stagionale ÷ tutti i punti guadagnati nella stagione**

- **Fondo stagione 1:** 6.000.000 PPL, pagati dal fondo Un milione di fondatori esistente. Nessuna moneta nuova. Quando il fondo è vuoto, il programma si ferma.
- **Pagamento:** 10% in una volta, i restanti 90% in fette uguali settimanali per 52 settimane.
- **Anti-farming:** due livelli di invito solo, un limite per stagione sugli invitati attivi e clawback dei punti da account contrassegnati come bot.

*Preliminare. I punti, il tasso PPL-per-punto e il budget di stagione possono cambiare prima del rete principale. Non una promessa di reddito.*

---

## 7. Roadmap

| Fase | Cosa succede | Gate |
|---|---|---|
| **Stagione 0 — PEOPLE Mainnet Beta** | Portafogli, verifica, lanci di token, carte NFT, scambio, punti Un milione di fondatori. | Ora |
| **PEOPLE Mainnet Beta + vendita PPL** | PEOPLE Mainnet Beta ha aperto il 10 dicembre 2026: paghi in USDC o USDT su Base (PplCurveHub) e i PPL vengono accreditati subito su PEOPLE Mainnet Beta. Parametri pubblicati (curva esponenziale da **$0.005** per PPL, fino a **100M PPL** sulla curva, graduazione a **$4M**) su `/buy`. I trasferimenti tra persone aprono dopo circa 1.000 partecipanti verificati. | 10 dicembre 2026 · PplCurveHub su Base e multifirma ricevente pubblicati |
| **Delega e validatori** | Delega e partecipazione dei validatori si aprono oltre il progetto. | Dopo rete principale |

Nessuna data è promessa. Ogni fase inizia quando il suo gate è soddisfatto.

---

## 8. Team & finanziamento

- **Anonimo per scelta.** Un piccolo team. Pubblichiamo lavoro, codice e regole, non volti.
- **Autofinanziato.** Nessun denaro VC. Nessuna allocazione agli investitori. Nessun round privato.
- **Stesse regole per tutti.** Il sblocco graduale del team è: 0% al lancio, carenza di 6 mesi, poi 18 mesi lineari (24 mesi totali). Non c'è nessuna riga team nella divisione delle commissioni di rete.

---

## 9. Sicurezza


- Esaminato da modelli di IA: Claude Opus 5.5, GPT Astra, Fable 5.1, Gemini Argon (eseguiti dal team del progetto). Non è un audit di sicurezza. Non è ancora stato fatto alcun audit esterno. Bug incentivo on every page.
- **Multifirma.** Tesoreria delle commissioni di rete: un multifirma 2 su 3 sulla rete PEOPLE. Proventi della vendita: il multifirma del progetto su Base; indirizzo e soglia di firme vengono pubblicati prima dell’apertura della vendita.
- **Indirizzi pubblicati.** Il contratto di vendita e il multifirma ricevente vengono pubblicati prima dell’apertura della vendita; i contratti di sblocco graduale e di blocco LP al lancio completo della rete. Nessun segnaposto.
- **Difesa dai bot.** Verifica umana, limiti per dispositivo e per IP, limiti di punti giornalieri e clawback dei bot.
- **Building block provati.** I contratti senza codice vengono assemblati da modelli OpenZeppelin.

---

## 10. Rischi & disprelievoer

- **Nessuna promessa di reddito.** PPL, punti e ricompense non sono un prodotto di investimento. Nulla qui promette profitto, rendimento o ritorni.
- **I prezzi possono andare a zero.** I prezzi dei token possono salire, scendere o andare a zero.
- **La PEOPLE Mainnet Beta non è la rete principale.** I token e i saldi PEOPLE Mainnet Beta non hanno valore. I punti sono un record di attività, non una garanzia di pagamento.
- **Tutto è preliminare.** I numeri, gli orari e le regole possono cambiare prima del rete principale e sono soggetti a governanza comunitaria.
- **Rischio tecnologico.** Il software può avere bug. Un audit riduce il rischio; non lo elimina.
- **Regolazione.** Le regole variano per paese e possono cambiare. I parametri di vendita PPL sono su `/buy` (curva da **$0.005** per PPL); gli acquisti restano disattivati finché l'hub non è deployato. Per acquistare serve una verifica umana gratuita e una tantum (Telegram o Human Passport); non vengono raccolti documenti di identità (KYC).
- **Fai la tua ricerca.** Questo documento sintetico è informazione, non consiglio finanziario, legale o fiscale.

---

## Come siamo diversi

Solo fatti pubblici verificabili su altre reti. Fonti di seguito.

| | Ethereum | Solana | People |
|---|---|---|---|
| Commissioni bruciate | La commissione base è bruciata ¹ | Il 50% della commissione base è bruciato ² | **0% bruciato** |
| Chi riceve le commissioni | I validatori ottengono la commissione prioritaria (mancia) ¹ | I validatori ottengono il 50% della commissione base e il 100% della commissione prioritaria ² | **Validatori 30 · Community 25 · Treasury 20 · Liquidity 10 · Growth 15** |
| Finanziamento iniziale | Vendita pubblica di ether, 2014 (42 giorni, pagati in BTC) ³ | $20M Series A guidato da Multicoin Capital (2019); gli investitori hanno ricevuto token SOL ⁴ | **Autofinanziato. Nessun VC, nessuna allocazione agli investitori** |
| Creazione account | La creazione di un account non costa nulla; nessun controllo di identità ⁵ | Non è un requisito di protocollo | **Ricompense solo per persone verificate** |
| Quota comunitaria per nuovo token | Non è una regola di protocollo | Non è una regola di protocollo | **10% garantito** (fino al **27%** totale) (10% al lancio + resto opzionale della curva) |

1. ethereum.org — Gas e commissioni: https://ethereum.org/en/developers/docs/gas/
2. solana.com — Fees: https://solana.com/docs/core/fees
3. ethereum.org — History (2014 Ether sale): https://ethereum.org/en/history/
4. Solana Labs, "Solana Completes $20 Million Raise Led by Multicoin Capital" (30 Jul 2019): https://medium.com/solana-labs/solana-completes-20-million-raise-led-by-multicoin-capital-3d7f939475b6 · CoinDesk (30 Jul 2019): https://www.coindesk.com/markets/2019/07/30/multicoin-leads-20-million-round-for-speed-focused-solana-blockchain
5. ethereum.org — Accounts: https://ethereum.org/en/developers/docs/accounts/

*Fonti verificate Ottobre 2026. "Non è una regola/requisito di protocollo" significa che la documentazione citata non descrive tale regola. Questo confronta le scelte di design, non la qualità.*

---

## Link

- Website: https://peopleblockchain.network
- Un milione di fondatori: https://peopleblockchain.network/founders
- documento sintetico: https://peopleblockchain.network/documento sintetico
- Telegram: https://t.me/people_blockchain
- X: https://x.com/Peoplebchain
- YouTube: https://www.youtube.com/@PeoplesBlockchain

---

### Cosa è cambiato nella v1.0

- Fino al **27%** della fornitura può raggiungere il fondo comunitario: **10%** al lancio garantito, più fino a **~17%** di invenduti sulla curva se il creatore sceglie il fondo anziché la bruciatura al lancio. Pagamenti tramite blocco temporale PEOPLE a persone verificate nel tempo — non istantanei, nessuna promessa di rendimento.
- Il sblocco graduale del team è **0% al lancio, un carenza di 6 mesi e poi 18 mesi lineari** (24 mesi in totale).

- Commissioni di lancio: il piano approvato è un importo fisso di **5 USD per il lancio di un token e 10 USD per il mint di un NFT**, pagabile in PPL, USDT o USDC, con uno sconto del 20% pagando in PPL a un prezzo TWAP; le factory distribuite applicano ancora una commissione fissa in PPL.
- La **vendita comunitaria di PPL** usa la curva esponenziale pubblicata su `/buy` (partenza **$0.005** per PPL; prezzi e limiti pubblici; acquisto disattivato fino all'hub). Per acquistare serve una verifica umana gratuita e una tantum (Telegram o Human Passport); non vengono raccolti documenti di identità (KYC).
- Sicurezza: Esaminato da modelli di IA: Claude Opus 5.5, GPT Astra, Fable 5.1, Gemini Argon (eseguiti dal team del progetto). Non è un audit di sicurezza. Non è ancora stato fatto alcun audit esterno.; bug incentivo on every page.
- Multifirma. Tesoreria delle commissioni di rete: un multifirma 2 su 3 sulla rete PEOPLE. Proventi della vendita: il multifirma del progetto su Base; indirizzo e soglia di firme vengono pubblicati prima dell’apertura della vendita.
- Se la curva di un token non si esaurisce entro **180 giorni** dal lancio, chiunque può finalizzarla e i token invenduti vanno al pool della community di quel token. Una curva esaurita passa alla liquidità come prima. (Attiva sulla PEOPLE Mainnet Beta.)
- La vendita dura fino all’esaurimento (la curva si chiude a $4M raccolti) o 24 mesi dall’apertura, a seconda di quale evento si verifichi prima. Nessuna proroga. I PPL invenduti vanno al Community Pool. Nessun rimborso: ogni acquisto è definitivo.
