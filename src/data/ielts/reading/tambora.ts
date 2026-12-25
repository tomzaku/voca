import type { ReadingPassage } from './types';

export const tambora: ReadingPassage = {
  id: 'read-tambora',
  title: 'The Year Without a Summer',
  topic: 'Environment',
  level: 1,
  paragraphs: [
    'On the evening of 10 April 1815, Mount Tambora, on the Indonesian island of Sumbawa, exploded. It was the largest eruption in recorded history. The sound was heard on Sumatra, some 2,000 kilometres away, where people took it for the firing of guns. The mountain lost about a third of its height. Around 10,000 people died at once, and tens of thousands more on Sumbawa and the nearby island of Lombok died later of hunger and disease, because ash had buried their fields.',
    'What happened next was understood by nobody at the time. Along with the ash, the volcano had thrown an enormous quantity of sulphur gas more than forty kilometres into the air. Ash falls to the ground within weeks, but the gas formed a thin veil of tiny drops, which the winds spread around the planet. For two or three years this veil sent some of the sun\'s light back into space. On average the world became less than one degree cooler, but in some regions the change was far greater.',
    'In New England, in the north-east of the United States, 1816 was remembered as "the year without a summer". Snow fell in June, and there was frost in every month. Farmers planted their maize, saw it killed, and planted again. The price of grain rose sharply. Thousands of families gave up and moved west, to Ohio and beyond, in search of better land and kinder weather.',
    'Europe suffered even more, since it was only just recovering from years of war. It rained for week after week, and the harvest rotted in the fields. In Switzerland people ate moss and cats. In Germany 1817 was known as "the year of the beggar". Hungry crowds attacked bakeries and stopped carts of grain from leaving their towns. In Ireland the failure of the crops was followed by an outbreak of typhus, a disease that spreads quickly among people who are weak and crowded together.',
    'In Asia the rains on which farmers depended were disturbed. In the Chinese province of Yunnan the rice failed three years in succession. Some historians believe that many farmers there then turned to growing opium, which survived better and sold for more. In India the monsoon came late and then brought floods, and a new and deadly form of cholera appeared in Bengal. From there it eventually spread around the world, although scientists still disagree about whether the weather was responsible.',
    'The strange weather left its mark on culture as well. In June 1816 a group of young English writers were staying beside Lake Geneva. Kept indoors by storms, they agreed that each would write a ghost story. One of them, the eighteen-year-old Mary Shelley, began the tale that became Frankenstein. The painter J. M. W. Turner filled his pictures with glowing red and yellow skies, which may show the effect of the dust that was still in the air. And in Germany, where horses were dying because there were no oats to feed them, Karl Drais invented a two-wheeled machine to replace them. Some historians see a connection, though others doubt it.',
    'No one then linked these events to a mountain on the other side of the world. News of the eruption had reached Europe, but it seemed to be a distant tragedy. Only in the twentieth century did scientists put the pieces together, with the help of old weather records, tree rings and layers of sulphur in the ice of Greenland and Antarctica. The story is a reminder of how closely the parts of the planet are connected. Another eruption of the same size will certainly happen one day, and it will have not one billion people to feed, as in 1815, but more than eight.',
  ],
  groups: [
    {
      kind: 'paragraph',
      questions: [
        { text: 'works of art and literature that were influenced by the weather', answers: ['F'], proof: 'began the tale that became Frankenstein' },
        { text: 'how scientists discovered the cause of the events', answers: ['G'], proof: 'with the help of old weather records, tree rings and layers of sulphur' },
        { text: 'people moving to another part of their country', answers: ['C'], proof: 'Thousands of families gave up and moved west' },
        { text: 'an explanation of how a volcano can cool the Earth', answers: ['B'], proof: 'this veil sent some of the sun\'s light back into space' },
        { text: 'farmers changing to a different crop', answers: ['E'], proof: 'many farmers there then turned to growing opium' },
      ],
    },
    {
      kind: 'truth',
      questions: [
        { text: 'People on Sumatra thought that the noise came from guns.', answers: ['TRUE'], proof: 'where people took it for the firing of guns' },
        { text: 'The ash stayed in the air longer than the gas.', answers: ['FALSE'], proof: 'Ash falls to the ground within weeks' },
        { text: 'The number of people in Ohio doubled after 1816.', answers: ['NOT GIVEN'] },
        { text: 'It is certain that the weather caused the new form of cholera.', answers: ['FALSE'], proof: 'scientists still disagree about whether the weather was responsible' },
      ],
    },
    {
      kind: 'gaps',
      maxWords: 1,
      questions: [
        { text: 'In New England there was ___ in every month of 1816.', answers: ['frost'], proof: 'there was frost in every month' },
        { text: 'In Europe the harvest was destroyed by too much ___.', answers: ['rain'], proof: 'It rained for week after week' },
        { text: 'The writers near Lake Geneva each agreed to write a ___ story.', answers: ['ghost'], proof: 'each would write a ghost story' },
        { text: 'Drais\'s machine may have been invented to replace ___.', answers: ['horses'], proof: 'where horses were dying because there were no oats to feed them' },
      ],
    },
  ],
};
