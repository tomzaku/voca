import type { ReadingPassage } from './types';

export const bees: ReadingPassage = {
  id: 'read-bees',
  title: 'The Dance That Gives Directions',
  topic: 'Nature',
  level: 1,
  paragraphs: [
    'If you put a dish of sugar water in a garden, it may be hours before a honeybee finds it. Once one bee has been there, however, dozens may arrive within a short time. People had noticed this since ancient times, and concluded that the first bee must somehow tell the others. How an insect with a brain smaller than a grain of rice could do such a thing remained a mystery until the twentieth century.',
    'The answer was found by the Austrian scientist Karl von Frisch. He kept bees in a hive with glass walls and marked them with spots of paint, so that he could follow individual animals. A bee that had found food, he saw, came home and danced on the surface of the comb, while others crowded round and followed her with their antennae. At first he believed that the dance simply announced that there was food. In the 1940s he realised that it also said where the food was.',
    'The most important form is known as the waggle dance. The bee runs forward in a straight line, shaking her body from side to side, then circles back to the start and repeats the run, turning left one time and right the next. The length of the shaking run gives the distance: the longer it lasts, the further away the flowers are. If the food is especially good, she dances with more energy and repeats the run more often.',
    'The direction is given in an even more surprising way. Bees find their way outside by using the sun, but inside the hive it is dark and the comb hangs vertically. The dancer therefore uses "up" to stand for the sun. If she runs straight up the comb, the food lies in the direction of the sun. If she runs at an angle of forty degrees to the right of vertical, the others must fly forty degrees to the right of it. She even allows for the sun\'s movement across the sky while she has been indoors.',
    'Not everyone was convinced. In the 1960s the American biologist Adrian Wenner argued that bees found food by following smells, and that the dance, though real, was not understood by those who watched it. The argument went on for years and led to better experiments. In one, a small mechanical bee was made to dance in the hive, and real bees flew to the area it described. In another, published in 2005, scientists attached tiny radar devices to bees that had followed a dance. They flew directly to the right area, but often needed smell or sight to find the exact spot.',
    'Dances are used for more than food. When a colony becomes too large, thousands of bees leave with the old queen and gather on a branch while a few hundred of the most experienced look for a new home. Each of them returns and dances for the place she has found. Those who have discovered a good hole in a tree dance for longer and win more followers, while support for poorer places dies away. In the end nearly all the dancers agree, and the whole group flies off together.',
    'Von Frisch received a Nobel Prize for his work in 1973. Today his discovery has practical uses. Because the dances can be read by humans, researchers can film them and draw maps showing where bees are feeding, without following a single one across the countryside. Such maps have shown, for example, that bees in parts of England must fly much further to find food in summer than in spring. This helps farmers and local councils to decide where, and when, more flowers are needed.',
  ],
  groups: [
    {
      kind: 'paragraph',
      questions: [
        { text: 'how bees choose a new place to live', answers: ['F'], proof: 'Each of them returns and dances for the place she has found.' },
        { text: 'an explanation that competed with von Frisch\'s', answers: ['E'], proof: 'argued that bees found food by following smells' },
        { text: 'how knowledge of the dance helps people today', answers: ['G'], proof: 'draw maps showing where bees are feeding' },
        { text: 'how von Frisch recognised particular bees', answers: ['B'], proof: 'marked them with spots of paint' },
      ],
    },
    {
      kind: 'choice',
      questions: [
        {
          text: 'What tells other bees how far away the food is?',
          options: ['how long the shaking run lasts', 'how fast the bee circles', 'which way the bee turns', 'how many bees are dancing'],
          answers: ['A'], proof: 'the longer it lasts, the further away the flowers are',
        },
        {
          text: 'What does it mean if a bee runs straight up the comb?',
          options: ['The food is very near.', 'The food is high above the ground.', 'The food is towards the sun.', 'The food is of good quality.'],
          answers: ['C'], proof: 'If she runs straight up the comb, the food lies in the direction of the sun.',
        },
        {
          text: 'What did the experiment published in 2005 show?',
          options: ['Bees do not understand the dance.', 'The dance leads bees to the area but not always the exact place.', 'Bees prefer a mechanical dancer to a real one.', 'Bees never use smell to find food.'],
          answers: ['B'], proof: 'They flew directly to the right area, but often needed smell or sight to find the exact spot.',
        },
      ],
    },
    {
      kind: 'truth',
      questions: [
        { text: 'Von Frisch understood the full meaning of the dance as soon as he saw it.', answers: ['FALSE'], proof: 'At first he believed that the dance simply announced that there was food.' },
        { text: 'A bee dances with more energy when the food is very good.', answers: ['TRUE'], proof: 'If the food is especially good, she dances with more energy' },
        { text: 'The dancer takes account of how the sun moves.', answers: ['TRUE'], proof: 'She even allows for the sun\'s movement across the sky' },
        { text: 'Wenner later changed his mind about the dance.', answers: ['NOT GIVEN'] },
        { text: 'The queen chooses the new home for the group.', answers: ['FALSE'], proof: 'a few hundred of the most experienced look for a new home' },
        { text: 'Bees in parts of England fly further for food in spring than in summer.', answers: ['FALSE'], proof: 'must fly much further to find food in summer than in spring' },
      ],
    },
  ],
};
