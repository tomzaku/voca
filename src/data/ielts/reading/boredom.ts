import type { ReadingPassage } from './types';

export const boredom: ReadingPassage = {
  id: 'read-boredom',
  title: 'In Search of Boredom',
  topic: 'Psychology',
  level: 3,
  paragraphs: [
    'In 2014 a team led by the psychologist Timothy Wilson, of the University of Virginia, asked volunteers to sit alone in an empty room for up to fifteen minutes with nothing to do but think. Most did not enjoy it. In a further experiment there was one distraction: a button that delivered an electric shock. All the participants had already tried it, and those of interest to the researchers had said that they would pay money not to feel it again. Left alone with their thoughts, two thirds of the men and a quarter of the women pressed it nevertheless. An unpleasant sensation, it appeared, was preferable to none.',
    'The English word "boredom" is surprisingly recent. It is not recorded until the middle of the nineteenth century, when Charles Dickens used it several times in Bleak House, and some scholars have proposed that the feeling itself is a product of modern life, with its factory hours and its leisure to be filled. This seems unlikely. Roman writers complained of something very similar, and the monks of the early Christian deserts knew a condition called acedia, which came upon them towards midday, made the sun appear to stand still and filled them with hatred of their cells. What is modern is perhaps the belief that we have a right not to be bored.',
    'Psychologists have found it harder to define than one might suppose. It is not the same as having nothing to do, for one can be bored in a busy office and content on an empty beach. Nor is it a kind of laziness. The Canadian researcher John Eastwood and his colleagues describe it as the state of wanting, but being unable, to engage in satisfying activity. The bored person is not without desire. He has a desire with nothing to attach itself to, and time, on which he would otherwise not spend a thought, becomes painfully noticeable.',
    'If that is right, boredom may serve a purpose. Pain tells us to take our hand from the fire, and boredom, on this view, tells us that what we are doing is no longer worth our while and that we should look elsewhere. An animal that never tired of a berry bush would never discover the next valley. The signal says nothing, however, about where to go. People who are easily bored are more likely than others to gamble, to drive dangerously and to eat too much, and it is they, too, who report the greatest difficulty in finding meaning in their lives.',
    'A more cheerful claim is that boredom makes us creative. In a British study of 2014, participants who had first been made to copy numbers from a telephone directory thought of more uses for a pair of plastic cups than those who had gone straight to the task. The result was widely reported, and it has encouraged many parents to leave their children to amuse themselves. It should be treated with some caution. The groups were small, the uses proposed were not all good ones, and other researchers have obtained mixed results. A wandering mind sometimes returns with a treasure. More often it comes back empty-handed.',
    'What has certainly changed is the ease with which boredom can be avoided. A queue, a lift or a red light once obliged us to endure our own company for a minute or two. Now a telephone is always within reach. One might expect the result to be a less bored population, but several surveys of young people point the other way: levels of reported boredom appear to have risen since about 2010, just as the devices became universal. A possible explanation was offered by experiments published in 2024. Participants who were free to jump from one video to another, in order to escape the dull parts, were more bored than those who had to watch a single one to the end.',
    'The finding deserves reflection. Interest, it suggests, is not simply a property of things, which some possess and others lack. It is partly the product of attention, and attention takes time to settle. Whoever leaves at the first sign of dullness never gives a book, a landscape or a person the chance to become interesting. This is no argument for tedious meetings, nor for telling those with monotonous jobs that their suffering is good for them. But it may be that we have misunderstood the signal. Boredom does not always mean that there is nothing here. Sometimes it only means that we have not yet begun to look.',
  ],
  groups: [
    {
      kind: 'choice',
      questions: [
        {
          text: 'What did Wilson\'s experiment show?',
          options: ['Women think more than men.', 'People enjoy being alone for short periods.', 'Some people prefer discomfort to having nothing to do.', 'Electric shocks help people to think.'],
          answers: ['C'], proof: 'An unpleasant sensation, it appeared, was preferable to none.',
        },
        {
          text: 'What does the writer think about the idea that boredom is a modern feeling?',
          options: ['It is probably wrong.', 'It has been proved by historians.', 'It is true only of factory workers.', 'It was invented by Dickens.'],
          answers: ['A'], proof: 'Roman writers complained of something very similar',
        },
        {
          text: 'According to Eastwood\'s definition, a bored person',
          options: ['has no wishes.', 'is too tired to act.', 'has too much work.', 'wants to be involved in something but cannot.'],
          answers: ['D'], proof: 'the state of wanting, but being unable, to engage in satisfying activity',
        },
        {
          text: 'What is the writer\'s main point in the last paragraph?',
          options: ['Boring jobs are good for people.', 'Things may become interesting if we give them time.', 'Books are more interesting than videos.', 'We should listen to boredom and leave quickly.'],
          answers: ['B'], proof: 'It is partly the product of attention, and attention takes time to settle.',
        },
      ],
    },
    {
      kind: 'paragraph',
      questions: [
        { text: 'a comparison between boredom and a physical feeling', answers: ['D'], proof: 'Pain tells us to take our hand from the fire' },
        { text: 'an unexpected effect of being able to change activity freely', answers: ['F'], proof: 'were more bored than those who had to watch a single one to the end' },
        { text: 'reasons for doubting a popular piece of research', answers: ['E'], proof: 'The groups were small, the uses proposed were not all good ones' },
        { text: 'a religious group who suffered from a kind of boredom', answers: ['B'], proof: 'the monks of the early Christian deserts knew a condition called acedia' },
      ],
    },
    {
      kind: 'truth',
      questions: [
        { text: 'The people in Wilson\'s experiment did not know what the shock felt like.', answers: ['FALSE'], proof: 'All the participants had already tried it' },
        { text: 'A person can be bored while being busy.', answers: ['TRUE'], proof: 'one can be bored in a busy office' },
        { text: 'People who are easily bored are more likely to take risks when driving.', answers: ['TRUE'], proof: 'more likely than others to gamble, to drive dangerously' },
        { text: 'The British study was carried out with children.', answers: ['NOT GIVEN'] },
        { text: 'Surveys suggest that young people are less bored than before 2010.', answers: ['FALSE'], proof: 'levels of reported boredom appear to have risen since about 2010' },
      ],
    },
  ],
};
