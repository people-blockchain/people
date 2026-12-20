---
title: "PEOPLE Blockchain — Kurzpapier"
description: "Die Blockchain, auf der jeder Benutzer ein verifi­zierter Mensch ist. Von Menschen kontrolliert, nicht von VCs."
slug: /Kurzpapier
version: "1.0"
date: 2026-10
status: public-draft
---

# PEOPLE Blockchain — Kurzpapier

> **Die Blockchain, auf der jeder Benutzer ein verifi­zierter Mensch ist.**
> **Von Menschen kontrolliert, nicht von VCs.**

*v1.0 · Oktober 2026 · Die Zahlen sind vorläufig und unterliegen Abstimmungen in der Community. Nichts in diesem Dokument ist eine Einkommensgarantie.*

---

## Auf einen Blick

| | |
|---|---|
| Angebot | **1.000.000.000 PPL**, fest |
| Jeder gestartete Token | **10 % garantiert** beim Start (bis **27 %** gesamt mit Kurvenrest) des Angebots gehen an den Community-Fonds dieses Tokens |
| Netzwerk­gebühren verbrannt | **0%** — jede Gebühr wird geteilt |
| Wer Belohnungen erhält | **Verifizierte Menschen** (Telegram-Telefon oder Human Passport) |
| Finanzierung | **Self-finanziert.** Keine VCs. Keine Investor-Zuteilungen. |
| Netzwerk heute | Öffentliches **Mainnet Beta** — Cosmos EVM, Chain-ID `people_97401-1` / EVM `97401` |

---

## 1. Das Problem

**Kryptographie wurde für Insider entwickelt.** Die meisten Chains setzen voraus, dass Sie Code lesen, Seed Phrases verwalten und Betrügereien selbst erkennen können.

**Bots erhalten die Belohnungen.** Verteilungen und Belohnungs­programme werden von Scripts und Fake-Konten ausgebeutet. Echte Menschen bekommen nur einen Bruchteil.

**Launches begünstigen Wale.** Private Runden und Insider-Zuteilungen führen dazu, dass die Community oft zu spät kommt und den höchsten Preis zahlt.

## 2. Unsere Antwort

**Eine Blockchain für normale Menschen.** Ein Telefon oder Browser reicht aus. Starte einen Token, präge Club-Karten oder sammle Geld für eine Idee — mit einem Formular, nicht mit Code.

**Verifizierte Menschen, keine Bots.** Belohnungen gehen an Konten, die eine kostenlose Personen­prüfung bestanden haben. Eine Person, ein Konto. Eine Anmeldung allein bringt nichts.

**10 % jedes neuen Tokens gehen in seinen Community-Fonds — garantiert.** Beim Start kann der Ersteller den unverkauften Kurvenrest (bis ~17 %) in den Fonds statt zur Verbrennung senden — bis zu 27 % gesamt. Im Protokoll verankert, nicht in einem Post versprochen. Der Fonds wird vom PEOPLE-Zeitsperre gesteuert und an verifizierte Menschen über Zeit ausgezahlt — nicht sofort; das ist kein Renditeversprechen. Er wird nie mit Netzwerkgebühren vermischt.

---

## 3. Produkt

Was Sie ohne Code tun können:

| Tool | Was es tut | Status |
|---|---|---|
| **No-Code-Token** | Name, Kürzel, Bild, Angebot. Der Token läuft auf seiner eigenen Preiskurve live; der erste Trade setzt den Preis. 10 % des Angebots gehen beim Start an den Community-Fonds des Tokens (bis zu ~17 % mehr aus dem unverkauften Kurvenrest, wenn der Ersteller dies wählt); der Anteil des Erstellers wird über 180 Tage freigegeben. | Live auf Mainnet Beta |
| **NFT-Club-Karten** | Mitglieds­karten für einen Club, ein Café oder eine Community — eine pro Mitglied, mit einem Bild, das Sie hochladen oder generieren. | Live auf Mainnet Beta |
| **Fundraising** | Sammeln von Unterstützung für ein Projekt mit überprüften Vertrags­vorlagen: Escrow, Freigabe, Token-gestütztes Abstimmen. Ihre Community kauft auf der Curve ein, also setzt Nachfrage den Preis — nicht eine private Runde. | Live auf Mainnet Beta |
| **KI-Verträge** | Beschreiben Sie einen Smart Contract in einfachen Worten. Er wird aus OpenZeppelin-Vorlagen zusammengesetzt und Sie sehen das Ergebnis, bevor Sie es einsetzen. | Live auf Mainnet Beta |
| **Community-KI-Agenten** | Agenten, die für eine Gruppe arbeiten: eine auf Safe basierende Community-Wallet mit Ausgabelimits, Zulassungslistes und einem Notfall-Freeze. Parameter ändern sich nur durch Token-Abstimmung; jede Aktion ist im Blockansicht sichtbar. | Mainnet Beta: 1 Community-Agent aktiv |

