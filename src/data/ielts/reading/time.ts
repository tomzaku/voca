import type { ReadingPassage } from './types';

export const time: ReadingPassage = {
  id: 'read-time',
  title: 'When Every Town Had Its Own Time',
  topic: 'History',
  level: 2,
  paragraphs: [
    'Until the nineteenth century, noon was a local affair. It was the moment when the sun stood highest in the sky, and since the Earth turns from west to east, that moment came earlier in one town than in another to the west of it. Clocks in Bristol ran about ten minutes behind those in London. Hardly anyone was troubled by this. A traveller going by coach took most of a day to cover the distance, and coachmen carried watches that could be adjusted to gain or lose the necessary minutes on the way.',
    'The railways made such arrangements unworkable. Trains moved so fast that small differences mattered, and a timetable that used a different time for each station was a puzzle for passengers. It was also a hazard. Where two trains shared a single track, a misunderstanding of a few minutes could be fatal. In 1840 the Great Western Railway ordered that London time should be kept at all its stations, and within a few years most other British companies had done the same.',
    'Towns did not always follow willingly. Some saw railway time as an attempt by the capital to impose its habits on everyone else. For years a number of public clocks were fitted with two minute hands, one for local time and one for London. The law was slower still. In 1858 a court in Dorset had to consider the case of a man who had lost because he was not present when it opened at ten. By the town clock he was on time; by the clock in the courtroom, set to London, he was late. On appeal, the judges decided that local time was the correct one. Not until 1880 did Parliament make a single time legal throughout Great Britain.',
    'In North America the confusion was on another scale. The United States stretches across a continent, and by the 1870s its railways were using dozens of different times. Large stations displayed a row of clocks, one for each company. Several people proposed dividing the country into broad zones, each an hour apart. In the end the railways acted without waiting for the government. On 18 November 1883, a Sunday, they changed to the new system together. In many cities people gathered to watch the clocks being stopped or moved forward, and newspapers called it "the day of two noons".',
    'One of the strongest supporters of the idea was Sandford Fleming, a Scottish-born engineer who had helped to plan Canada\'s railways. The story goes that he became interested in the subject after missing a train in Ireland in 1876, because the timetable had printed "p.m." where it should have said "a.m.". Fleming thought on a grand scale. He wanted a single clock for the entire planet, divided into twenty-four hours, with local zones based upon it, and he wrote to governments and scientific societies everywhere to argue his case.',
    'In October 1884 representatives of twenty-five nations met in Washington to choose the line from which the world\'s time and longitude would be measured. Greenwich, in London, was the favourite for a practical reason: more than two-thirds of the world\'s shipping already used charts based on it. The French delegates argued for a neutral line that belonged to no great power, but found little support. When the vote was taken, only San Domingo opposed Greenwich, while France and Brazil abstained. France continued to use Paris time until 1911, and even then its law avoided any mention of Greenwich.',
    'The conference is often said to have created time zones, but it did not. It had no power to tell nations how to set their clocks, and they adopted the system one by one over the following decades. Politics has shaped the map ever since. China, which is wide enough for five zones, has used only one since 1949. India chose a time half an hour away from its neighbours, and Nepal differs from India by a further fifteen minutes. The sun has long ceased to decide when it is noon. That is now a matter for governments, and they are free to change their minds.',
  ],
  groups: [
    {
      kind: 'headings',
      headings: [
        'An international choice, and one unhappy nation',
        'Private companies act on their own',
        'How clocks were first invented',
        'Speed turns a small difference into a danger',
        'National decisions, not nature',
        'Resistance outside the capital',
        'A time when differences did not matter',
        'One man\'s plan for the whole world',
        'Why sailors refused to change',
      ],
      questions: [
        { text: 'A', answers: ['vii'], proof: 'Hardly anyone was troubled by this.' },
        { text: 'B', answers: ['iv'], proof: 'a misunderstanding of a few minutes could be fatal' },
        { text: 'C', answers: ['vi'], proof: 'Some saw railway time as an attempt by the capital to impose its habits on everyone else.' },
        { text: 'D', answers: ['ii'], proof: 'the railways acted without waiting for the government' },
        { text: 'E', answers: ['viii'], proof: 'He wanted a single clock for the entire planet' },
        { text: 'F', answers: ['i'], proof: 'France continued to use Paris time until 1911' },
        { text: 'G', answers: ['v'], proof: 'That is now a matter for governments' },
      ],
    },
    {
      kind: 'truth',
      questions: [
        { text: 'Clocks in Bristol used to show an earlier time than those in London.', answers: ['TRUE'], proof: 'Clocks in Bristol ran about ten minutes behind those in London.' },
        { text: 'In the Dorset case, the judges finally accepted London time.', answers: ['FALSE'], proof: 'the judges decided that local time was the correct one' },
        { text: 'The Washington conference lasted longer than had been planned.', answers: ['NOT GIVEN'] },
      ],
    },
    {
      kind: 'gaps',
      maxWords: 2,
      questions: [
        { text: 'Some public clocks had two ___ to show both times.', answers: ['minute hands'], proof: 'fitted with two minute hands' },
        { text: 'Fleming is said to have missed a train because of a mistake in a ___.', answers: ['timetable'], proof: 'the timetable had printed "p.m." where it should have said "a.m."' },
        { text: 'Most of the world\'s shipping already used ___ based on Greenwich.', answers: ['charts'], proof: 'shipping already used charts based on it' },
      ],
    },
  ],
};
