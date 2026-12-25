import type { ReadingPassage } from './types';

export const qwerty: ReadingPassage = {
  id: 'read-qwerty',
  title: 'Why Your Keyboard Makes No Sense',
  topic: 'Technology',
  level: 2,
  paragraphs: [
    'The letters on an English keyboard seem to have been scattered at random. The most common letter of all, E, is not beneath a resting finger; the strong first finger of the right hand rests on J, one of the rarest. Billions of people have nevertheless learned this arrangement, known as QWERTY from the first six letters of its top row, and few of them have ever asked where it came from. The usual answer is a neat little story, and it is probably not true.',
    'The arrangement was developed by Christopher Latham Sholes, a newspaper editor in Milwaukee who, with several partners, patented a typewriter in 1868. His early machines had keys like those of a piano, with the letters more or less in alphabetical order. Over the next few years he moved them about repeatedly. In 1873 the design was sold to E. Remington and Sons, a maker of guns and sewing machines that was looking for new products now that the Civil War was over, and the Remington typewriter went on sale the following year with a keyboard very close to the modern one.',
    'According to the popular account, Sholes wanted to slow typists down. The metal arms that carried the letters tended to hit each other and stick if two neighbouring ones were used in quick succession, so he is said to have placed common pairs of letters far apart. There is something in this, but the details do not fit. E and R, which form one of the most frequent pairs in English, sit side by side. Nor would there have been much sense in slowing down typists in the early 1870s, when hardly any existed.',
    'In 2011 two researchers at Kyoto University, Koichi and Motoko Yasuoka, proposed a different explanation. Among the first people to test the machine were telegraph operators, who had to write down messages as they arrived in Morse code. They found an alphabetical keyboard confusing. In the American version of Morse at that time, for instance, the signal for Z was easily mistaken for the letters SE, and an operator could not be sure which was meant until the next letter came. It was helpful, therefore, to have Z, S and E close together. The keyboard, in this view, grew out of the needs of its users.',
    'Rivals soon appeared. The best known was patented in 1936 by August Dvorak, a professor of education in Seattle, who put all the vowels and the commonest consonants in the middle row. He claimed that his keyboard could be learned faster, reduced mistakes and was less tiring. Tests by the United States Navy during the Second World War seemed to support him, reporting that the cost of retraining typists was recovered within days. It later emerged, however, that Dvorak himself had probably been involved in the tests. When the government carried out a more careful study in 1956, it found no advantage great enough to justify a change.',
    'For economists the case has become a famous puzzle. In 1985 Paul David used it to argue that markets do not always choose the best product. Once typists had been trained on QWERTY, offices bought QWERTY machines, and because offices had those machines, new typists learned to use them. An early lead, perhaps gained by chance, had become impossible to overturn. Two other economists, Stan Liebowitz and Stephen Margolis, replied five years later that the whole argument rested on the belief that Dvorak\'s keyboard was much better, for which the evidence was poor. If the difference is small, they said, there is no failure to explain.',
    'The debate has not been settled, but the keyboard has. The metal arms that shaped it vanished long ago, and on a telephone, where most people type with two thumbs, neither QWERTY nor its rivals were designed for the job. Software now guesses what we mean and corrects our errors, which makes the position of the keys matter less than ever. It would be easy to change them, since on a screen they are only pictures. That almost nobody does so suggests that what we value in a tool is not always that it is the best one. Often it is enough that we already know how to use it.',
  ],
  groups: [
    {
      kind: 'headings',
      headings: [
        'A rival whose evidence was doubted',
        'The machine and its makers',
        'An odd design that few people question',
        'How to learn to type quickly',
        'Problems with the traditional story',
        'Familiar is good enough',
        'Two views of what the case proves',
        'The influence of early users',
        'Why typewriters became cheaper',
      ],
      questions: [
        { text: 'A', answers: ['iii'], proof: 'few of them have ever asked where it came from' },
        { text: 'B', answers: ['ii'], proof: 'The arrangement was developed by Christopher Latham Sholes' },
        { text: 'C', answers: ['v'], proof: 'There is something in this, but the details do not fit.' },
        { text: 'D', answers: ['viii'], proof: 'grew out of the needs of its users' },
        { text: 'E', answers: ['i'], proof: 'Dvorak himself had probably been involved in the tests' },
        { text: 'F', answers: ['vii'], proof: 'For economists the case has become a famous puzzle.' },
        { text: 'G', answers: ['vi'], proof: 'Often it is enough that we already know how to use it.' },
      ],
    },
    {
      kind: 'truth',
      questions: [
        { text: 'Remington had made other products before typewriters.', answers: ['TRUE'], proof: 'a maker of guns and sewing machines' },
        { text: 'E and R are far apart on the QWERTY keyboard.', answers: ['FALSE'], proof: 'sit side by side' },
        { text: 'Sholes became rich from the sale of his design.', answers: ['NOT GIVEN'] },
      ],
    },
    {
      kind: 'gaps',
      maxWords: 2,
      questions: [
        { text: 'The keys of Sholes\'s first machines were like those of a ___.', answers: ['piano'], proof: 'His early machines had keys like those of a piano' },
        { text: 'Some of the first people to try the typewriter were ___ who worked with Morse code.', answers: ['telegraph operators', 'operators'], proof: 'Among the first people to test the machine were telegraph operators' },
        { text: 'Dvorak placed all the ___ in the middle row.', answers: ['vowels'], proof: 'who put all the vowels and the commonest consonants in the middle row' },
      ],
    },
  ],
};