---

## 4. Technologie

**Cosmos EVM.** People läuft auf einem Cosmos EVM Stack: Ethereum-kompatible Smart Contracts und 0x-Adressen auf einer Cosmos-Chain.

| Parameter | Wert |
|---|---|
| Cosmos Chain-ID | `people_97401-1` |
| EVM Chain-ID | `97401` |
| Systemeigene Münze | PPL (Basis-Denom `appl`, 18 Dezimalstellen) |
| Adressprefix | `people1…` (und dieselbe Adresse als `0x…` in EVM) |
| Netzwerk­status | Öffentliches Mainnet Beta live; PEOPLE Mainnet Beta startete am 10. Dezember 2026 |

**Validatoren.** Validatoren betreiben das Netzwerk und werden vom vorab zugeordneten Validator-Fonds plus 30% jeder Netzwerk­gebühr bezahlt. Mainnet Beta-Validatoren laufen nur zum Testen; die Öffnung von Validierung und Delegation für die Öffentlichkeit ist eine spätere Roadmap-Etappe.

**Verifizierung — eine Überprüfung, dass Sie eine Person sind.** Kostenlos, einmalig:

- **Stufe 1 — Telegram:** Teilen Sie Ihre Telefonnummer einmal in unserem Telegram-Bot. Eine Nummer pro Gründer. Verdient 50% der Basispunkte.
- **Stufe 2 — Human Passport:** Verifizieren Sie sich mit Human Passport. Verdient 100% der Basispunkte.
- **Keine Verifizierung, keine Punkte.** Keine Gründerpunkte auf dem Mainnet Beta und keine persönlichen PPL-Belohnungen auf dem Hauptnetz ohne Verifizierung.

---

## 5. Tokenomik

**Festes Angebot: 1.000.000.000 PPL.** Jahre 1–4: 0% Inflation. Ab Jahr 5 ist jede neue Emission auf 2% pro Jahr begrenzt und nur durch Community-Abstimmung möglich.

### Genesis-Zuteilung

| Einteilung | Anteil | PPL |
|---|---:|---:|
| Community & Belohnungen | 35% | 350.000.000 |
| Validatoren & Delegation | 20% | 200.000.000 |
| Team & Gründer | 15% | 150.000.000 |
| Ecosystem Treasury (DAO) | 15% | 150.000.000 |
| Community Sale | 10% | 100.000.000 |
| Liquidität | 5% | 50.000.000 |

- **Team & Gründer Freigabe (15% des Angebots):** 0% beim Start, 6-Monats-Sperrfrist, dann 18 Monate linear (24 Monate insgesamt).
- **Kein Investor-Eintrag.** Es gibt keine VC- oder Private-Round-Zuteilung.
- **Belohnungen kommen aus bestehenden Fonds.** Gründer, Prämien, Botschafter und Verteilungen werden nur aus dem Community- & Belohnungen-Fonds bezahlt. Für sie werden keine neuen Coins geprägt.

### Netzwerk­gebühren-Aufteilung

Jede Protokollgebühr, einschließlich Bruchgebühren, wird auf die gleiche Weise aufgeteilt:

| Empfänger | Anteil |
|---|---:|
| Validatoren | 30% |
| Community-Fonds | 25% |
| Treasury | 20% |
| Liquidität | 10% |
| Growth-Fonds | 15% |
| Verbrannt | 0% |

