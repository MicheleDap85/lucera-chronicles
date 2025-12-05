export function getNpcDialogAndQuestUpdate(npcId, questStep, storyStage) {
  let newQuestStep = questStep;
  let newStoryStage = storyStage;
  let text = "";

  switch (npcId) {
    case "npc_porta_troia":
      if (storyStage === 0) {
        newStoryStage = 1;
        text = "E tu mo' si arrevat? Inizia il tuo diro da Porta Troia.";
      } else if (storyStage >= 1 && questStep === 0) {
        newQuestStep = 1;
        text = "Aqquà stanne i problem!!! Vai a piazza Duomo, lì ti sapranno dire di più.";
      } else {
        text = "Staije facenn turne turne, prima o poi arriverai al Castello...";
      }
      break;

    case "npc_duomo":
      if (questStep === 0) {
        text = "E tu già qua staije? Il giro si inizia da Porta Troia, scendi giù lungo il corso.";
      } else if (questStep === 1) {
        newQuestStep = 2;
        text = "Benvenuto in piazza Duomo! Si passate da cuggineme a Porta Troia, brav!!!";
      } else if (questStep === 2) {
        text = "Hai iniziato bene: Porta Troia e piazza Duomo, ma te manghe semb 'nu sold p'accucchià na lire...";
      } else {
        text = "T'a sì 'mbarate a memorije 'sta chiazze, eh?";
      }
      break;

    case "npc_villa":
      if (questStep === 0) {
        text = "Wuagliò, ma a chi appartine? Vatte fa 'nu gir ammizze a Ville...";
      } else if (questStep === 1) {
        text = "Iiih, d'abbashe a Porte Troije vine tu? Brave!";
      } else if (questStep === 2) {
        newQuestStep = 3;
        text = "E fatte tutte 'nu gir de 'nghesh! Bravo!!";
      } else {
        text = "A Ville aqquà stace...io sempre qui ti aspetto.";
      }
      break;

    case "npc_porta_foggia":
      text = "Oh, e tu da'ndo si 'sciut? Questa è Porta Foggia...";
      break;

    case "npc_porta_albana":
      text = "Sei a Porta Albana, statte 'bbune!!";
      break;

    case "npc_porta_san_severo":
      text = "Si proprije 'na gallina camminante! Questa è Porta San Severo...";
      break;

    case "npc_porta_san_giacomo":
      text = "Wuè principàl! Questa è Porta San Giacomo...";
      break;

    default:
      text = "A te, combà...";
  }

  return { text, newQuestStep, newStoryStage };
}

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

export function getStoryText(storyStage) {
  switch (storyStage) {
    case 0:
      return "Sei appena arrivato a Lucera. Mo che vid...";
    case 1:
      return "Aqquà 'nze capisce nind. Inizia il tuo giro da Porta Troia.";
    case 2:
      return "Duomo e Villa ti hanno accolto. Vatte fa 'nu gir o' Castill mo.";
    case 3:
      return "E u' prim e 'nze cond. Gli altri ti stanno aspettando.";
    case 4:
      return "L'è 'nzaccate 'nu pare de mazzate, eh!?. Solo il Castello resta da affrontare.";
    case 5:
      return "Maaaaah, combà...si u numere une!!!!";
    default:
      return "";
  }
}
