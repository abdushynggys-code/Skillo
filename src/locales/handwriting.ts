const phrases: Record<string, readonly [string, string, string]> = {
  "Handwriting practice": ["Schreibübung", "Практика письма", "Жазу жаттығуы"],
  "Cursive example of “{text}”": ["„{text}“ in Schreibschrift", "Образец «{text}» прописью", "«{text}» сөзінің жазба үлгісі"],
  "Trace “{text}” in cursive": ["Spure „{text}“ in Schreibschrift nach", "Обведи «{text}» прописью", "«{text}» үлгісін бастырып жаз"],
  "Show strokes": ["Vormachen", "Показать штрихи", "Жазылуын көрсету"],
  "Stop": ["Stopp", "Стоп", "Тоқтату"],
  "Trace on screen": ["Auf dem Bildschirm üben", "Писать на экране", "Экранда жазу"],
  "Use paper": ["Auf Papier üben", "Писать на бумаге", "Қағазда жазу"],
  "I wrote “{text}” on paper and compared it with the guide.": [
    "Ich habe „{text}“ auf Papier geschrieben und mit der Vorlage verglichen.",
    "«{text}» написано на бумаге и сверено с образцом.",
    "«{text}» деп қағазға жазып, үлгімен салыстырдым.",
  ],
  "Start at the dot. Trace with a finger, pen or mouse.": [
    "Beginne am Punkt. Spure mit Finger, Stift oder Maus nach.",
    "Начни с точки. Обводи пальцем, стилусом или мышью.",
    "Нүктеден баста. Саусағыңмен, стилуспен немесе тінтуірмен бастырып жаз.",
  ],
  "{percent}% traced.": ["{percent} % nachgespurt.", "Обведено {percent}%.", "{percent}% бастырып жазылды."],
  "Undo stray marks and stay closer to the guide.": [
    "Entferne ungenaue Striche und bleibe näher an der Vorlage.",
    "Удали лишние штрихи и веди ближе к образцу.",
    "Артық сызықтарды өшіріп, үлгіге жақынырақ жаз.",
  ],
  "Check the shape and any finishing marks.": [
    "Prüfe die Form, Punkte und Querstriche.",
    "Проверь форму букв, точки и перекладины.",
    "Әріптердің пішінін, нүктелер мен көлденең сызықтарды тексер.",
  ],
  "Trace the parts still showing through.": [
    "Spure die noch sichtbaren Stellen nach.",
    "Обведи оставшиеся светлые участки.",
    "Үлгінің әлі көрініп тұрған бөліктерін бастырып жаз.",
  ],
  "Undo last stroke": ["Letzten Strich zurücknehmen", "Отменить последний штрих", "Соңғы сызықты қайтару"],
  "Clear page": ["Seite leeren", "Очистить страницу", "Бетті тазарту"],
};

export const handwritingPhrases = Object.fromEntries(Object.entries(phrases).map(([key, value]) => [key, [key, ...value]]));
