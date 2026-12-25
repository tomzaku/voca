import type { ReadingPassage } from './types';

export const forgetting: ReadingPassage = {
  id: 'read-forgetting',
  title: 'In Praise of Forgetting',
  topic: 'Psychology',
  level: 3,
  paragraphs: [
    'Forgetting is usually spoken of as a fault, a leak in the vessel of memory. The scientific study of it began in the 1880s with the German psychologist Hermann Ebbinghaus, who used himself as his only subject. To avoid the help that familiar words would give, he made up lists of meaningless syllables, learned them until he could repeat them perfectly, and measured how much effort it took to learn them again after various delays. The losses were steep at first and then levelled out: more disappeared in the first hour than in the following day. This "forgetting curve" has been reproduced many times since, most recently with methods close to his own.',
    'For a long time the obvious explanation was decay, the idea that a memory simply fades unless it is used. It is hard to prove, because time never passes without other things happening. In a well-known experiment of 1924, John Jenkins and Karl Dallenbach found that students who slept after learning a list remembered far more of it than students who stayed awake for the same number of hours. If the mere passing of time were responsible, the two groups should have done equally badly. The authors concluded that forgetting is less a matter of decay than of interference: new experiences get in the way of old ones. Later work has complicated the picture by showing that sleep itself actively strengthens memories.',
    'A further possibility is that much of what we call forgotten is not lost but merely out of reach. Most people have had the experience of a name that will not come and then arrives unasked an hour later. In the 1970s Duncan Godden and Alan Baddeley asked divers to learn words either under water or on the shore, and found that they recalled them better in the place where they had learned them. The information was there in both cases. What differed was the presence of the right cue. An attempt to repeat the study, published in 2021, failed to find the effect, however, and psychologists now treat its size with some caution.',
    'If forgetting were only a failure, one might expect evolution to have reduced it. An increasing number of researchers believe that it is useful, and perhaps even that the brain works at it. The argument, set out by the neuroscientists Blake Richards and Paul Frankland among others, is that the purpose of memory is not to store the past but to guide decisions in the present. A detailed record of every occasion on which one has crossed a road would be of little help. What is needed is the general rule, and the general rule is easier to see once the details have been cleared away. In an environment that is changing, old information can be worse than useless.',
    'The rare people who forget very little lend this some support. The Russian psychologist Alexander Luria spent decades studying a man he called S., who could repeat long tables of numbers years after seeing them once. S. had great difficulty, though, in following the meaning of an ordinary story, since each word called up vivid images that led him away from the point. He also struggled to recognise faces, which seemed to him to change with every expression. It would be rash to build a theory on one unusual man, and others with exceptional memory for the events of their own lives do not share his difficulties. Several of them do, however, describe the constant return of old scenes as a burden.',
    'For students the most practical finding is that forgetting can be put to work. Reviewing material just as it begins to slip away, instead of several times on the same evening, produces much longer-lasting learning. So does testing oneself in place of reading the page again. Both methods feel less effective than they are, because they are harder, and learners asked to judge their own progress often prefer the easier method that serves them worse. Robert and Elizabeth Bjork have called such obstacles "desirable difficulties". On their account, a memory that has become a little hard to reach gains more from being recovered than one that is still at one\'s fingertips.',
    'None of this will comfort someone whose memory is failing through illness, and it would be foolish to pretend that all forgetting is healthy. But the ordinary kind deserves a better name. A mind that kept everything would resemble a library to which every scrap of printed paper is delivered daily and from which nothing is ever removed. The books might all be there. Finding the one you needed would be another matter.',
  ],
  groups: [
    {
      kind: 'headings',
      headings: [
        'Memories that need the right cue',
        'Why a perfect memory may not be a gift',
        'The effect of illness on memory',
        'Measuring how quickly we forget',
        'Learning more by making it harder',
        'Time passing, or something in the way?',
        'Teaching children to remember',
        'Forgetting as an aid to decisions',
      ],
      questions: [
        { text: 'A', answers: ['iv'], proof: 'measured how much effort it took to learn them again after various delays' },
        { text: 'B', answers: ['vi'], proof: 'forgetting is less a matter of decay than of interference' },
        { text: 'C', answers: ['i'], proof: 'What differed was the presence of the right cue.' },
        { text: 'D', answers: ['viii'], proof: 'the purpose of memory is not to store the past but to guide decisions in the present' },
        { text: 'E', answers: ['ii'], proof: 'describe the constant return of old scenes as a burden' },
        { text: 'F', answers: ['v'], proof: 'Both methods feel less effective than they are, because they are harder' },
      ],
    },
    {
      kind: 'choice',
      questions: [
        {
          text: 'Why did Ebbinghaus use meaningless syllables?',
          options: ['They were quicker to write down.', 'They could be used in any language.', 'Real words would have been easier to remember.', 'His students already knew the real words.'],
          answers: ['C'], proof: 'To avoid the help that familiar words would give',
        },
        {
          text: 'What did the 1924 experiment suggest?',
          options: ['Time alone does not explain forgetting.', 'Sleep has no effect on memory.', 'Students learn best late at night.', 'Lists are harder to remember than stories.'],
          answers: ['A'], proof: 'If the mere passing of time were responsible, the two groups should have done equally badly.',
        },
        {
          text: 'What does the writer say about the study of divers?',
          options: ['It was carried out badly.', 'It has been confirmed many times.', 'It applies only to learning under water.', 'Its result may not be as strong as was thought.'],
          answers: ['D'], proof: 'psychologists now treat its size with some caution',
        },
      ],
    },
    {
      kind: 'truth',
      questions: [
        { text: 'S. found it easy to understand simple stories.', answers: ['FALSE'], proof: 'S. had great difficulty, though, in following the meaning of an ordinary story' },
        { text: 'S. was paid for taking part in Luria\'s research.', answers: ['NOT GIVEN'] },
        { text: 'Learners often misjudge which way of studying works best.', answers: ['TRUE'], proof: 'learners asked to judge their own progress often prefer the easier method that serves them worse' },
        { text: 'The writer believes that every kind of forgetting is good for us.', answers: ['FALSE'], proof: 'it would be foolish to pretend that all forgetting is healthy' },
      ],
    },
  ],
};
