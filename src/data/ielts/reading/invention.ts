import type { ReadingPassage } from './types';

export const invention: ReadingPassage = {
  id: 'read-invention',
  title: 'Ideas Whose Time Has Come',
  topic: 'Science',
  level: 3,
  paragraphs: [
    'On 14 February 1876 a lawyer for Alexander Graham Bell delivered to the patent office in Washington an application concerning the telephone. On the same day another lawyer arrived there on behalf of Elisha Gray, with a document describing a very similar device. Which of the two came first has been argued about ever since, and the courts were occupied with it for years. What is seldom asked is whether the coincidence was really so remarkable. History is full of others like it.',
    'In 1922 two American sociologists, William Ogburn and Dorothy Thomas, published a list of 148 inventions and discoveries that had been made independently by two or more people at about the same time. Calculus was worked out by both Newton and Leibniz; oxygen was discovered by Scheele in Sweden and Priestley in England; four men in different countries described sunspots in 1611. The authors drew a bold conclusion. If one inventor had died in childhood, the thing would have been invented all the same. "Are inventions inevitable?" they asked in their title, and they were inclined to answer yes.',
    'The reason, they suggested, is that every invention is made out of earlier ones. No one could have built a telephone in 1776, however brilliant, because the necessary knowledge of electricity did not exist. A century later it did, and it was available to anybody who read the right journals. The biologist Stuart Kauffman has given this idea a useful name, "the adjacent possible". At any moment, only certain steps can be taken from where we stand. Each opens the door to others that could not be reached before, and since many people are standing in the same room, it is hardly astonishing if two of them try the same door.',
    'The best-known example suggests that this is true of ideas as well as machines. In June 1858 Charles Darwin, who had been working for some twenty years on a theory of evolution that he had shown to only a few friends, received a letter from a collector named Alfred Russel Wallace, then in the islands of what is now Indonesia. It contained, in a few pages, the same theory. Both men had travelled in the tropics and been struck by the variety of living things. Both had read the same essay, by Thomas Malthus, on the pressure of population upon food, and each said that it had given him the key. "I never saw a more striking coincidence," Darwin wrote in dismay.',
    'Yet the case against genius can be overstated. Similar is not the same. Wallace\'s letter was brilliant, but it was a sketch, and it was the mass of evidence in On the Origin of Species that convinced the world. Lists of simultaneous discoveries tend to be made by placing under one heading things that were rather different, and they leave out those that nobody duplicated. It is difficult to believe that, had Shakespeare died young, someone else would have produced Hamlet. Science may be less personal than literature, but the date at which a discovery is made, the form it takes and the use to which it is put may still depend a good deal upon who makes it.',
    'There are ideas, moreover, which arrive when everything seems ready and are ignored. In 1865 Gregor Mendel, a monk in what is now the Czech Republic, explained to a local scientific society how characteristics are inherited in peas. The paper was printed and sent to more than a hundred libraries, and hardly anyone took notice. In 1900, sixteen years after his death, three botanists reached similar results separately, and found that they had been anticipated. The step had been possible in 1865. What was lacking was a community that could see why it mattered.',
    'If this is right, some of our habits need reconsidering. We give patents and prizes to single names, and reward whoever arrives first, even by a few hours, as though without that person we should still be waiting. A society that wished for more discoveries might worry less about finding geniuses and more about the conditions in which they become numerous: open libraries, freedom to travel and to exchange ideas, and time to follow a question that has no obvious use. The solitary inventor makes the better story. But the light bulb over his head, it is worth remembering, was itself invented by more than twenty people.',
  ],
  groups: [
    {
      kind: 'paragraph',
      questions: [
        { text: 'a discovery whose importance was not recognised at first', answers: ['F'], proof: 'hardly anyone took notice' },
        { text: 'a warning about how evidence has been collected', answers: ['E'], proof: 'they leave out those that nobody duplicated' },
        { text: 'suggestions for encouraging new ideas', answers: ['G'], proof: 'open libraries, freedom to travel and to exchange ideas' },
        { text: 'an influence that two thinkers shared', answers: ['D'], proof: 'Both had read the same essay, by Thomas Malthus' },
        { text: 'an image used to explain why progress happens step by step', answers: ['C'], proof: 'Each opens the door to others that could not be reached before' },
      ],
    },
    {
      kind: 'choice',
      questions: [
        {
          text: 'What did Ogburn and Thomas believe?',
          options: ['Most inventors copied each other.', 'Inventions would appear whoever was alive to make them.', 'Fewer things were being invented than before.', 'Inventors should share their profits.'],
          answers: ['B'], proof: 'If one inventor had died in childhood, the thing would have been invented all the same.',
        },
        {
          text: 'Why does the writer mention Shakespeare?',
          options: ['to show that writers borrow ideas too', 'to compare his fame with Darwin\'s', 'to argue that literature is more important than science', 'to suggest that some work depends on one individual'],
          answers: ['D'], proof: 'had Shakespeare died young, someone else would have produced Hamlet',
        },
        {
          text: 'What does the writer say about the way we reward discoveries?',
          options: ['It gives too much credit to individuals.', 'It is fair to those who come second.', 'It takes too long.', 'It should be left to the courts.'],
          answers: ['A'], proof: 'as though without that person we should still be waiting',
        },
      ],
    },
    {
      kind: 'truth',
      questions: [
        { text: 'Gray\'s document was sent from another country.', answers: ['NOT GIVEN'] },
        { text: 'Darwin was pleased to receive Wallace\'s letter.', answers: ['FALSE'], proof: 'Darwin wrote in dismay' },
        { text: 'Wallace\'s letter contained as much evidence as Darwin\'s book.', answers: ['FALSE'], proof: 'it was a sketch' },
        { text: 'Mendel was dead when his work was finally recognised.', answers: ['TRUE'], proof: 'In 1900, sixteen years after his death, three botanists reached similar results' },
        { text: 'The light bulb had more than one inventor.', answers: ['TRUE'], proof: 'was itself invented by more than twenty people' },
      ],
    },
  ],
};
