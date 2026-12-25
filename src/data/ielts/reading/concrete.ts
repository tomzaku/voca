import type { ReadingPassage } from './types';

export const concrete: ReadingPassage = {
  id: 'read-concrete',
  title: 'The Trouble with Concrete',
  topic: 'Technology',
  level: 2,
  paragraphs: [
    'After water, concrete is the most widely used substance on Earth. It is in our homes, bridges, dams and roads, and yet it attracts little attention, except from those who think it ugly. The recipe is simple. Sand and gravel are mixed with water and cement, a grey powder that reacts with the water and binds everything together. The mixture can be poured into almost any shape, needs few skills to use, will not burn, and is made from materials that can be found nearly everywhere. No other building material offers so much for so little money.',
    'The Romans understood its value. They built harbours, baths and temples with it, and the great dome of the Pantheon in Rome, finished in about AD 128, is still the largest in the world to be made of concrete without any metal inside to support it. Their secret was partly volcanic ash, which they added to the mixture. In 2023 a team of researchers suggested another. Small white lumps in Roman concrete, long dismissed as a sign of careless mixing, seem to have allowed it to repair itself: when a crack lets in water, the lumps dissolve and then harden again, filling the gap.',
    'Modern concrete is stronger in one respect and weaker in another. Concrete resists being pressed but breaks easily when it is pulled or bent. In the nineteenth century builders found that steel bars placed inside it would solve the problem, and this reinforced concrete made possible the tall buildings and long bridges of the modern city. But steel rusts. Water and salt slowly find their way in, the rusting metal expands, and the concrete around it splits. Many structures of the twentieth century were designed to last for only fifty to a hundred years, and a great number of them are now in need of expensive repairs.',
    'The more serious difficulty lies in the cement. To make it, limestone is heated with clay to about 1,450 degrees Celsius. Heating a kiln to such a temperature takes a great deal of fuel, but that is the smaller part of the problem. As limestone gets hot it breaks down and gives off carbon dioxide, and this accounts for more than half of the total released. Even a factory run entirely on clean energy would therefore go on producing the gas. Altogether, cement is responsible for around 8 per cent of the carbon dioxide that human beings put into the air, far more than flying.',
    'Engineers are attacking the problem from several directions. The easiest step is to use less cement by replacing part of it with other powders, such as ash from coal power stations or waste from the making of steel. Both have been used for decades, but supplies are expected to shrink as coal plants close and steelmakers change their methods. Certain kinds of clay, which are plentiful in Africa and Asia, look more promising. Other companies hope to catch the carbon dioxide as it leaves the factory and store it under the sea bed, although this adds considerably to the cost.',
    'New materials face an obstacle that has nothing to do with chemistry. Construction is a cautious industry, and for good reason, since a mistake may cost lives. Building rules in many countries do not simply say how strong concrete must be; they state what must go into it. A company with a better recipe may have to wait years for approval, and an engineer who chooses it takes a personal risk for no personal reward. Some experts argue that changing these rules would do more good than any discovery in the laboratory.',
    'There is also a simpler answer, which is to build with less. Studies of finished buildings have found that many contain far more concrete than safety requires, because it is cheaper to pour extra than to pay someone to calculate the exact amount. Floors can be made thinner by giving them a curved shape, old frames can be kept when a building is modernised, and wood can take the place of concrete in buildings of moderate height. None of this will make concrete disappear, nor should it. For a growing city that needs clean water and safe homes, there is often no substitute. The aim is to stop treating it as though it cost nothing.',
  ],
  groups: [
    {
      kind: 'paragraph',
      questions: [
        { text: 'a reason why useful inventions are slow to be adopted', answers: ['F'], proof: 'A company with a better recipe may have to wait years for approval' },
        { text: 'a new explanation for the long life of ancient buildings', answers: ['B'], proof: 'seem to have allowed it to repair itself' },
        { text: 'a comparison between the effects of two industries on the air', answers: ['D'], proof: 'far more than flying' },
        { text: 'a list of concrete\'s advantages', answers: ['A'], proof: 'needs few skills to use, will not burn' },
      ],
    },
    {
      kind: 'choice',
      questions: [
        {
          text: 'What do we learn about the white lumps in Roman concrete?',
          options: ['They were made of volcanic ash.', 'They made the concrete lighter.', 'They were once thought to be a mistake.', 'They were found only in the Pantheon.'],
          answers: ['C'], proof: 'long dismissed as a sign of careless mixing',
        },
        {
          text: 'Why would clean energy not be enough to solve the problem of cement?',
          options: ['The limestone itself releases carbon dioxide.', 'It cannot produce enough heat.', 'It costs more than other fuel.', 'Factories are far from power stations.'],
          answers: ['A'], proof: 'As limestone gets hot it breaks down and gives off carbon dioxide',
        },
        {
          text: 'What is the disadvantage of using ash from coal power stations?',
          options: ['It makes concrete weaker.', 'It has not been properly tested.', 'It is dangerous to handle.', 'There will be less of it in future.'],
          answers: ['D'], proof: 'supplies are expected to shrink as coal plants close',
        },
        {
          text: 'Why do many buildings contain too much concrete?',
          options: ['Safety rules demand it.', 'It saves the cost of working out what is needed.', 'Owners want thicker floors.', 'Builders do not trust the material.'],
          answers: ['B'], proof: 'it is cheaper to pour extra than to pay someone to calculate the exact amount',
        },
      ],
    },
    {
      kind: 'gaps',
      maxWords: 2,
      questions: [
        { text: 'Placing ___ inside concrete stops it breaking when it is bent.', answers: ['steel bars'], proof: 'steel bars placed inside it would solve the problem' },
        { text: 'Concrete splits when the metal inside it rusts and ___.', answers: ['expands'], proof: 'the rusting metal expands' },
        { text: 'Some companies want to store carbon dioxide under the ___.', answers: ['sea bed', 'seabed'], proof: 'store it under the sea bed' },
        { text: 'Floors with a ___ shape can be thinner.', answers: ['curved'], proof: 'Floors can be made thinner by giving them a curved shape' },
        { text: 'In buildings that are not too high, ___ can be used instead of concrete.', answers: ['wood'], proof: 'wood can take the place of concrete in buildings of moderate height' },
      ],
    },
  ],
};