**Rückkäufe.** Die Treasury- (20%) und Liquiditäts- (10%) Anteile werden für öffentliche PPL-Rückkäufe verwendet. Nichts wird verbrannt, um Knappheit vorzutäuschen — Gebühren gehen zurück an das Netzwerk und seine Menschen.

**Token-Launch-Gebühr.** Live im Mainnet Beta: Die bereitgestellten Fabriken verlangen weiterhin eine feste PPL-Gebühr — 1,045005 PPL für einen Token-Launch und 2,925 PPL für ein NFT-Minting. Der genehmigte Plan ist eine feste Gebühr von **5 USD pro Token-Launch und 10 USD pro NFT-Mint**, zahlbar in PPL, USDT oder USDC, mit 20 % Rabatt bei Zahlung in PPL zu einem TWAP-Preis. Die Stablecoin-Option und der TWAP-Rabatt sind noch nicht im bereitgestellten Code. 100 % der Launch-Gebühren fließen in den öffentlichen PPL-Rückkauf, und der zurückgekaufte PPL wird vom Treasury-Multisignatur im Verhältnis 30/25/20/10/15 aufgeteilt, wie bei jedem anderen Rückkauf.

---

## 6. Eine Million Gründer

**Sei einer der ersten Million verifizierter Menschen.** Erhalte eine Gründernummer, lade Freunde ein und verdiene Punkte, wenn *sie* echte Dinge im Netzwerk tun.

**Punkte kommen von echten Handlungen, nicht von Anmeldungen.** Sie erhalten Einladungspunkte erst, nachdem Ihr Einladener verifiziert wurde, eine Wallet erstellt hat und mindestens eine echte Mainnet Beta-Aktion durchgeführt hat (Tausch, Liquiditätsfonds, NFT-Prägung, Token-Start oder Steuerung-Abstimmung). Eine Anmeldung allein = 0.

**Wie Punkte zu PPL werden:**

> **PPL pro Punkt = Saisonfonds ÷ alle in der Saison verdienen Punkte**

- **Saison-1-Fonds:** 6.000.000 PPL, bezahlt aus dem bestehenden Eine Million Gründer-Fonds. Keine neuen Coins. Wenn der Fonds leer ist, endet das Programm.
- **Auszahlung:** 10% sofort, die restlichen 90% in gleichen wöchentlichen Raten über 52 Wochen.
- **Anti-Farming:** nur zwei Verweis-Ebenen, ein Pro-Saison-Cap für aktive Einladene und Rückforderung von Punkten von Konten, die als Bots gekennzeichnet sind.

*Vorläufig. Punkte, der PPL-pro-Punkt-Satz und das Saison-Budget können sich vor dem Hauptnetz ändern. Keine Einkommensgarantie.*

---

## 7. Roadmap

| Etappe | Was passiert | Gate |
|---|---|---|
| **Season 0 — Öffentliches Mainnet Beta** | Wallets, Verifizierung, Token-Starts, NFT-Karten, Tauschs, Eine Million Gründer Punkte. | Jetzt |
| **PEOPLE Mainnet Beta + PPL-Verkauf** | Die PEOPLE Mainnet Beta startete am 10. Dezember 2026: Sie zahlen in USDC oder USDT auf Base (PplCurveHub), und PPL werden sofort in der PEOPLE Mainnet Beta gutgeschrieben. Veröffentlichte Parameter (Exponentialkurve ab **0,005 $** pro PPL, bis **100M PPL** auf der Kurve, Abschluss bei **4 M$**) auf `/buy`. Überweisungen zwischen Menschen öffnen ab etwa 1.000 verifizierten Teilnehmern. | 10. Dezember 2026 · PplCurveHub auf Base und empfangende Multisignatur veröffentlicht |
| **Delegation & Validatoren** | Delegation und Validator-Beteiligung öffnen sich über das Projekt hinaus. | Nach Hauptnetz |

Es werden keine Daten versprochen. Jede Etappe beginnt, wenn ihr Gate erfüllt ist.

---

## 8. Team & Finanzierung

