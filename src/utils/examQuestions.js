// Study-quiz bank for the Exam Boss fight. Deliberately generic trivia
// (not tied to any one subject) since Study Quest doesn't know what the
// user is actually studying - the boss fight is a reward mechanic layered
// on top of the real quest system, not a real exam.
export const EXAM_QUESTIONS = [
  { question: 'What is 7 × 8?', choices: ['54', '56', '64', '48'], answerIndex: 1 },
  { question: 'What is the capital of France?', choices: ['Lyon', 'Marseille', 'Paris', 'Nice'], answerIndex: 2 },
  { question: 'How many continents are there on Earth?', choices: ['5', '6', '7', '8'], answerIndex: 2 },
  { question: 'What is the chemical symbol for water?', choices: ['H2O', 'CO2', 'O2', 'NaCl'], answerIndex: 0 },
  { question: 'Who wrote "Romeo and Juliet"?', choices: ['Dickens', 'Shakespeare', 'Austen', 'Twain'], answerIndex: 1 },
  { question: 'What is 15% of 200?', choices: ['20', '25', '30', '35'], answerIndex: 2 },
  { question: 'Which planet is known as the Red Planet?', choices: ['Venus', 'Mars', 'Jupiter', 'Saturn'], answerIndex: 1 },
  { question: 'What is the square root of 81?', choices: ['7', '8', '9', '10'], answerIndex: 2 },
  { question: 'What is the largest ocean on Earth?', choices: ['Atlantic', 'Indian', 'Arctic', 'Pacific'], answerIndex: 3 },
  { question: 'How many sides does a hexagon have?', choices: ['5', '6', '7', '8'], answerIndex: 1 },
  { question: 'What gas do plants absorb from the atmosphere?', choices: ['Oxygen', 'Nitrogen', 'Carbon Dioxide', 'Hydrogen'], answerIndex: 2 },
  { question: 'What is 9 × 9?', choices: ['81', '72', '90', '99'], answerIndex: 0 },
  { question: 'Who painted the Mona Lisa?', choices: ['Van Gogh', 'Da Vinci', 'Picasso', 'Monet'], answerIndex: 1 },
  { question: 'What is the freezing point of water in Celsius?', choices: ['0°C', '32°C', '100°C', '-10°C'], answerIndex: 0 },
  { question: 'Which organ pumps blood through the body?', choices: ['Liver', 'Lungs', 'Heart', 'Kidney'], answerIndex: 2 },
  { question: 'What is 100 ÷ 4?', choices: ['20', '25', '30', '40'], answerIndex: 1 },
  { question: 'What is the capital of Japan?', choices: ['Seoul', 'Beijing', 'Tokyo', 'Bangkok'], answerIndex: 2 },
  { question: 'How many bones are in the adult human body?', choices: ['186', '206', '226', '246'], answerIndex: 1 },
  { question: 'What is 12 × 12?', choices: ['124', '134', '144', '154'], answerIndex: 2 },
  { question: 'Who developed the theory of relativity?', choices: ['Newton', 'Einstein', 'Bohr', 'Curie'], answerIndex: 1 },
  { question: 'What is the smallest prime number?', choices: ['0', '1', '2', '3'], answerIndex: 2 },
  { question: 'Which country is home to the kangaroo?', choices: ['South Africa', 'Australia', 'Brazil', 'India'], answerIndex: 1 },
  { question: 'What is the boiling point of water in Celsius?', choices: ['90°C', '100°C', '110°C', '212°C'], answerIndex: 1 },
  { question: 'How many strings does a standard guitar have?', choices: ['4', '5', '6', '7'], answerIndex: 2 },
  { question: 'What is the powerhouse of the cell?', choices: ['Nucleus', 'Ribosome', 'Mitochondria', 'Golgi Body'], answerIndex: 2 },
  { question: 'What is 8²?', choices: ['16', '48', '64', '72'], answerIndex: 2 },
  { question: 'Which language has the most native speakers worldwide?', choices: ['English', 'Spanish', 'Hindi', 'Mandarin Chinese'], answerIndex: 3 },
  { question: 'What is the longest river in the world?', choices: ['Amazon', 'Nile', 'Yangtze', 'Mississippi'], answerIndex: 1 },
  { question: 'Who was the first President of the United States?', choices: ['Jefferson', 'Adams', 'Washington', 'Lincoln'], answerIndex: 2 },
  { question: 'What is 144 ÷ 12?', choices: ['10', '11', '12', '13'], answerIndex: 2 },
  { question: 'Which gas do humans exhale the most of?', choices: ['Oxygen', 'Carbon Dioxide', 'Nitrogen', 'Hydrogen'], answerIndex: 1 },
  { question: 'How many degrees are in a right angle?', choices: ['45°', '90°', '180°', '360°'], answerIndex: 1 },
  { question: 'What is the currency of Japan?', choices: ['Won', 'Yuan', 'Yen', 'Ringgit'], answerIndex: 2 },
  { question: 'Which planet has the most moons in our solar system?', choices: ['Mars', 'Jupiter', 'Saturn', 'Neptune'], answerIndex: 2 },
  { question: 'What is 6 × 7?', choices: ['36', '40', '42', '48'], answerIndex: 2 },
  { question: 'Who wrote "Pride and Prejudice"?', choices: ['Bronte', 'Austen', 'Woolf', 'Christie'], answerIndex: 1 },
  { question: 'What is the tallest mountain in the world?', choices: ['K2', 'Kilimanjaro', 'Everest', 'Denali'], answerIndex: 2 },
  { question: 'How many players are on a standard soccer team on the field?', choices: ['9', '10', '11', '12'], answerIndex: 2 },
  { question: 'What is the chemical symbol for gold?', choices: ['Go', 'Gd', 'Au', 'Ag'], answerIndex: 2 },
  { question: 'What is 20% of 150?', choices: ['20', '25', '30', '35'], answerIndex: 2 },
]

export function getRandomQuestion(excludeText) {
  const pool = EXAM_QUESTIONS.filter((q) => q.question !== excludeText)
  return pool[Math.floor(Math.random() * pool.length)]
}
