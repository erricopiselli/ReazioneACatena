// COME, DOVE, QUANDO, PERCHÉ
// d = difficoltà (1 facile, 2 media, 3 difficile) · s = soluzione · alt = altre risposte accettate
// i = i quattro indizi, sempre in quest'ordine: come, dove, quando, perché
window.ENIGMI = [
 {d:1,s:"OMBRELLO",i:["A scatto, e mai aperto in casa: porta male","Dimenticato sul treno, o nell’angolo dell’ingresso a sgocciolare","Quando il cielo diventa grigio","Perché ci tiene all’asciutto"]},
 {d:1,s:"SPECCHIO",i:["Al contrario, ma senza mai mentire","In bagno, in macchina e nella borsetta","Ogni mattina. E per sette anni, se finisce male","Perché vogliamo vedere che faccia abbiamo"]},
 {d:1,s:"SVEGLIA",i:["Con le buone o con le cattive, ma sempre puntuale","Sul comodino, a portata di manata","All’ora che abbiamo scelto noi, e ce ne pentiamo","Perché altrimenti arriveremmo tardi al lavoro"]},
 {d:1,s:"VALIGIA",i:["A mano, con le rotelle, o sedendosi sopra per chiuderla","In cima all’armadio, o su un nastro che gira","La sera prima, con la paura di scordare qualcosa","Perché in viaggio servono i vestiti"]},
 {d:1,s:"TORTA",i:["A strati, a fette, o in faccia nei film comici","Prima nel forno, poi al centro della tavola","Quando si spengono le luci e tutti cantano","Perché bisogna pur soffiare su qualcosa"]},
 {d:1,s:"ASCENSORE",i:["In piedi, in silenzio, guardando i numeri","Nei palazzi, tra una porta e l’altra","Quando la spesa pesa e si abita al quinto","Perché fare le scale è faticoso"]},
 {d:1,s:"CAFFÈ",i:["Ristretto, macchiato o corretto","Al banco, in piedi","Dopo pranzo, o prima di rivolgere la parola a qualcuno","Perché toglie il sonno"]},
 {d:1,s:"CAPPELLO",i:["A cilindro, di paglia o a tre punte","Sull’attaccapanni, e mai sul letto","Per salutare con eleganza, lo si toglie","Perché ripara la testa dal sole e dal freddo"]},
 {d:1,s:"ALBERO",i:["Genealogico, maestro o di Natale","Nel bosco, ma anche su un veliero","In autunno si spoglia, proprio quando comincia il freddo","Perché fa ombra e dà frutti"]},
 {d:2,s:"ANELLO",i:["In ginocchio, secondo tradizione","A un dito, ma anche attorno a Saturno","Quando si spera che l’altra persona dica di sì","Perché gli sposi se lo scambiano"]},
 {d:2,s:"LETTERA",i:["Maiuscola o minuscola, aperta o anonima","In una busta, ma anche nell’alfabeto","A dicembre, indirizzata al Polo Nord","Perché un tempo era il modo di scriversi da lontano"]},
 {d:2,s:"PONTE",i:["Sospeso, levatoio, o tra un dente e l’altro","A Venezia ce ne sono più di quattrocento","Quando la festa cade di giovedì","Perché unisce due sponde"]},
 {d:2,s:"STELLA",i:["Cadente, marina o alpina","Sul petto degli sceriffi e sui marciapiedi di Hollywood","La notte di San Lorenzo, col naso all’insù","Perché indicò la strada ai Re Magi"]},
 {d:2,s:"LUNA",i:["Piena, storta o di miele","In cielo. Nel pozzo, per gli ingenui","Nel luglio del 1969 ricevette due visitatori","Perché fa salire e scendere le maree"]},
 {d:2,s:"SALE",i:["Grosso, fino, o in zucca","Nel mare, ma anche in miniera","Appena l’acqua bolle","Perché senza, la pasta non sa di niente"]},
 {d:2,s:"CUORE",i:["Infranto, tenero, oppure in gola","Nel petto, nel carciofo e nel mazzo di carte","Il 14 febbraio, rosso e dappertutto","Perché batte circa centomila volte al giorno"]},
 {d:2,s:"MASCHERA",i:["Di bellezza, antigas o da sub","A Venezia, ma anche al cinema, dove accompagnava al posto","A febbraio, prima della Quaresima","Perché ci si diverte di più, se nessuno ci riconosce"]},
 {d:2,s:"CODA",i:["Di cavallo, di paglia o di rospo","In autostrada e alle Poste","Quando il cane è felice, non sta ferma","Perché bisogna aspettare il proprio turno"]},
 {d:2,s:"BOTTONE",i:["D’oro, automatico, o attaccato da chi non smette di parlare","Dentro un’asola","Dopo un pranzo abbondante è il primo a cedere","Perché tiene chiusa la camicia"]},
 {d:3,s:"CHIAVE",i:["Inglese, di violino o di volta","Sotto lo zerbino, per chi si fida","Quando si è già sul pianerottolo e non si trova","Perché senza, la porta non si apre"]},
 {d:3,s:"RETE",i:["Da pesca, da letto o metallica","In fondo al campo, alle spalle del portiere","Quando lo stadio esplode di gioia","Perché senza, oggi, non si naviga"]},
 {d:3,s:"TEMPO",i:["Vola, stringe e non torna indietro","Nelle previsioni e nelle partite, che ne hanno due","In ogni secondo che passa","Perché è denaro, dice il proverbio"]},
 {d:3,s:"PIANTA",i:["Grassa, carnivora o topografica","Sul balcone, ma anche sotto il piede","Quando ci dimentichiamo di annaffiarla, si vendica","Perché produce ossigeno"]},
 {d:3,s:"FILO",i:["Interdentale, spinato o conduttore","Nella cruna, e nel labirinto del Minotauro","Quando lo si perde, il discorso si ferma","Perché serve a cucire"]},
 {d:3,s:"CORONA",i:["D’alloro, di spine o svedese","Attorno al sole, e sul capo di pochi","Il giorno della laurea","Perché chi la porta, regna"]},
 {d:3,s:"BANCO",i:["Di nebbia, di pesci o di prova","A scuola, e tutti vogliono l’ultima fila","Quando la fortuna esagera, al casinò salta","Perché al bar il caffè si beve lì"]},
 {d:3,s:"CAMPO",i:["Magnetico, minato o santo","Tra i solchi, oppure tra due porte","Quando non c’è, il telefono è inutile","Perché il contadino deve pur seminare da qualche parte"]},
 {d:3,s:"RADICE",alt:["RADICI"],i:["Quadrata, oppure amara da masticare","Sotto terra, ma anche sotto un dente","Quando si torna al paese dei nonni, si ritrova","Perché è da lì che la pianta beve"]}
];