- **Anonym aus Wahl.** Ein kleines Team. Wir veröffentlichen Arbeit, Code und Regeln, nicht Gesichter.
- **Self-finanziert.** Kein VC-Geld. Keine Investor-Zuteilungen. Keine Private-Round.
- **Gleiche Regeln wie alle anderen.** Das 15%-Freigabe des Teams: 0% beim Start, 6-Monats-Sperrfrist, dann 18 Monate linear (24 Monate insgesamt). Es gibt keine Team-Zeile in der Netzwerk­gebühren-Aufteilung.

---

## 9. Sicherheit


- Von KI-Modellen geprüft: Claude Opus 5.5, GPT Astra, Fable 5.1, Gemini Argon (durchgeführt vom Projektteam). Das ist kein Sicherheitsaudit. Ein externes Audit gibt es noch nicht. Bug Prämie on every page.
- **Multisignaturs.** Treasury der Netzwerkgebühren: eine 2-von-3-Multisignatur im PEOPLE-Netzwerk. Verkaufserlöse: die Multisignatur des Projekts auf Base; Adresse und Signaturschwelle werden vor dem Verkaufsstart veröffentlicht.
- **Veröffentlichte Adressen.** Verkaufsvertrag und empfangende Multisignatur werden vor dem Verkaufsstart veröffentlicht, Freigabe- und LP-Sperrverträge beim vollständigen Netzwerkstart. Keine Platzhalter.
- **Bot-Abwehr.** Verifizierung von Menschen, Pro-Gerät- und Pro-IP-Limits, tägliche Punkt-Caps und Bot-Rückforderung.
- **Bewährte Bausteine.** No-Code-Verträge werden aus OpenZeppelin-Vorlagen zusammengesetzt.

---

## 10. Risiken & Haftungsausschluss

- **Keine Einkommensgarantie.** PPL, Punkte und Belohnungen sind kein Anlage­produkt. Nichts hier verspricht Gewinn, Rendite oder Gewinne.
- **Preise können auf Null gehen.** Token-Preise können steigen, fallen oder auf Null gehen.
- **Mainnet Beta ist nicht Hauptnetz.** Mainnet Beta-Token und -Guthaben haben keinen Wert. Punkte sind eine Aufzeichnung von Aktivität, keine Auszahlungsgarantie.
- **Alles ist vorläufig.** Zahlen, Zeitpläne und Regeln können sich vor dem Hauptnetz ändern und unterliegen Community-Abstimmungen.
- **Technologie­risiko.** Software kann Fehler haben. Eine Prüfung reduziert das Risiko; es beseitigt es nicht.
- **Regulierung.** Die Regeln variieren je nach Land und können sich ändern. Die PPL-Verkaufsparameter stehen auf `/buy` (Kurve ab **0,005 $** pro PPL); Käufe bleiben deaktiviert, bis der Sale-Hub deployed ist. Zum Kauf ist eine kostenlose einmalige Prüfung nötig, dass Sie ein Mensch sind (Telegram oder Human Passport); Ausweisdokumente (KYC) werden nicht erhoben.
- **Führen Sie Ihre eigene Recherche durch.** Dieses Kurzpapier ist Information, keine Finanz-, Rechts- oder Steuerberatung.

---

## Wie wir uns unterscheiden

Nur überprüfbare öffentliche Fakten über andere Netzwerke. Quellen unten.

| | Ethereum | Solana | People |
|---|---|---|---|
| Gebühren verbrannt | Basis­gebühr wird verbrannt ¹ | 50% der Basis­gebühr wird verbrannt ² | **0% verbrannt** |
| Wer erhält Gebühren | Validatoren erhalten die Prioritäts­gebühr (Trinkgeld) ¹ | Validatoren erhalten 50% der Basis­gebühr und 100% der Prioritäts­gebühr ² | **Validatoren 30 · Community 25 · Treasury 20 · Liquidität 10 · Growth 15** |
| Frühe Finanzierung | Öffentliche Ether-Sale, 2014 (42 Tage, zahlbar in BTC) ³ | $20M Series A unter Führung von Multicoin Capital (2019); Investoren erhielten SOL-Token ⁴ | **Self-finanziert. Keine VCs, keine Investor-Zuteilung** |
| Konto­erstellung | Einen Account zu erstellen kostet nichts; keine Identitäts­überprüfung ⁵ | Keine Protokoll-Anforderung | **Belohnungen nur für verifizierte Menschen** |
| Community-Anteil bei neuem Token | Keine Protokoll-Regel | Keine Protokoll-Regel | **10 % garantiert** (bis **27 %** gesamt) (10 % beim Start + optionaler Kurvenrest) |

