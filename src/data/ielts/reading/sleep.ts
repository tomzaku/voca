import type { ReadingPassage } from './types';

export const sleep: ReadingPassage = {
  id: 'read-sleep',
  title: 'What Is Sleep For?',
  topic: 'Health',
  level: 2,
  paragraphs: [
    'Every animal that has been studied carefully appears to sleep, or to do something very much like it. This is strange, because sleep is dangerous. A sleeping animal cannot find food, look after its young or notice an enemy. Some species go to extraordinary lengths to manage it: dolphins sleep with one half of the brain at a time, so that they can keep swimming up to breathe, and frigatebirds have been shown to sleep for seconds at a time in the middle of long flights. If sleep did not do something essential, evolution would surely have got rid of it.',
    'What that something is has proved hard to discover. The obvious answer is that sleep saves energy, but the saving is small. A person who sleeps for eight hours instead of lying quietly awake uses fewer calories by an amount roughly equal to a slice or two of bread. Nor is the brain simply switched off. In the 1950s researchers in Chicago found that several times a night the eyes of a sleeper move rapidly and the brain becomes almost as active as when it is awake. It was in this stage, now called REM sleep, that people most often reported dreams.',
    'One important function concerns memory. In a typical experiment, two groups learn a list of words or a sequence of finger movements. One group is tested after a night\'s sleep, the other after an equal period awake, and the sleepers generally do better. Recordings from rats offer a clue to the reason. When a rat runs through a maze, certain brain cells become active in a particular order. During the deep sleep that follows, the same cells repeat the same order, only much faster, as if the animal were practising the route.',
    'Another theory holds that sleep is needed for forgetting. As we learn during the day, the connections between brain cells grow stronger, which takes up both space and energy. According to the Italian-born scientists Giulio Tononi and Chiara Cirelli, this cannot continue without limit. They suggest that in deep sleep the connections are weakened again, so that the least useful disappear and the most important stand out more clearly. The brain wakes up with room to learn.',
    'There may also be a kind of cleaning. In 2013 a team led by Maiken Nedergaard in New York State reported that in sleeping mice the spaces between brain cells became wider, and that fluid flowed through them more freely, washing away waste. Among the substances removed was a protein that is linked to Alzheimer\'s disease. The discovery caused great excitement, though some later studies have failed to find the same effect, and it is not yet clear how far it applies to human beings.',
    'The consequences of too little sleep are better established than its purpose. After about seventeen hours without sleep, people perform some tasks as badly as if they had drunk alcohol. What is worse, they do not notice. In one well-known study, volunteers who were allowed only six hours a night for two weeks became as slow as others who had missed an entire night, yet they described themselves as only a little sleepy. Over longer periods, poor sleep is associated with heart disease, weight gain and depression, although it is often difficult to say which is the cause and which the effect.',
    'It may be a mistake to look for one answer. Eating gives us energy, but it also brings families together; breathing supplies oxygen, but we have learned to use it for speech. In the same way sleep may have begun as a time of rest and been given further tasks as brains became more complicated, since work that would interfere with waking life could conveniently be done then. A road, after all, is best repaired when there is no traffic on it.',
  ],
  groups: [
    {
      kind: 'headings',
      headings: [
        'Making space for new learning',
        'The high price of being asleep',
        'How to sleep better',
        'Repeating the day\'s lessons',
        'More than one purpose',
        'Not simply a way to save energy',
        'Why dreams have a meaning',
        'Damage that people fail to recognise',
        'Removing waste from the brain',
      ],
      questions: [
        { text: 'A', answers: ['ii'], proof: 'This is strange, because sleep is dangerous.' },
        { text: 'B', answers: ['vi'], proof: 'the saving is small' },
        { text: 'C', answers: ['iv'], proof: 'as if the animal were practising the route' },
        { text: 'D', answers: ['i'], proof: 'The brain wakes up with room to learn.' },
        { text: 'E', answers: ['ix'], proof: 'fluid flowed through them more freely, washing away waste' },
        { text: 'F', answers: ['viii'], proof: 'What is worse, they do not notice.' },
        { text: 'G', answers: ['v'], proof: 'It may be a mistake to look for one answer.' },
      ],
    },
    {
      kind: 'truth',
      questions: [
        { text: 'Dolphins\' brains never sleep as a whole at one time.', answers: ['TRUE'], proof: 'dolphins sleep with one half of the brain at a time' },
        { text: 'The brain is hardly active during REM sleep.', answers: ['FALSE'], proof: 'the brain becomes almost as active as when it is awake' },
        { text: 'Rats dream more often than human beings.', answers: ['NOT GIVEN'] },
        { text: 'All later research has confirmed Nedergaard\'s findings.', answers: ['FALSE'], proof: 'some later studies have failed to find the same effect' },
      ],
    },
    {
      kind: 'gaps',
      maxWords: 1,
      questions: [
        { text: 'In deep sleep, the ___ between brain cells may be made weaker.', answers: ['connections'], proof: 'in deep sleep the connections are weakened again' },
        { text: 'The waste washed from the brains of mice included a ___ linked to Alzheimer\'s disease.', answers: ['protein'], proof: 'a protein that is linked to Alzheimer\'s disease' },
        { text: 'After seventeen hours awake, people may perform as badly as if they had drunk ___.', answers: ['alcohol'], proof: 'as badly as if they had drunk alcohol' },
      ],
    },
  ],
};
