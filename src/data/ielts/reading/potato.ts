import type { ReadingPassage } from './types';

export const potato: ReadingPassage = {
  id: 'read-potato',
  title: 'The Vegetable That Europe Did Not Want',
  topic: 'History',
  level: 1,
  paragraphs: [
    'The potato is now grown in well over a hundred countries, but its home is the high Andes of South America. People living near Lake Titicaca, on the border of modern Peru and Bolivia, began to farm it some 8,000 years ago. Wild potatoes were small, bitter and often poisonous, and it took many generations of careful choice to turn them into something good to eat.',
    'The farmers of the Andes also solved the problem of storage. They left potatoes outside on cold nights to freeze, let them warm in the sun by day, and walked on them to press out the water. After several days the result was chuño, a light, dry food that could be kept for years. The Inca state filled its storehouses with it, both to feed its armies and to protect its people when harvests were poor. Chuño is still made in the same way today.',
    'Spanish ships carried the potato to Europe in the second half of the sixteenth century. It was not a success at first. Europeans were used to growing grain from seed, and a plant that grew from pieces of itself under the ground seemed strange. Some people noticed that it was related to poisonous plants, and others believed that it caused disease. For a long time it was grown mainly as a curiosity in gardens, or given to animals.',
    'Hunger and clever publicity changed people\'s minds. Antoine-Augustin Parmentier, a French army chemist, had been fed on potatoes as a prisoner of war in Prussia and had stayed healthy. Back in France he set out to make the vegetable fashionable. He served dinners at which potatoes appeared in many dishes, and presented the king and queen with potato flowers. According to a popular story, he also placed guards around his potato field near Paris by day and sent them away at night, so that local people would think the crop valuable and steal it.',
    'Once accepted, the potato had a remarkable effect. A field of potatoes could feed far more people than the same field planted with wheat, and the crop did well in cool, wet places where grain often failed. Because it stayed hidden in the soil, it was also harder for passing soldiers to take. Many historians believe that the potato was one of the reasons why the population of northern Europe grew so quickly in the eighteenth and nineteenth centuries.',
    'There was danger in depending on it too heavily, however. By the 1840s millions of poor people in Ireland ate little else, and most of them grew a single variety, the Lumper. In 1845 a disease that turned potatoes black and soft arrived from across the Atlantic. Because the plants were so alike, none could resist it. The harvest failed again and again. About a million people died, and at least a million more left the country.',
    'Scientists have not forgotten that lesson. The International Potato Center, in the Peruvian capital, Lima, looks after thousands of different kinds of potato, many of them collected from farmers in the Andes. Some can survive frost, others need little water, and a few can fight off the disease that ruined Ireland. Plant breeders use this collection to develop stronger crops for a warmer world. The answer to the potato\'s future problems, in other words, may well lie in the place where its story began.',
  ],
  groups: [
    {
      kind: 'truth',
      questions: [
        { text: 'Wild potatoes were safe to eat.', answers: ['FALSE'], proof: 'Wild potatoes were small, bitter and often poisonous' },
        { text: 'Chuño could be stored for a long time.', answers: ['TRUE'], proof: 'a light, dry food that could be kept for years' },
        { text: 'The Spanish sold chuño in Europe.', answers: ['NOT GIVEN'] },
        { text: 'Europeans welcomed the potato as soon as it arrived.', answers: ['FALSE'], proof: 'It was not a success at first.' },
        { text: 'Parmentier ate potatoes while he was a prisoner.', answers: ['TRUE'], proof: 'had been fed on potatoes as a prisoner of war in Prussia' },
        { text: 'The French king ordered farmers to grow potatoes.', answers: ['NOT GIVEN'] },
        { text: 'Most poor Irish farmers grew several varieties of potato.', answers: ['FALSE'], proof: 'most of them grew a single variety, the Lumper' },
      ],
    },
    {
      kind: 'gaps',
      maxWords: 1,
      questions: [
        { text: 'The Inca kept chuño to feed their ___ and to prepare for bad harvests.', answers: ['armies'], proof: 'both to feed its armies' },
        { text: 'Parmentier gave the king and queen potato ___.', answers: ['flowers'], proof: 'presented the king and queen with potato flowers' },
        { text: 'It is said that Parmentier put ___ around his field during the day.', answers: ['guards'], proof: 'he also placed guards around his potato field near Paris by day' },
        { text: 'Potatoes fed more people than the same area of ___.', answers: ['wheat'], proof: 'far more people than the same field planted with wheat' },
        { text: 'It was difficult for ___ to take potatoes because they were underground.', answers: ['soldiers'], proof: 'harder for passing soldiers to take' },
        { text: 'Some potatoes in the Lima collection can survive ___.', answers: ['frost'], proof: 'Some can survive frost' },
      ],
    },
  ],
};
