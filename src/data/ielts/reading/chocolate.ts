import type { ReadingPassage } from './types';

export const chocolate: ReadingPassage = {
  id: 'read-chocolate',
  title: 'From Bitter Drink to Sweet Bar',
  topic: 'Food',
  level: 1,
  paragraphs: [
    'For most of its history chocolate was something to drink, not something to eat. The tree it comes from, the cacao, is a native of the forests of South America, where scientists have found traces of its use more than 5,000 years old. Later it was grown widely in Central America and Mexico. The Maya roasted and ground the seeds and mixed them with water, chilli and maize, then poured the liquid from one cup to another to give it a thick foam.',
    'Among the Aztecs, who ruled much of Mexico in the fifteenth century, cacao was too valuable for everyday use. The drink was served to rulers, warriors and important guests, and the seeds themselves were used as money. A document from the sixteenth century lists what they could buy: one seed for a large tomato, for example, and a hundred for a good turkey hen. Some people even made false seeds out of clay or dough in order to cheat traders.',
    'The Spanish did not care for the bitter taste, but they learned to like the drink once sugar had been added and it was served hot. By the seventeenth century it had become fashionable among the rich in Spain, France and England. In London, chocolate houses opened where gentlemen met to drink, play cards and argue about politics. Ordinary people could not afford it, since both the cacao and the sugar had to be brought across the ocean, and both were produced by the labour of enslaved people.',
    'Two inventions of the nineteenth century changed chocolate completely. In 1828 a Dutch company run by the van Houten family patented a press that squeezed much of the fat, known as cocoa butter, out of the beans. What remained could be made into a powder that mixed easily with water. Then, in 1847, the English firm of J. S. Fry and Sons found that if some of the melted fat was put back, together with sugar, the mixture could be pressed into a mould. The result was the first modern chocolate bar.',
    'The next steps were taken in Switzerland. Daniel Peter spent years trying to combine chocolate with milk, but the water in the milk spoiled the mixture. The solution came from his neighbour Henri Nestlé, who had developed a dried milk for babies, and by the middle of the 1870s Peter had a milk chocolate that he could sell. In 1879 Rodolphe Lindt built a machine that stirred liquid chocolate for hours or even days. Until then chocolate had been rough and hard to chew. Lindt\'s melted on the tongue.',
    'Chocolate is now a huge business, yet the people who grow cacao see little of the profit. About two-thirds of the world\'s supply comes from West Africa, above all from Ivory Coast and Ghana, where most of it is grown on small family farms. Many farmers earn very little, and some have never tasted a chocolate bar. Several schemes promise them a better price, although experts disagree about how much difference these have made.',
    'The tree itself is another worry. Cacao grows only in a narrow band near the equator, needs plenty of rain, and is easily attacked by disease. In the 1980s and 1990s a fungus destroyed most of the crop in the Brazilian state of Bahia. Researchers are now searching the forests of the Amazon for wild trees that can resist such diseases or live with less water. The future of a favourite sweet may depend on plants that nobody has yet found.',
  ],
  groups: [
    {
      kind: 'paragraph',
      questions: [
        { text: 'an example of people trying to deceive others', answers: ['B'], proof: 'Some people even made false seeds out of clay or dough in order to cheat traders.' },
        { text: 'places where people met to drink chocolate', answers: ['C'], proof: 'chocolate houses opened where gentlemen met to drink, play cards and argue about politics' },
        { text: 'the invention of a way to make chocolate smoother', answers: ['E'], proof: 'a machine that stirred liquid chocolate for hours or even days' },
        { text: 'a disease that ruined one area\'s cacao', answers: ['G'], proof: 'a fungus destroyed most of the crop in the Brazilian state of Bahia' },
        { text: 'how unfairly the money from chocolate is shared', answers: ['F'], proof: 'the people who grow cacao see little of the profit' },
      ],
    },
    {
      kind: 'truth',
      questions: [
        { text: 'The Maya added chilli to their chocolate drink.', answers: ['TRUE'], proof: 'mixed them with water, chilli and maize' },
        { text: 'The Spanish enjoyed the taste of chocolate from the beginning.', answers: ['FALSE'], proof: 'The Spanish did not care for the bitter taste' },
        { text: 'Fry\'s first chocolate bar was expensive to buy.', answers: ['NOT GIVEN'] },
        { text: 'Most West African cacao is grown on large farms owned by companies.', answers: ['FALSE'], proof: 'most of it is grown on small family farms' },
      ],
    },
    {
      kind: 'gaps',
      maxWords: 1,
      questions: [
        { text: 'The Aztecs used cacao seeds as ___.', answers: ['money'], proof: 'the seeds themselves were used as money' },
        { text: 'The van Houten press removed much of the ___ from the beans.', answers: ['fat'], proof: 'a press that squeezed much of the fat, known as cocoa butter, out of the beans' },
        { text: 'Peter succeeded by using a dried milk that was made for ___.', answers: ['babies'], proof: 'who had developed a dried milk for babies' },
        { text: 'Cacao can be grown only near the ___.', answers: ['equator'], proof: 'Cacao grows only in a narrow band near the equator' },
      ],
    },
  ],
};
