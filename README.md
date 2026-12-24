# Reazione a catena in famiglia

Quiz a squadre per TV, telefono, tablet e computer, ispirato ai giochi di parole della televisione italiana.
Gioco casalingo e gratuito: grafica, suoni e domande sono originali, senza alcun legame con la RAI.

## Come si gioca
- **TV e telefono**: la TV mostra un QR, il telefono diventa la regia del conduttore. Le soluzioni si vedono solo lì.
- **Solo telefono, solo TV o computer**: tutto su un unico schermo.

## Modalità
- **A squadre**: due squadre da due o tre persone, con o senza conduttore.
- **Uno contro uno**: un tentativo a testa, e duello finale a parole alternate.
- **Contro il computer**: tre livelli di bravura.

Difficoltà facile, media o difficile: solo nella facile la finale offre tre parole tra cui scegliere.

## Dove si cambia cosa
| File | Contenuto |
|---|---|
| `dati/enigmi.js` | Come, Dove, Quando, Perché |
| `dati/catene.js` | Una tira l'altra |
| `dati/parole.js` | L'intesa vincente |
| `dati/finali.js` | Finalissima |
| `dati/suggerimenti.js` | L'intesa quando si gioca in due o da soli |
| `js/avversario.js` | Come gioca il computer |
| `js/gioco.js` | Regole, punti e turni (l'elenco `REGOLE` in cima) |
| `js/viste.js` | Schermate |
| `js/collegamento.js` | Collegamento TV-telefono |
| `js/audio.js` | Suoni |
| `css/stile.css` | Grafica |

Punti, tempi e durata si cambiano anche durante la partita da **Regia → Regole**.

Librerie incluse: PeerJS e qrcode-generator (licenza MIT).
