// src/game/npc.js

// =======================
//   DIALOGHI NPC
// =======================
export function getNpcDialogAndQuestUpdate(npcId, questStep) {
  let newQuestStep = questStep;
  let text = "";

  switch (npcId) {
    case "npc_porta_troia":
      if (questStep === 0) {
        newQuestStep = 1;
        text =
          "Benvenuto a Lucera, stai entrando da Porta Troia. Se vuoi conoscere davvero la città, passa prima in piazza Duomo e poi fai un salto alla villa.";
      } else if (questStep === 1) {
        text =
          "Allora, sei già passato in piazza Duomo? La guida lì ti racconterà qualcosa in più.";
      } else if (questStep === 2) {
        text =
          "Hai visto la piazza, ora non ti resta che la villa: sali verso Nord-Ovest, il belvedere ti aspetta.";
      } else {
        text =
          "Hai fatto il tuo giro: Porta Troia, Duomo e villa. Niente male come primo tour, eh?";
      }
      break;

    case "npc_duomo":
      if (questStep === 0) {
        text =
          "Questa è la piazza del Duomo. Molti iniziano il giro da Porta Troia, ma non preoccuparti: Lucera ti aspetta comunque.";
      } else if (questStep === 1) {
        newQuestStep = 2;
        text =
          "Benvenuto in piazza Duomo! Ora che sei passato da Porta Troia, il tuo prossimo passo è la villa: sali verso Nord-Ovest, verso il belvedere.";
      } else if (questStep === 2) {
        text =
          "Hai iniziato bene: Porta Troia e piazza Duomo. Manca solo la villa per completare il tuo primo giro.";
      } else {
        text =
          "Ormai conosci bene la piazza, ma ogni volta che ci passi c'è sempre qualcosa di nuovo da notare.";
      }
      break;

    case "npc_villa":
      if (questStep === 0) {
        text =
          "Questa è la villa, il belvedere di Lucera. Se non ci sei già stato, un giorno prova a partire da Porta Troia e salire fino al Duomo.";
      } else if (questStep === 1) {
        text =
          "Hai iniziato da Porta Troia? Bravo. Prima di tutto passa dalla piazza del Duomo, poi torna qui a goderti il panorama.";
      } else if (questStep === 2) {
        newQuestStep = 3;
        text =
          "Eccoti qui, alla villa! Hai fatto tutto il giro: Porta Troia, Duomo e infine il belvedere. Primo tour di Lucera completato! 🎉";
      } else {
        text =
          "La villa è sempre qui ad aspettarti. Anche quando conosci la città a memoria, il panorama non stanca mai.";
      }
      break;

    case "npc_porta_foggia":
      text =
        "Questa è Porta Foggia, una delle uscite verso la pianura e i collegamenti verso est. Un tempo da qui passavano mercanti e viaggiatori.";
      break;

    case "npc_porta_albana":
      text =
        "Porta Albana custodisce l’accesso sud-ovest alla città. È meno trafficata, ma ha visto passare secoli di storia.";
      break;

    case "npc_porta_san_severo":
      text =
        "Da Porta San Severo si esce verso nord-est. Se ti allontani abbastanza, vedi Lucera dall’alto, appoggiata sul colle.";
      break;

    case "npc_porta_san_giacomo":
      text =
        "Questa è Porta San Giacomo: da qui passi dal centro storico verso l’anfiteatro e la zona est della città.";
      break;

    default:
      text = "Ciao! Sono un cittadino di Lucera.";
  }

  return { text, newQuestStep };
}

// =======================
//    QUEST TEXT
// =======================
export function getQuestObjective(questStep) {
  switch (questStep) {
    case 0:
      return "Quest 1: parla con qualcuno a Porta Troia, in basso lungo il corso.";
    case 1:
      return "Quest 1: raggiungi piazza Duomo e parla con la guida.";
    case 2:
      return "Quest 1: vai alla villa/belvedere e parla con l'NPC nel parco.";
    case 3:
      return "Quest 1 completata: hai fatto il tuo primo giro di Lucera! 🎉";
    default:
      return "";
  }
}
