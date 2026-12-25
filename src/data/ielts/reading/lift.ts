import type { ReadingPassage } from './types';

export const lift: ReadingPassage = {
  id: 'read-lift',
  title: 'The Machine That Raised the Skyline',
  topic: 'Technology',
  level: 2,
  paragraphs: [
    'At an exhibition in New York in 1854 a man named Elisha Otis stood on a platform high above the crowd and ordered that the rope holding it be cut. The audience gasped. The platform dropped a few centimetres and stopped. "All safe, gentlemen," Otis is said to have announced. Machines for lifting goods had existed since ancient times, but ropes broke, and few people cared to ride in them. What Otis had invented was not the lift but a brake: when the rope lost its tension, a strong spring opened and pushed two bars into teeth on the rails at either side.',
    'Success was not immediate. The first passenger lift with his brake was installed in a New York shop in 1857, and it was removed after a few years because customers preferred the stairs. Early lifts were slow and driven by steam, and they were treated as small rooms, with benches, carpets and mirrors. Only when hotels and offices began to use them, from about 1870, did their real importance become clear.',
    'Before the lift, the best rooms in a building were near the ground. The rich lived on the first or second floor, and the higher one climbed, the smaller the rooms and the poorer the people, until one reached the servants under the roof. Few buildings had more than six floors, as nobody would pay to climb any further. The lift turned this order upside down. The top floors, with their light, clean air and views, became the most expensive of all, and a word was needed for the luxurious apartments placed there. Until the 1920s "penthouse" had meant little more than a shed.',
    'The lift did not create the skyscraper by itself. A tall building with thick stone walls would have had hardly any space on its lower floors, and it took the steel frame, developed in Chicago in the 1880s, to solve that problem. But neither invention was of much use without the other. Once electric motors had replaced steam, and lifts were hung from cables with a weight at the other end to balance them, there seemed to be no limit. By 1931 the Empire State Building had 102 floors and more than sixty lifts.',
    'There is, however, a limit, and it is set by space rather than by engineering. The more people a building holds, the more lifts it needs, and each takes a slice out of every floor it passes. Beyond a certain height the extra floors hardly pay for the space that is lost. Architects have replied with "sky lobbies", where passengers change from fast lifts to local ones as they might between trains. Another answer is to group people by destination: they choose a floor before entering and are told which lift to take, so that each makes fewer stops.',
    'The weight of the cable is a difficulty too. In very tall buildings a steel cable is so heavy that most of the motor\'s work goes into lifting the cable and not the passengers, and beyond about 500 metres it is no longer practical. In 2013 a Finnish company introduced a cable made of carbon fibre, which is much lighter and could travel twice as far. A German firm has tested a lift with no cables at all. Moved by magnets, it can go sideways as well as up and down, and several cars can use the same shaft.',
    'Lifts have also been a problem for students of human behaviour. People stand as far from each other as they can, face the door and look at the numbers. They hate to wait, although the wait seems shorter if there is a mirror nearby, a trick that building managers have used for decades. The button for closing the door comforts them, even though in many buildings it has no effect. Yet the statistics are on the side of the machine. Lifts carry hundreds of millions of people every day, and mile for mile it is far more dangerous to take the stairs.',
  ],
  groups: [
    {
      kind: 'headings',
      headings: [
        'Lighter cables, or none at all',
        'A brave demonstration',
        'The rich move to the top',
        'Why lifts are bad for your health',
        'How we act in a small space',
        'A partner for the steel frame',
        'A slow beginning',
        'Too many lifts, too little room',
        'The rules for building in Chicago',
      ],
      questions: [
        { text: 'A', answers: ['ii'], proof: 'ordered that the rope holding it be cut' },
        { text: 'B', answers: ['vii'], proof: 'Success was not immediate.' },
        { text: 'C', answers: ['iii'], proof: 'became the most expensive of all' },
        { text: 'D', answers: ['vi'], proof: 'neither invention was of much use without the other' },
        { text: 'E', answers: ['viii'], proof: 'each takes a slice out of every floor it passes' },
        { text: 'F', answers: ['i'], proof: 'A German firm has tested a lift with no cables at all.' },
        { text: 'G', answers: ['v'], proof: 'People stand as far from each other as they can' },
      ],
    },
    {
      kind: 'gaps',
      maxWords: 2,
      questions: [
        { text: 'Otis\'s real invention was a ___ that stopped a falling lift.', answers: ['brake'], proof: 'What Otis had invented was not the lift but a brake' },
        { text: 'The first passenger lift was taken out because shoppers liked the ___ better.', answers: ['stairs'], proof: 'customers preferred the stairs' },
        { text: 'In "sky lobbies" people change to ___ lifts.', answers: ['local'], proof: 'passengers change from fast lifts to local ones' },
        { text: 'A cable made of ___ is lighter than one made of steel.', answers: ['carbon fibre', 'carbon fiber'], proof: 'a cable made of carbon fibre, which is much lighter' },
      ],
    },
    {
      kind: 'truth',
      questions: [
        { text: 'The Empire State Building was more expensive than planned.', answers: ['NOT GIVEN'] },
        { text: 'A mirror can make waiting for a lift feel shorter.', answers: ['TRUE'], proof: 'the wait seems shorter if there is a mirror nearby' },
        { text: 'Taking the stairs is safer than using a lift.', answers: ['FALSE'], proof: 'it is far more dangerous to take the stairs' },
      ],
    },
  ],
};
