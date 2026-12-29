// The seven lessons in Italian. Only the words: the cards and the right answers come from lessons.ts.
export interface Words { big: string; text: string; note?: string; yes?: string; no?: Record<string, string> }
export const LEZIONI: Record<string, { name: string; about: string; steps: Words[] }> = {
  pack: { name: 'Il mazzo', about: 'Semi, trionfi e il Matto', steps: [
    { big: 'I tarocchi sono un gioco di carte', text: 'Nel Quattrocento ci si giocava già nell’Italia del Nord, molto prima che qualcuno li usasse per leggere il futuro. Queste carte furono stampate a Genova nel 1865.' },
    { big: 'Quattro semi', text: 'Denari, coppe, spade e bastoni. Ogni seme ha 14 carte.', note: 'I quattro assi' },
    { big: 'Quattro figure', text: 'In cima a ogni seme ci sono il re, la regina, il cavallo e il fante. Sotto, i numeri scendono dal 10 all’asso, che è la carta più bassa.', note: 'Fante, cavallo, regina e re di coppe' },
    { big: 'Qual è la più alta?', text: 'Sono quattro carte di coppe. Tocca la più alta.', yes: 'Il cavallo batte il fante, il 10 e l’asso.', no: { c10: 'Il 10 è il numero più alto, ma le figure lo superano.', c1: 'Qui l’asso è la carta più bassa.', c11: 'Quasi. Il cavallo vale più del fante.' } },
    { big: 'Poi 21 trionfi', text: 'I trionfi sono un quinto gruppo, che batte tutti i semi. Vanno da 1 a 21, in numeri romani. Gli stampatori di un tempo scrivevano VIIII per 9 e XIIII per 14.' },
    { big: 'Trova il trionfo', text: 'Una di queste carte non appartiene a nessun seme.', yes: 'La Giustizia, numero 8. Se una carta ha un nome e un numero, è un trionfo.', no: { b14: 'Questo è il re di bastoni.', s13: 'Questa è la regina di spade.', d10: 'Questo è il 10 di denari.' } },
    { big: 'E un Matto', text: 'Il Matto non è né un trionfo né una carta di seme. Ha regole tutte sue, che vedrai nella lezione 6. In tutto fanno 78 carte.' },
  ] },
  trick: { name: 'Vincere una presa', about: 'Rispondere al seme o giocare un trionfo', steps: [
    { big: 'Una carta a testa', text: 'Una presa è fatta di una carta per giocatore. Se hai il seme d’attacco, devi rispondere con quel seme. Vince la carta più alta.' },
    { big: 'Vinci questa presa', text: 'Il computer attacca con l’8 di denari. Tu hai dei denari, quindi devi giocarne uno.', yes: 'Il cavallo batte l’8. La presa è tua, e adesso attacchi tu.', no: { d3: 'Puoi giocare il 3, ma perde contro l’8.', c14: 'Hai dei denari, quindi non puoi giocare coppe, nemmeno il re.', t5: 'Finché hai dei denari, non puoi giocare un trionfo.' } },
    { big: 'Stavolta niente denari', text: 'Se non puoi rispondere al seme, devi giocare un trionfo.', yes: 'Il Papa si prende tutto. Qualunque trionfo batte qualunque carta di seme.', no: { c14: 'Qui non puoi giocare nemmeno un re. Hai un trionfo, e devi usarlo.', s6: 'Hai un trionfo, quindi devi giocarlo.', b9: 'Hai un trionfo, quindi devi giocarlo.' } },
    { big: 'Trionfo contro trionfo', text: 'A un trionfo si risponde con un trionfo, se ce l’hai. Vince il numero più alto.', yes: 'Il 16 batte il 9. Potevi giocare anche il 4, ma avrebbe perso.', no: { t4: 'Puoi giocarlo, ma il 4 perde contro il 9. Questa presa la puoi vincere.', s14: 'L’attacco è un trionfo e tu ne hai, quindi giocane uno.', b2: 'L’attacco è un trionfo e tu ne hai, quindi giocane uno.' } },
    { big: 'L’unica eccezione', text: 'Il 20, il Giudizio, batte il 21, il Mondo. È l’unico caso in cui vince il numero più basso.', yes: 'Il Giudizio non lo batte nessuno.', no: { t19: 'Il 19 perde contro il 21.', t12: 'Il 12 perde contro il 21.', c5: 'Hai dei trionfi, quindi devi giocarne uno.' } },
    { big: 'Né seme né trionfi', text: 'Ora puoi giocare qualunque carta, ma non puoi vincere. Regala il meno possibile.', yes: 'Il 6 non vale niente, quindi perdi poco.', no: { c14: 'Puoi giocarlo, ma il re regala 4 punti al computer.', b13: 'Puoi giocarla, ma la regina regala 3 punti al computer.' } },
  ] },
  points: { name: 'Le carte che valgono', about: 'Le figure, l’1, il 21 e il Matto', steps: [
    { big: 'Quattro punti l’una', text: 'I re, il Matto, l’1 e il 21 sono le carte più preziose.' },
    { big: 'Le altre figure', text: 'Le regine valgono 3 punti, i cavalli 2 e i fanti 1.', note: 'Tre, due e uno' },
    { big: 'Niente di niente', text: 'Gli altri trionfi e tutte le carte numerate non valgono punti. Servono a vincere le carte che contano.' },
    { big: 'Quale vale di più?', text: 'Pensa ai punti, non alla forza.', yes: 'La regina vale 3 punti.', no: { t19: 'Il Sole è forte, ma non vale punti.', d10: 'Le carte numerate non valgono punti.', b12: 'Il cavallo vale 2. Qui c’è una carta che vale di più.' } },
    { big: 'Contano anche le prese', text: 'Ogni presa vinta vale 1 punto in più, qualunque cosa ci sia dentro. In una mano, prese e carte dei due giocatori fanno sempre 91 punti.' },
    { big: 'Perdere spendendo poco', text: 'Il computer attacca con il re di bastoni. Devi rispondere a bastoni e non puoi vincere.', yes: 'Il computer si tiene il suo re e la presa, ma da te non prende niente.', no: { b13: 'Puoi giocarla, ma regali altri 3 punti.', t10: 'Hai dei bastoni, quindi non puoi giocare un trionfo.', c2: 'Hai dei bastoni, quindi rispondi con uno di quelli.' } },
  ] },
  pinch: { name: 'Il pizzico', about: 'Pescare, mostrare e ricordare', steps: [
    { big: 'Un pizzico di carte', text: 'All’inizio avete 15 carte ciascuno, e le altre 48 formano il pozzo. Dopo ogni presa pescate tutti e due una carta, prima chi ha vinto.' },
    { big: 'Le vedono tutti', text: 'Ogni carta pescata si mostra prima di metterla in mano. Lo fa anche il computer. Guarda che cosa pesca adesso.', note: 'Le ultime tre carte del computer' },
    { big: 'Che cosa ha pescato?', text: 'Una di queste carte è finita in mano al computer.', yes: 'Il re di coppe. Il gioco ti lascia vedere le carte pescate, a meno che tu non lo disattivi nelle Opzioni.', no: { b14: 'Era un re, ma non questo.', d7: 'Ha pescato un 7, ma di un altro seme.', t4: 'Ha pescato un trionfo, ma più basso.' } },
    { big: 'Usa quello che sai', text: 'Il computer ha il re di coppe. Attacchi tu. Quale delle tue regine andrebbe persa?', yes: 'Il re di coppe se la prenderebbe. Tienila da parte finché quel re non è uscito.', no: { d13: 'Il re di denari non l’hai visto, quindi questa potrebbe salvarsi. Il re di coppe, invece, ce l’ha di sicuro il computer.' } },
    { big: 'Il pozzo finisce', text: 'Dopo 24 prese non c’è più niente da pescare. Allora giocate le ultime 15 carte che avete in mano.' },
  ] },
  combos: { name: 'Le buone', about: 'Mostrare le carte per fare punti', steps: [
    { big: 'Punti prima di giocare', text: 'Alcuni gruppi di carte danno punti appena li mostri. Puoi dichiararli prima della prima carta della mano, o dopo aver pescato, finché li hai tutti in mano.' },
    { big: 'I Gatti', text: 'Il Matto, l’1 e il 21 insieme valgono 10 punti. Toccali tutti e tre.', yes: 'Gatti! Dieci punti, e le carte restano tue da giocare.', no: { d12: 'Questa carta non fa parte dei Gatti.', s9: 'Questa carta non fa parte dei Gatti.', t20: 'Il Giudizio è forte, ma per i Gatti serve il 21.' } },
    { big: 'La famiglia', text: 'Le quattro figure di un seme valgono 10 punti. Quale carta completa questa famiglia?', yes: 'La regina di spade completa la famiglia.', no: { s10: 'Il 10 è di spade, ma non è una figura.', c13: 'Una regina, ma di coppe.', d13: 'Una regina, ma di denari.' } },
    { big: 'Terno e quaterno', text: 'Tre figure uguali fanno un terno e valgono 5 punti, quattro fanno un quaterno e ne valgono 10. Se mostri un terno e poi peschi la quarta, prendi gli altri 5.' },
    { big: 'Una mano piena di trionfi', text: 'Con dieci trionfi o più fai un punto per ciascuno. Il Matto non conta. Se poi ne peschi altri, aggiungi un punto per ognuno.' },
    { big: 'Una carta, due buone', text: 'Una regina può stare insieme in una famiglia e in un quaterno. Il gioco riconosce tutte le buone e te le propone: a te basta dire di sì.' },
  ] },
  matto: { name: 'Il Matto', about: 'Un lasciapassare che ha un prezzo', steps: [
    { big: 'Si gioca quando vuoi', text: 'Il Matto non deve mai rispondere a niente. Non vince mai la presa, ma torna da te, e i suoi 4 punti sono al sicuro.' },
    { big: 'Salva la regina', text: 'Il computer attacca con il re di denari. L’unica carta di denari che hai è la regina, che vale 3 punti. Come puoi tenerla?', yes: 'Il computer vince la presa, ma la tua regina resta a casa.', no: { d13: 'È proprio quello che vuoi evitare.', t15: 'Hai una carta di denari, quindi non puoi giocare un trionfo.', c4: 'Hai una carta di denari, quindi non puoi giocare coppe.' } },
    { big: 'Poi va coperto', text: 'In cambio devi cedere al computer una carta di una presa che vincerai più avanti. Si dice «coprire il Matto». Ci pensa il gioco, con la carta che ti costa meno.' },
    { big: 'Che cosa cederesti?', text: 'Hai vinto questa presa dopo aver giocato il Matto. Con quale carta conviene coprirlo?', yes: 'Il 5 non vale niente, quindi coprire il Matto non ti costa nulla.', no: { b12: 'Il cavallo vale 2 punti. L’altra carta è gratis.' } },
    { big: 'Non aspettare troppo', text: 'Se dopo il Matto non vinci più prese, non hai niente per coprirlo, e il Matto passa al computer. Quindi non tenerlo mai per l’ultima presa.' },
  ] },
  last: { name: 'Le ultime 15 prese', about: 'Scoprire le carte nascoste', steps: [
    { big: 'Niente più segreti', text: 'Quando il pozzo è vuoto, ogni carta è in mano a te, in mano al computer o già giocata. Se non l’hai vista, ce l’ha il computer.' },
    { big: 'Dov’è il re?', text: 'Il pozzo è vuoto. Questi due re sono già usciti, e tu hai in mano il re di spade. Quale re deve avere il computer?', yes: 'È l’unico rimasto. Ora puoi tenerne conto.', no: { s14: 'Questo ce l’hai in mano tu.', d14: 'Il re di denari è già uscito.', c14: 'Il re di coppe è già uscito.' } },
    { big: 'Bagatto ultimo', text: 'L’1 è il trionfo più debole, e di rado vince qualcosa. Ma se viene giocato all’ultima presa, chi la vince fa 20 punti.' },
    { big: 'Portalo a casa', text: 'Mancano due prese. Il computer ha in mano queste due carte, e attacchi tu. Come vinci l’ultima presa con l’1?', note: 'Le ultime due carte del computer', yes: 'Il computer deve rispondere con il Giudizio. Poi attacca con il 3 di bastoni, e il tuo piccolo 1 lo batte: 20 punti.', no: { t1: 'A un trionfo il computer risponde con il Giudizio, e il tuo 1 andrebbe perso.' } },
    { big: 'Tocca a te', text: 'Il gioco è tutto qui. Adesso viene la tua prima mano, con qualche consiglio lungo la strada. E il pulsante Aiuto è sempre lì.' },
  ] },
};
