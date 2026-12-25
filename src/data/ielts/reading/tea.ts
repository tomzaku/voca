import type { ReadingPassage } from './types';

export const tea: ReadingPassage = {
  id: 'read-tea',
  title: 'How Tea Conquered the World',
  topic: 'Food',
  level: 1,
  paragraphs: [
    'According to a Chinese legend, tea was discovered by an emperor nearly 5,000 years ago, when some leaves fell into the water that his servant was boiling. The real beginning is unknown, but the plant is certainly native to the area where south-west China meets its neighbours. The oldest physical evidence was found in the tomb of an emperor who died in 141 BC. Among the goods buried with him was a box of leaves, which scientists identified in 2016 as tea.',
    'At first tea was mainly a medicine. By the eighth century it had become China\'s national drink, and a writer called Lu Yu had produced the first book on the subject, describing the best water, the best cups and the right way to prepare it. In his day the leaves were pressed into hard cakes, which were easy to carry and were sometimes used as money. Buddhist monks, who drank tea to stay awake during long hours of prayer, took it to Japan.',
    'Tea reached Europe in 1610 in Dutch ships. In England it was a rarity until 1662, when King Charles II married the Portuguese princess Catherine of Braganza, who had drunk it since childhood and made it popular at court. It was very expensive, partly because the government placed a heavy tax on it. Families kept their tea in locked boxes. Smugglers brought in huge amounts secretly, and dishonest traders mixed it with other leaves, or even with sheep\'s dung. When the tax was cut sharply in 1784, the smuggling stopped almost at once and tea became a drink for everyone.',
    'By then Britain was buying so much tea that it had a problem. China wanted little that Britain produced and asked to be paid in silver. British merchants found another way to pay by selling opium, grown in India, to Chinese smugglers. When China tried to stop this trade, Britain went to war in 1839. The results of its victory, including British control of Hong Kong, were felt for more than a century.',
    'Britain also wished to grow tea for itself. In 1848 the East India Company sent a Scottish plant collector, Robert Fortune, to China to learn how it was done. Foreigners were not allowed to travel far inland, so he shaved the front of his head and dressed as a Chinese merchant. He sent thousands of plants and a group of skilled workers to India. He also made a discovery that surprised people at home: green tea and black tea came from the same plant and were only treated differently after picking.',
    'Most of Fortune\'s plants died, but a local kind of tea already grew wild in Assam, in north-east India, and it did better in the heat. Large plantations were cut out of the forest there and later in Ceylon, now Sri Lanka, where tea replaced coffee after a disease had killed the coffee bushes. Working conditions were terrible, and many labourers died. By 1900 Britain was buying far more tea from India and Ceylon than from China.',
    'The tea bag, in which most British tea is now made, appears to have been an accident. Around 1908 a New York merchant, Thomas Sullivan, is said to have sent customers samples of tea in small silk bags. They were supposed to open them, but some put the whole bag into the pot and found it convenient. Today tea is the most popular drink in the world after water. Turkey drinks more of it per person than any other country, and China is once again the largest producer.',
  ],
  groups: [
    {
      kind: 'truth',
      questions: [
        { text: 'Tea was found among objects buried with a Chinese emperor.', answers: ['TRUE'], proof: 'Among the goods buried with him was a box of leaves' },
        { text: 'Lu Yu was a Buddhist monk.', answers: ['NOT GIVEN'] },
        { text: 'Catherine of Braganza first tasted tea in England.', answers: ['FALSE'], proof: 'who had drunk it since childhood' },
        { text: 'Smuggling increased after the tax on tea was cut.', answers: ['FALSE'], proof: 'the smuggling stopped almost at once' },
        { text: 'Britain paid for all its tea with silver.', answers: ['FALSE'], proof: 'British merchants found another way to pay by selling opium' },
        { text: 'Green and black tea are made from the same plant.', answers: ['TRUE'], proof: 'green tea and black tea came from the same plant' },
      ],
    },
    {
      kind: 'gaps',
      maxWords: 1,
      questions: [
        { text: 'Before it was a popular drink, tea was used as a ___.', answers: ['medicine'], proof: 'At first tea was mainly a medicine.' },
        { text: 'Monks drank tea so that they could stay ___.', answers: ['awake'], proof: 'who drank tea to stay awake during long hours of prayer' },
        { text: 'Tea was so valuable that families kept it in ___ boxes.', answers: ['locked'], proof: 'Families kept their tea in locked boxes.' },
        { text: 'Fortune travelled in China dressed as a ___.', answers: ['merchant'], proof: 'dressed as a Chinese merchant' },
        { text: 'In Ceylon, tea was planted instead of ___.', answers: ['coffee'], proof: 'where tea replaced coffee' },
        { text: 'Sullivan\'s samples of tea were sent in bags made of ___.', answers: ['silk'], proof: 'samples of tea in small silk bags' },
        { text: 'The people of ___ drink the most tea per person.', answers: ['Turkey'], proof: 'Turkey drinks more of it per person than any other country' },
      ],
    },
  ],
};