1. ethereum.org — Gas und Gebühren: https://ethereum.org/en/developers/docs/gas/
2. solana.com — Fees: https://solana.com/docs/core/fees
3. ethereum.org — History (2014 Ether sale): https://ethereum.org/en/history/
4. Solana Labs, "Solana Completes $20 Million Raise Led by Multicoin Capital" (30 Jul 2019): https://medium.com/solana-labs/solana-completes-20-million-raise-led-by-multicoin-capital-3d7f939475b6 · CoinDesk (30 Jul 2019): https://www.coindesk.com/markets/2019/07/30/multicoin-leads-20-million-round-for-speed-focused-solana
5. ethereum.org — Accounts: https://ethereum.org/en/developers/docs/accounts/

*Quellen überprüft Oktober 2026. "Keine Protokoll-Regel/Anforderung" bedeutet, dass die zitierte Dokumentation keine solche Regel beschreibt. Dies vergleicht Designentscheidungen, nicht Qualität.*

---

## Links

- Website: https://peopleblockchain.network
- Eine Million Gründer: https://peopleblockchain.network/founders
- Kurzpapier: https://peopleblockchain.network/Kurzpapier
- Telegram: https://t.me/people_blockchain
- X: https://x.com/Peoplebchain
- YouTube: https://www.youtube.com/@PeoplesBlockchain

---

### Was sich in v1.0 geändert hat

- Bis zu **27 %** des Angebots können den Community-Fonds erreichen: **10 %** beim Start garantiert, plus bis zu **~17 %** Kurvenrest, wenn der Ersteller beim Start Community-Fonds statt Verbrennung wählt. Auszahlungen über den PEOPLE-Zeitsperre an verifizierte Menschen — nicht sofort, kein Renditeversprechen.
- Das Team-Freigabe ist **0 % beim Start, ein 6-monatige Sperrfrist, danach 18 Monate linear** (insgesamt 24 Monate).

- Launch-Gebühren: Der genehmigte Plan ist eine feste Gebühr von **5 USD pro Token-Launch und 10 USD pro NFT-Mint**, zahlbar in PPL, USDT oder USDC, mit 20 % Rabatt bei Zahlung in PPL zu einem TWAP-Preis; die bereitgestellten Fabriken verlangen weiterhin eine feste PPL-Gebühr.
- Der **PPL-Community-Verkauf** nutzt die veröffentlichte Exponentialkurve auf `/buy` (Start **0,005 $** pro PPL; Preise und Limits öffentlich; Kauf bleibt bis zum Hub aus). Zum Kauf ist eine kostenlose einmalige Prüfung nötig, dass Sie ein Mensch sind (Telegram oder Human Passport); Ausweisdokumente (KYC) werden nicht erhoben.
- Sicherheit: Von KI-Modellen geprüft: Claude Opus 5.5, GPT Astra, Fable 5.1, Gemini Argon (durchgeführt vom Projektteam). Das ist kein Sicherheitsaudit. Ein externes Audit gibt es noch nicht.; Bug Prämie on every page.
- Multisignaturs. Treasury der Netzwerkgebühren: eine 2-von-3-Multisignatur im PEOPLE-Netzwerk. Verkaufserlöse: die Multisignatur des Projekts auf Base; Adresse und Signaturschwelle werden vor dem Verkaufsstart veröffentlicht.
- Ist die Preiskurve eines Tokens **180 Tage** nach dem Launch nicht ausverkauft, kann jeder sie abschließen; die unverkauften Token gehen in den Community-Pool dieses Tokens. Eine ausverkaufte Curve geht wie bisher in die Liquidität. (Im Mainnet Beta live.)
- Der Verkauf läuft, bis er ausverkauft ist (die Kurve schließt bei 4 Mio. $ Einnahmen), oder 24 Monate ab Öffnung — je nachdem, was zuerst eintritt. Keine Verlängerung. Nicht verkaufte PPL gehen in den Community Pool. Keine Rückerstattung: Jeder Kauf ist endgültig.
