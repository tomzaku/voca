import type { ReadingPassage } from './types';

export const container: ReadingPassage = {
  id: 'read-container',
  title: 'The Box That Shrank the World',
  topic: 'Business',
  level: 2,
  paragraphs: [
    'On 26 April 1956 an old oil tanker called the Ideal X left the port of Newark, near New York, bound for Houston in Texas. On its deck stood fifty-eight metal boxes, each the size of a truck trailer without its wheels. Few people at the dock can have thought they were watching anything historic. Yet the modern pattern of trade, in which a shirt may be sewn on one continent and sold on another for a few dollars, depends to a remarkable degree on that box.',
    'Until then, cargo had been loaded much as it had been for centuries. Sacks, barrels, crates and bales arrived at the dock separately, and gangs of workers carried or hoisted them aboard and fitted them into the hold piece by piece. A typical ship might carry two hundred thousand separate items. It could easily spend as long tied up in port as it did at sea, and most of the cost of an ocean voyage arose not on the ocean but at either end of it. Theft was so common that whisky was a well-known risk.',
    'The man behind the Ideal X was not a sailor. Malcom McLean had built up one of the largest trucking companies in the United States, and what annoyed him was watching his drivers wait for hours to be unloaded. His first idea was to drive whole trailers on to ships. He soon saw that the wheels wasted space, and that if the body of the trailer could be lifted off, the boxes could be stacked. Metal boxes had been used on railways and ships before. What was new was McLean\'s understanding that the industry\'s real business was moving goods, not sailing ships, and that everything from cranes to trucks had to be redesigned to suit the box.',
    'The savings were startling. By the usual estimate, loading loose cargo in 1956 cost $5.86 a ton. Loading the Ideal X cost less than sixteen cents a ton. Even so, the idea spread slowly at first. Different companies used boxes of different sizes, which could not be lifted by one another\'s cranes or stacked on one another\'s ships. Years of argument in international committees were needed before standard lengths, and a standard fitting for the corners, were agreed in the 1960s. The United States military then gave the system a powerful push by using it to supply its forces in Vietnam.',
    'For dock workers the box was a disaster. In New York and London, whole districts had lived by the docks, and jobs often passed from father to son. A container terminal needed only a fraction of the workers. There were bitter strikes. On the west coast of the United States the union took a different course, accepting the machines in 1960 in return for guaranteed pay and pensions, but in most places jobs simply vanished.',
    'Ports suffered too. The new terminals needed deep water, good road and rail links and, above all, wide areas of flat land where boxes could be stored. Old harbours in the middle of cities had none to spare. The quays of Manhattan and the docks of east London emptied within about twenty years, while little-known places took the trade. Felixstowe, a minor English harbour in the 1950s, became the country\'s largest container port. Many of the abandoned docks have since been rebuilt as offices and expensive flats.',
    'Economists still argue over how much of the growth of world trade should be credited to the container, since taxes on imports were falling in the same period. Few doubt that its influence was great. Once transport cost almost nothing, a factory no longer had to be close to its customers or its suppliers, and companies began to divide production among several countries. The box itself has scarcely changed since the 1960s. It is a plain steel case with a wooden floor and doors at one end, and it has no engine and no moving parts beyond its doors. Its power lay in persuading everyone else to change around it.',
  ],
  groups: [
    {
      kind: 'gaps',
      maxWords: 2,
      questions: [
        { text: 'The Ideal X had originally been built as an ___.', answers: ['oil tanker'], proof: 'an old oil tanker called the Ideal X' },
        { text: 'Before containers, ships often spent as much time in ___ as at sea.', answers: ['port'], proof: 'spend as long tied up in port as it did at sea' },
        { text: 'McLean had made his money from ___.', answers: ['trucking'], proof: 'one of the largest trucking companies in the United States' },
        { text: 'He realised that the ___ of the trailers took up too much room.', answers: ['wheels'], proof: 'the wheels wasted space' },
        { text: 'Containers needed the same lengths and the same fitting for their ___.', answers: ['corners'], proof: 'a standard fitting for the corners' },
      ],
    },
    {
      kind: 'truth',
      questions: [
        { text: 'McLean was the first person to transport goods in metal boxes.', answers: ['FALSE'], proof: 'Metal boxes had been used on railways and ships before.' },
        { text: 'Loading the Ideal X was far cheaper than loading loose cargo.', answers: ['TRUE'], proof: 'Loading the Ideal X cost less than sixteen cents a ton.' },
        { text: 'The American military designed its own size of container for Vietnam.', answers: ['NOT GIVEN'] },
        { text: 'Dock workers on the west coast of the United States accepted the machines in exchange for benefits.', answers: ['TRUE'], proof: 'accepting the machines in 1960 in return for guaranteed pay and pensions' },
        { text: 'Felixstowe was already a major port in the 1950s.', answers: ['FALSE'], proof: 'Felixstowe, a minor English harbour in the 1950s' },
      ],
    },
    {
      kind: 'choice',
      questions: [
        {
          text: 'According to the writer, what was McLean\'s most original contribution?',
          options: ['Inventing a stronger metal box.', 'Seeing that the whole system had to fit the box.', 'Building ships that sailed faster.', 'Persuading unions to accept lower pay.'],
          answers: ['B'], proof: 'everything from cranes to trucks had to be redesigned to suit the box',
        },
        {
          text: 'Why did old city harbours lose their trade?',
          options: ['Their workers were too expensive.', 'Their taxes were too high.', 'They did not have enough land.', 'They were damaged by theft.'],
          answers: ['C'], proof: 'Old harbours in the middle of cities had none to spare.',
        },
        {
          text: 'What do economists disagree about?',
          options: ['How far the container explains the growth of trade.', 'Whether the container affected trade at all.', 'Whether import taxes fell.', 'Who should pay for new ports.'],
          answers: ['A'], proof: 'Economists still argue over how much of the growth of world trade should be credited to the container',
        },
      ],
    },
  ],
};
