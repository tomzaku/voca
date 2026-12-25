import type { ReadingPassage } from './types';

export const hans: ReadingPassage = {
  id: 'read-hans',
  title: 'What the Clever Horse Really Knew',
  topic: 'Psychology',
  level: 3,
  paragraphs: [
    'In the early years of the twentieth century crowds gathered in a courtyard in Berlin to watch a horse do arithmetic. Asked for the sum of two fifths and a half, he would tap nine times with his hoof, and then ten. He could tell the time, name the day of the week, recognise musical notes and spell out words by means of a table of numbers. His owner, Wilhelm von Osten, was a retired schoolteacher who had given him daily lessons for some four years. He charged nothing for admission, and he believed with all his heart that Hans could think.',
    'The case attracted so much attention that in 1904 a commission was formed to examine it. Its members, who included a psychologist, a circus manager and the director of the Berlin zoo, were looking for a trick, and they found none. Von Osten was plainly honest, and Hans could often answer correctly when his owner was not present. The commission declared itself satisfied that no intentional signals were being given. It was careful, however, not to say that the horse could calculate, and it recommended that the question be studied further.',
    'The task fell to a young student named Oskar Pfungst, whose method has been admired ever since. He first had Hans questioned by a number of different people, which confirmed that von Osten was not essential. He then arranged that the questioner should sometimes know the answer and sometimes not. A number, for example, would be written on a card and shown to the horse but not to the person holding it. When the questioner knew the answer, Hans was right on about nine occasions out of ten. When the questioner did not, he was hardly ever right. He also failed if he was fitted with blinkers so that he could not see the person who had asked. Whatever Hans was reading, it was not the card.',
    'Pfungst now turned from the horse to the people. As a questioner put a problem, he saw, the head and body bent forward very slightly to look at the hoof, and Hans began to tap. As the right number approached, the questioner grew tense; when it was reached, the head came up by as little as a millimetre or two, and Hans stopped. No one was aware of doing this. Pfungst found that even he, who knew exactly what was happening, could not entirely prevent it. In a final elegant step he played the part of the horse himself, tapping with his hand while visitors thought of a number, and was usually able to tell when to stop.',
    'The report has had a long influence. It is one reason why drugs are now tested in such a way that neither the patients nor the doctors know who is receiving the real one, and why the police in some countries require a witness to be shown photographs by an officer who does not know which is the suspect. Researchers who work with animals are especially wary. In a Californian study published in 2011, dogs trained to detect drugs gave many false alarms, most often in places where their handlers had been led to believe that something was hidden.',
    'It has not always been a wholesome influence, though. For much of the last century "Clever Hans" was a phrase with which to dismiss any claim that an animal could think. Scientists who wished to be taken seriously avoided the subject. The irony is that Hans had shown a remarkable ability, only not the one being tested. He had noticed, without being taught to, a movement that a commission of experts had missed. A less proud species might have asked at once what else horses can see in us. That question was seldom put until quite recently, when experiments showed that horses can tell a happy human face from an angry one, even in a photograph.',
    'As for von Osten, he never accepted the findings. He is said to have been angry with Hans, as if the animal had deceived him, and he died in 1909. The horse passed to another owner, who continued the lessons, and he disappears from the record during the First World War. It is a melancholy end to a story usually told as a joke. The old man was wrong about what his pupil had learned, but he was not wrong to think that he had been attended to, day after day, with extraordinary care. Few teachers can say as much.',
  ],
  groups: [
    {
      kind: 'choice',
      questions: [
        {
          text: 'What does the writer say about von Osten?',
          options: ['He wanted to make money.', 'He sincerely believed in the horse\'s abilities.', 'He had been trained in a circus.', 'He knew that he was giving signals.'],
          answers: ['B'], proof: 'he believed with all his heart that Hans could think',
        },
        {
          text: 'What did the commission of 1904 decide?',
          options: ['Nobody was deliberately helping the horse.', 'Hans was able to do arithmetic.', 'Von Osten had used a trick.', 'No more research was needed.'],
          answers: ['A'], proof: 'no intentional signals were being given',
        },
        {
          text: 'What did Pfungst learn by using cards?',
          options: ['Hans could read only large numbers.', 'Hans needed his owner to be present.', 'Hans worked better when he wore blinkers.', 'Hans succeeded only if the questioner knew the answer.'],
          answers: ['D'], proof: 'When the questioner did not, he was hardly ever right.',
        },
        {
          text: 'Why does the writer mention the dogs in California?',
          options: ['to show that dogs are cleverer than horses', 'to show that machines are better than animals', 'to give a modern example of the same problem', 'to criticise the police for using animals'],
          answers: ['C'], proof: 'most often in places where their handlers had been led to believe that something was hidden',
        },
        {
          text: 'What does the writer think was a bad result of the case?',
          options: ['Scientists stopped studying how animals think.', 'People became cruel to horses.', 'Pfungst was not given enough credit.', 'Too many experiments were done on animals.'],
          answers: ['A'], proof: 'Scientists who wished to be taken seriously avoided the subject.',
        },
      ],
    },
    {
      kind: 'truth',
      questions: [
        { text: 'People had to pay to see Hans.', answers: ['FALSE'], proof: 'He charged nothing for admission' },
        { text: 'Pfungst was able to stop himself from giving signals.', answers: ['FALSE'], proof: 'could not entirely prevent it' },
        { text: 'Pfungst later repeated his experiments with other horses.', answers: ['NOT GIVEN'] },
        { text: 'Horses can recognise the mood of a person in a photograph.', answers: ['TRUE'], proof: 'horses can tell a happy human face from an angry one' },
      ],
    },
    {
      kind: 'gaps',
      maxWords: 2,
      questions: [
        { text: 'Hans gave his answers by tapping with his ___.', answers: ['hoof'], proof: 'he would tap nine times with his hoof' },
        { text: 'Hans knew when to stop because the questioner\'s ___ moved up slightly.', answers: ['head'], proof: 'the head came up by as little as a millimetre or two' },
        { text: 'In good tests of drugs, the ___ do not know which patients get the real one.', answers: ['doctors'], proof: 'neither the patients nor the doctors know who is receiving the real one' },
        { text: 'Von Osten felt that he had been ___ by Hans.', answers: ['deceived'], proof: 'as if the animal had deceived him' },
      ],
    },
  ],
};
