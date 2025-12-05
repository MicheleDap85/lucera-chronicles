export function getDoorQuiz(doorKey) {
  const quizzes = {
    porta_troia: [
      {
        question:
          "Sope e mure a dumeneche s'a use u STRUCULATURE, ma tu u saije che gh'eje?",
        options: [
          "La cazzuola che si usa per stendere la calce",
          "Una spianatoia per stendere la pasta fatta in casa",
        ],
        correctIndex: 1,
      },
      {
        question: "A zerubette cume se fa?",
        options: ["Neve fresca e mosto cotto", "Paglia e miele"],
        correctIndex: 0,
      },
      {
        question:
          "Se ti dico che sì 'nu chijachille, che te vogghije dì?",
        options: [
          "Che sono una persona molto loquace che ama parlare!",
          "Che sono una persona che parla tanto, ma che poi ha paura!",
        ],
        correctIndex: 1,
      },
    ],

    porta_foggia: [
      {
        question:
          "Se ti dico che se stace apreparanne 'na mutazione, che te vogghije dì?",
        options: [
          "Che si sta avvicinando un temporale!",
          "Che mi sto preparando a cambiare vestiti!",
        ],
        correctIndex: 0,
      },
      {
        question:
          "A Lucera si dice che i fuggiane so magna patane, acceda peducchije e...?",
        options: ["Sona campane!", "Viv a' funtane!"],
        correctIndex: 0,
      },
      {
        question: "Aaaaah, quant vuless...?",
        options: ["6 nummer bune...", "Lucculà!"],
        correctIndex: 1,
      },
    ],

    porta_albana: [
      {
        question: "Ma se io sput pe l'arije dopo cosa succede?",
        options: ["'mbacce te ven!", "Se spartene in nuvole!"],
        correctIndex: 0,
      },
      {
        question: "Porta Albana stace vecine a n'ata porta, quale?",
        options: ["Porta Troia", "Porta Croce"],
        correctIndex: 1,
      },
      {
        question: "A Lucera si dice che i vasce pe' marit e l'avet...?",
        options: ["A cogghije i fiche!", "So rimbecillite!"],
        correctIndex: 0,
      },
    ],

    porta_san_severo: [
      {
        question: "A Porta Severo c'è il rione...?",
        options: ["Cappuccini", "Pezza del lago"],
        correctIndex: 0,
      },
      {
        question:
          "Se prendo la strada che porta, appunto, a San Severo, in dialetto si dice che...?",
        options: ["Te ne vaije!", "Ascenne i coppe!"],
        correctIndex: 1,
      },
      {
        question:
          "A Porta San Severo c'è anche il cimitero, ma quale il dolce tipico che si fa u' jurne d'i murte?",
        options: ["I cicce cutte", "A pizza farrate"],
        correctIndex: 0,
      },
    ],

    porta_san_giacomo: [
      {
        question:
          "Porta San Giacomo, dove c'è l'omonima chiesa, qual è la festa pricnipale?",
        options: ["A Madonne a Vittorie", "A Madonne i Grazije!"],
        correctIndex: 0,
      },
      {
        question:
          "A Piazza San Giacomo c'è Palazzo Curato, ma come si chiama in dialetto Vico Pergola?",
        options: ["Arrete Quarate", "Arrete Casselle"],
        correctIndex: 0,
      },
      {
        question:
          "L'anfiteatro romano di Lucera non è più antico del colosseo di Roma. Vero o falso?",
        options: ["Vero", "Falso"],
        correctIndex: 1,
      },
    ],
  };

  const quizList = quizzes[doorKey];
  if (!quizList) return null;

  const randomQuiz = quizList[Math.floor(Math.random() * quizList.length)];

  return {
    ...randomQuiz,
    reward: { type: "potion", label: "Pozione (+10 HP)" },
  };
}
