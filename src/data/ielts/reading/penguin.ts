import type { ReadingPassage } from './types';

export const penguin: ReadingPassage = {
  id: 'read-penguin',
  title: 'Raising a Family in the Coldest Place on Earth',
  topic: 'Nature',
  level: 1,
  paragraphs: [
    'Most birds have their young in spring, when the weather is kind and food is easy to find. The emperor penguin does the opposite. It is the only bird that breeds during the Antarctic winter, when it is dark for most of the day, the temperature can fall below minus 40 degrees and the wind may reach 150 kilometres an hour. The reason is one of timing. A young emperor needs about five months to grow, and it must be ready to go to sea in summer, when the ice breaks up and there is most food.',
    'The year begins in March or April, when the adults leave the water and walk across the sea ice to the place where they were born. This may be more than a hundred kilometres away. They make no nest, for there is nothing to make one from. In May or early June each female lays a single egg and passes it carefully to her partner. The egg must not touch the ice for more than a few moments, or it will freeze. The female, who has eaten nothing for weeks, then goes back to the sea to feed.',
    'The male is left holding the egg. He balances it on his feet and covers it with a fold of warm skin, and he stands like this for about sixty-five days. During all that time he does not eat. By the end of the winter he has gone without food for almost four months and has lost nearly half his weight.',
    'No bird could survive this alone. Male emperors stand close together in large groups called huddles, sometimes of several thousand birds. In the middle it may be warmer than 20 degrees, even while a storm is blowing outside. Films that have been speeded up show that a huddle is never quite still. Every minute or so the birds take tiny steps, and the movement passes through the group like a wave. In this way those on the outside gradually move in, and no one stays in the cold for too long.',
    'If all goes well, the female returns soon after the egg opens. She has to find her partner among thousands of birds that look the same, and she does so by his call, which is different from that of every other male. If she is late, the father can keep the young bird alive for a few days with a kind of milk produced in his throat. When she arrives, with a stomach full of fish, he is often unwilling to give up the baby. Then at last he sets off for the sea, and the parents take turns to fetch food until summer.',
    'Emperors are also the best divers of all birds. They usually hunt at between 100 and 200 metres, but one was recorded at a depth of more than 560 metres, and another stayed under water for over thirty minutes. Their bones are solid, unlike those of birds that fly, so that they do not break under pressure, and their hearts slow down to save oxygen.',
    'For a long time it was difficult to know how many emperors there were, because their colonies are so hard to reach. The answer has come from space. The birds themselves are too small to be seen clearly, but the brown stains they leave on the ice show up well in satellite pictures, and more than sixty colonies are now known. The pictures have also brought bad news. In 2022 the ice in one region broke up early, before the young had grown the feathers that keep out water, and thousands are believed to have drowned. If the sea ice continues to shrink, scientists fear that most colonies could be lost by the end of the century.',
  ],
  groups: [
    {
      kind: 'headings',
      headings: [
        'Counting birds from above',
        'Sharing the warmth',
        'Why winter is the right time',
        'Enemies in the water',
        'Built for deep water',
        'A long wait without a meal',
        'Finding each other again',
        'A walk, an egg and a goodbye',
        'How the young learn to swim',
      ],
      questions: [
        { text: 'A', answers: ['iii'], proof: 'it must be ready to go to sea in summer' },
        { text: 'B', answers: ['viii'], proof: 'each female lays a single egg and passes it carefully to her partner' },
        { text: 'C', answers: ['vi'], proof: 'he has gone without food for almost four months' },
        { text: 'D', answers: ['ii'], proof: 'those on the outside gradually move in, and no one stays in the cold for too long' },
        { text: 'E', answers: ['vii'], proof: 'She has to find her partner among thousands of birds that look the same' },
        { text: 'F', answers: ['v'], proof: 'Emperors are also the best divers of all birds.' },
        { text: 'G', answers: ['i'], proof: 'show up well in satellite pictures' },
      ],
    },
    {
      kind: 'gaps',
      maxWords: 1,
      questions: [
        { text: 'The male keeps the egg on his ___.', answers: ['feet'], proof: 'He balances it on his feet' },
        { text: 'The female recognises her partner by his ___.', answers: ['call'], proof: 'she does so by his call' },
        { text: 'A father can feed the young bird with ___ from his throat.', answers: ['milk'], proof: 'a kind of milk produced in his throat' },
        { text: 'Emperors have solid ___, which helps them to dive.', answers: ['bones'], proof: 'Their bones are solid' },
        { text: 'Colonies can be found from space because of the brown ___ on the ice.', answers: ['stains'], proof: 'the brown stains they leave on the ice' },
        { text: 'Young birds drowned in 2022 because they did not yet have the right ___.', answers: ['feathers'], proof: 'before the young had grown the feathers that keep out water' },
      ],
    },
  ],
};
