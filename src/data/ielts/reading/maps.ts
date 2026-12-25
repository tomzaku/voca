import type { ReadingPassage } from './types';

export const maps: ReadingPassage = {
  id: 'read-maps',
  title: 'Every Map Tells a Useful Lie',
  topic: 'Geography',
  level: 3,
  paragraphs: [
    'A globe can be faithful to the Earth in a way that no flat map can. Anyone who has tried to press the peel of an orange flat on a table knows the difficulty: it must be stretched or torn. In 1827 the mathematician Carl Friedrich Gauss showed that this is no mere practical problem. A curved surface like a sphere cannot be flattened without distortion of some kind. Map-makers are therefore not choosing between true maps and false ones. They are choosing what to get wrong.',
    'The most famous choice was made in 1569 by Gerardus Mercator. His world map was meant for navigation at sea, and it has one property of immense value to a sailor: a course held at a constant compass bearing appears on it as a straight line. To achieve this, Mercator had to stretch the map more and more towards the poles. The price is paid in area. Greenland looks about as large as Africa, although Africa is some fourteen times bigger. Mercator did not hide this. The fault lies less with him than with those who, centuries later, hung a chart for sailors on the walls of schoolrooms.',
    'In 1973 the German historian Arno Peters presented what he called a fair alternative. His map showed every country at its correct relative size, and he accused the Mercator map of flattering Europe at the expense of the tropics. The message struck a chord, and aid organisations and churches distributed millions of copies. Professional cartographers were less impressed. They pointed out that the method had already been published in the nineteenth century by a Scottish clergyman, James Gall, that many other equal-area maps existed, and that this one bought its accuracy of size by badly distorting shape, pulling Africa and South America out like wet washing on a line.',
    'Some of the best-loved maps give up accuracy altogether. When Harry Beck, an engineering draughtsman, proposed a new plan of the London Underground in 1931, he reasoned that passengers below ground have no interest in what lies above them. They want to know which line to take and where to change. He drew the lines only as verticals, horizontals and diagonals and spaced the stations evenly, whatever the true distances. The management thought it too radical and at first turned it down. A trial printing two years later was snapped up by the public, and the approach has since been copied by transport systems all over the world.',
    'Beck\'s design shows how willingly we trust a map, even against the evidence of our feet. Research on travellers in London has suggested that they are influenced more by distances on the diagram than by actual journey times, and that a good number choose slower routes because these look shorter on paper. In the centre of the city, visitors regularly take a train between stations that are only a few minutes\' walk apart. The map has not lied to them, exactly. It has answered a question different from the one they were asking.',
    'It might be thought that digital maps have put an end to such difficulties. In some respects they have made them harder to notice. The leading online maps long used a version of Mercator\'s method, for a sensible reason: it keeps the angles of street corners correct however far one zooms in. But a digital map also makes choices that a paper one could not. Which shops and restaurants appear may depend on who is looking and on who has paid. Borders in disputed regions have been drawn differently for users in different countries. Two people may now stand side by side, consult the same service and see different worlds.',
    'The geographer Mark Monmonier, whose book How to Lie with Maps has been in print since 1991, insists that this is no reason to give up on them. A good map, in his view, tells many small lies in order to help its reader see the truth, since a map that left nothing out would be as large and as confusing as the ground itself. What is needed is not perfect maps but more suspicious readers. The questions to ask are the ones we should put to any account of the world: who made it, for what purpose, and what has been left out?',
  ],
  groups: [
    {
      kind: 'paragraph',
      questions: [
        { text: 'evidence that a map can lead people to make poor choices', answers: ['E'], proof: 'a good number choose slower routes because these look shorter on paper' },
        { text: 'a mathematical reason why flat maps cannot be perfect', answers: ['A'], proof: 'A curved surface like a sphere cannot be flattened without distortion of some kind.' },
        { text: 'a claim that an idea was not as new as it seemed', answers: ['C'], proof: 'the method had already been published in the nineteenth century' },
        { text: 'an example of a map being used for something it was not made for', answers: ['B'], proof: 'hung a chart for sailors on the walls of schoolrooms' },
        { text: 'advice on how to read any map', answers: ['G'], proof: 'who made it, for what purpose, and what has been left out?' },
      ],
    },
    {
      kind: 'choice',
      questions: [
        {
          text: 'What does the writer suggest about Mercator?',
          options: ['He wanted to make Europe look important.', 'He should not be blamed for how his map was later used.', 'He did not know that his map distorted size.', 'He copied his method from sailors.'],
          answers: ['B'], proof: 'The fault lies less with him than with those who, centuries later,',
        },
        {
          text: 'What did cartographers criticise about the Peters map?',
          options: ['It made shapes look wrong.', 'It showed countries at the wrong size.', 'It was too expensive to print.', 'It left out small countries.'],
          answers: ['A'], proof: 'bought its accuracy of size by badly distorting shape',
        },
        {
          text: 'How did the Underground\'s managers first react to Beck\'s plan?',
          options: ['They asked him to add distances.', 'They printed it at once.', 'They rejected it.', 'They tested it on staff.'],
          answers: ['C'], proof: 'The management thought it too radical and at first turned it down.',
        },
        {
          text: 'What is Monmonier\'s opinion of maps?',
          options: ['They should show as much as possible.', 'They are less honest than they used to be.', 'They should be made only by experts.', 'They have to leave things out to be useful.'],
          answers: ['D'], proof: 'a map that left nothing out would be as large and as confusing as the ground itself',
        },
      ],
    },
    {
      kind: 'gaps',
      maxWords: 2,
      questions: [
        { text: 'On Mercator\'s map, a constant compass bearing appears as a ___.', answers: ['straight line'], proof: 'a course held at a constant compass bearing appears on it as a straight line' },
        { text: 'Copies of the Peters map were given out by churches and ___.', answers: ['aid organisations', 'aid organizations'], proof: 'aid organisations and churches distributed millions of copies' },
        { text: 'Beck placed the ___ at equal distances on his plan.', answers: ['stations'], proof: 'spaced the stations evenly' },
        { text: 'Online maps used Mercator\'s method because it shows the ___ of street corners correctly.', answers: ['angles'], proof: 'it keeps the angles of street corners correct' },
      ],
    },
  ],
};
