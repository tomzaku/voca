import type { ReadingPassage } from './types';

export const farms: ReadingPassage = {
  id: 'read-farms',
  title: 'Farming Without Fields',
  topic: 'Environment',
  level: 2,
  paragraphs: [
    'In a former factory on the edge of a city, lettuces grow in trays stacked from floor to ceiling. There is no soil and no window. Lamps give off a pinkish light, water carries exactly the nutrients the plants require, and a computer controls the temperature. The crop is ready in a few weeks, whatever the weather outside. Supporters of these "vertical farms" believe that they are looking at the future of agriculture. Others see an expensive way of growing salad.',
    'The idea was made popular by Dickson Despommier, a professor at Columbia University in New York. In 1999 he asked his students to calculate how many people could be fed from gardens on the roofs of Manhattan. The answer, about 2 per cent of the population, was disappointing. Despommier then wondered what would happen if the crops were moved indoors and placed on every floor of a tall building. His book on the subject, published in 2010, inspired engineers and investors in many countries, although nobody has ever built the thirty-storey farms that he imagined.',
    'The advantages are real. Because water is collected and used again, an indoor farm needs as little as a twentieth of the amount used in a field. There are few insects, and so little need for chemicals to kill them. Many layers can be stacked on one piece of land, and harvests continue all year. In a place like Singapore, which has hardly any farmland and buys more than 90 per cent of its food from abroad, or in the deserts of the Gulf, these are strong arguments. A lettuce grown round the corner is also fresher than one that has spent a week in a lorry.',
    'The great weakness is light. Outdoors it is free; indoors every bit of it must be paid for. Modern LED lamps are far more efficient than older kinds, but plants turn only a small part of the light they receive into food. In addition, the lamps give off heat, which must be removed by cooling systems that themselves use power. One study found that lettuce from a vertical farm needed many times more energy than the same crop from a heated greenhouse. Unless the electricity comes from clean sources, the farm may do more harm to the climate than the lorries it replaces.',
    'This explains why vertical farms grow what they do. Lettuce and herbs are mostly water, grow quickly, and sell for a high price by weight. Wheat, rice and potatoes, from which the human race gets most of its calories, are a different matter. A group of scientists calculated in 2020 that wheat grown indoors in ten layers could produce several hundred times as much per hectare as a normal field, but they added that the cost of the lighting would make the bread far too expensive to sell.',
    'Investors have learned this lesson painfully. Around 2020 they poured billions of dollars into the industry, attracted by promises of rapid growth. Then the price of electricity rose, borrowing became more expensive, and shoppers proved unwilling to pay much more for a local lettuce. Several of the best-known companies in America and Europe closed or went bankrupt in 2023 and the years around it. Those that remain tend to be smaller and more careful, and some have turned to crops of higher value, such as strawberries or plants used in medicine.',
    'It would be wrong to conclude that the experiment has failed. What has been learned about light and nutrition is already being used in ordinary greenhouses, which take most of their energy from the sun and are likely to remain the cheaper choice in most climates. Vertical farms may find their place in very cold or dry regions, on ships, in research stations, and in raising young plants that are later moved outside. They will not replace the field. Then again, neither did the greenhouse, and nobody now regards that as a disappointment.',
  ],
  groups: [
    {
      kind: 'paragraph',
      questions: [
        { text: 'reasons why some businesses failed', answers: ['F'], proof: 'Then the price of electricity rose, borrowing became more expensive' },
        { text: 'a project carried out by university students', answers: ['B'], proof: 'he asked his students to calculate how many people could be fed' },
        { text: 'a place that imports most of what it eats', answers: ['C'], proof: 'buys more than 90 per cent of its food from abroad' },
        { text: 'why certain crops are preferred to others', answers: ['E'], proof: 'Lettuce and herbs are mostly water, grow quickly, and sell for a high price by weight.' },
        { text: 'situations in which vertical farms could be useful in future', answers: ['G'], proof: 'in very cold or dry regions, on ships, in research stations' },
      ],
    },
    {
      kind: 'truth',
      questions: [
        { text: 'Despommier was pleased with the result of the roof garden study.', answers: ['FALSE'], proof: 'about 2 per cent of the population, was disappointing' },
        { text: 'Indoor farms use less water than fields.', answers: ['TRUE'], proof: 'an indoor farm needs as little as a twentieth of the amount used in a field' },
        { text: 'Food from vertical farms contains more vitamins.', answers: ['NOT GIVEN'] },
        { text: 'Growing wheat indoors would be too costly.', answers: ['TRUE'], proof: 'the cost of the lighting would make the bread far too expensive to sell' },
      ],
    },
    {
      kind: 'choice',
      questions: [
        {
          text: 'What does the writer say about the heat from the lamps?',
          options: ['It helps the plants grow.', 'More energy is needed to remove it.', 'It is used to warm nearby buildings.', 'LED lamps have ended the problem.'],
          answers: ['B'], proof: 'must be removed by cooling systems that themselves use power',
        },
        {
          text: 'What did investors discover about shoppers?',
          options: ['They preferred strawberries to lettuce.', 'They did not trust food grown indoors.', 'They did not want to pay a lot more for local food.', 'They bought less salad than before.'],
          answers: ['C'], proof: 'shoppers proved unwilling to pay much more for a local lettuce',
        },
        {
          text: 'Why does the writer mention greenhouses at the end?',
          options: ['to show that an invention can be useful without replacing fields', 'to show that they are no longer needed', 'to explain how vertical farms began', 'to argue that both kinds of farm are too expensive'],
          answers: ['A'], proof: 'neither did the greenhouse, and nobody now regards that as a disappointment',
        },
        {
          text: 'What is the writer\'s opinion of vertical farms?',
          options: ['They are a complete failure.', 'They will feed most of the world.', 'They should not receive any more money.', 'They have a limited but real use.'],
          answers: ['D'], proof: 'It would be wrong to conclude that the experiment has failed.',
        },
      ],
    },
  ],
};
