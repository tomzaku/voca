import type { ReadingPassage } from './types';

export const lighthouse: ReadingPassage = {
  id: 'read-lighthouse',
  title: 'Four Towers on a Dangerous Rock',
  topic: 'Technology',
  level: 1,
  paragraphs: [
    'About twenty kilometres south-west of the English port of Plymouth lies a group of rocks called the Eddystone. At high tide they are almost hidden by the sea, and for centuries they were feared by every sailor entering the English Channel. Some captains were so anxious to avoid them that they sailed too far south and were wrecked on the coast of France instead. Everyone agreed that a light was needed. Hardly anyone believed that one could be built on a rock in the open sea.',
    'The first person to try was Henry Winstanley, a showman and inventor who had lost two of his own ships there. Work began in 1696 and could be done only in summer, when the sea was calm enough for boats to land. England was at war with France, and at one point a French ship seized Winstanley and carried him away. King Louis XIV ordered his release, saying that he was at war with England, not with humanity. The light was first lit in November 1698. Winstanley was so proud of his wooden tower that he wished to be inside it during the greatest storm there ever was. In November 1703 his wish came true. The storm swept away the tower and everyone in it.',
    'The second lighthouse, designed by John Rudyerd and completed in 1709, was a smooth cone of wood around a core of brick and stone. It lasted for almost fifty years. Then, one night in December 1755, the top caught fire. The keeper on duty, Henry Hall, who was said to be ninety-four, threw buckets of water upwards at the flames, but could not stop them. The three men inside escaped on to the rock and were saved by boat.',
    'The task of replacing it was given to John Smeaton, who is often called the father of civil engineering. Smeaton said that he took the shape of his tower from an oak tree, which is wide at the bottom, narrow higher up, and rarely blown over by the wind. He built it entirely of stone, and cut the blocks so that each one locked into those beside it like the pieces of a puzzle. He also needed a cement that would harden under water. After many experiments he found that the best kind was made from limestone containing clay, a discovery that later helped others to develop modern cement.',
    'Smeaton\'s tower was lit in October 1759 by twenty-four candles. It stood for more than 120 years and became a model for lighthouses in many countries. In the end it was not the tower that failed but the rock below it. The sea had worn away a cave underneath, and the building shook whenever a large wave struck. A new lighthouse, taller and wider, was built on a nearby part of the reef by James Douglass and opened in 1882. It is still in use.',
    'The people of Plymouth did not want to lose Smeaton\'s tower. They raised the money to take down the upper part, stone by stone, and put it up again on a hill above the town, where visitors can climb it today. The base was too strong to be removed easily and was left where it was. It can still be seen beside its replacement, more than two and a half centuries after it was built.',
    'Life in the modern lighthouse has changed too. In 1982 it became the first of the British lighthouses standing out at sea to work without keepers, and its light and equipment are now checked from an office on land. Ships today find their position by satellite, and some people ask whether lighthouses are necessary at all. Sailors tend to answer that electronic equipment can break down, and that on a dark night there is still nothing as comforting as a light.',
  ],
  groups: [
    {
      kind: 'truth',
      questions: [
        { text: 'Some ships were wrecked in France because they were trying to avoid the Eddystone.', answers: ['TRUE'], proof: 'they sailed too far south and were wrecked on the coast of France instead' },
        { text: 'Winstanley was able to work on his lighthouse all year.', answers: ['FALSE'], proof: 'could be done only in summer' },
        { text: 'The French king wanted to keep Winstanley as a prisoner.', answers: ['FALSE'], proof: 'King Louis XIV ordered his release' },
        { text: 'Rudyerd had built other lighthouses before the Eddystone.', answers: ['NOT GIVEN'] },
        { text: 'The men in the second lighthouse survived the fire.', answers: ['TRUE'], proof: 'The three men inside escaped on to the rock and were saved by boat.' },
        { text: 'The Eddystone lighthouse has no keepers today.', answers: ['TRUE'], proof: 'to work without keepers' },
      ],
    },
    {
      kind: 'gaps',
      maxWords: 2,
      questions: [
        { text: 'Smeaton copied the shape of an ___ for his tower.', answers: ['oak tree', 'oak'], proof: 'he took the shape of his tower from an oak tree' },
        { text: 'Each block of stone was ___ into the ones next to it.', answers: ['locked'], proof: 'each one locked into those beside it' },
        { text: 'The best cement was made from limestone with ___ in it.', answers: ['clay'], proof: 'the best kind was made from limestone containing clay' },
        { text: 'Smeaton\'s light came from twenty-four ___.', answers: ['candles'], proof: 'was lit in October 1759 by twenty-four candles' },
        { text: 'The sea had made a ___ in the rock below the tower.', answers: ['cave'], proof: 'The sea had worn away a cave underneath' },
        { text: 'The upper part of the tower now stands on a ___ in Plymouth.', answers: ['hill'], proof: 'put it up again on a hill above the town' },
        { text: 'Modern ships use ___ to find out where they are.', answers: ['satellite', 'satellites'], proof: 'Ships today find their position by satellite' },
      ],
    },
  ],
};
