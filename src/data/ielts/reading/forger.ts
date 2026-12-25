import type { ReadingPassage } from './types';

export const forger: ReadingPassage = {
  id: 'read-forger',
  title: 'The Man Who Painted Vermeers',
  topic: 'Art',
  level: 3,
  paragraphs: [
    'In May 1945 a Dutch painter and art dealer named Han van Meegeren was arrested in Amsterdam. A painting by the seventeenth-century master Johannes Vermeer had been found in the collection of Hermann Göring, one of the most powerful men in Nazi Germany, and it had been traced back to him. To have sold a national treasure to the enemy was a grave crime. After several weeks in prison van Meegeren offered an unexpected defence. The painting was not by Vermeer at all. He had made it himself, along with several others that hung in Dutch museums and were admired by thousands.',
    'He was not believed at first, and it is easy to see why. The most celebrated of the works he claimed, Christ at Emmaus, had been examined in 1937 by Abraham Bredius, the most respected authority on Dutch painting, who declared it to be not merely genuine but the masterpiece of Vermeer. A museum in Rotterdam had paid a fortune for it. To settle the matter van Meegeren painted another "Vermeer" in the presence of witnesses. By the time he came to trial in 1947 the charge had been changed to forgery, and a public that had thought him a traitor now regarded him as the man who had tricked Göring. He was sentenced to a year in prison but died before he could serve it.',
    'His technique had been painstaking. He bought unimportant pictures of the right period and removed the paint, so as to have a canvas of the correct age. He ground his own colours from the materials that Vermeer had used and made brushes like his. The greatest obstacle was that oil paint takes a century or more to harden fully. Van Meegeren solved it by mixing his colours with a plastic, Bakelite, and baking the finished work in an oven. He then rolled the canvas to produce cracks and filled them with ink to imitate the dirt of centuries.',
    'What is hard to understand today is that anyone was deceived by the results. The figures are heavy and lifeless, with drooping eyelids, and it has often been remarked that some of the faces resemble film stars of the 1930s. Nothing about them recalls the calm light of the real Vermeer. But that is a judgement made from a distance. Every age sees the past through its own habits of taste, and to those who share them such habits are invisible. What looked to Bredius like Vermeer looks to us like the 1930s.',
    'There was also a trap. Scholars had long suspected that Vermeer, of whom fewer than forty paintings are known, must have passed through an early religious period under Italian influence, though there was little evidence for it. Bredius himself had supported the idea. Van Meegeren, who believed that critics had treated his own work unjustly, supplied precisely the picture for which they were waiting. The best forgeries do not simply imitate what is known. They confirm what is hoped. Once the first had been accepted, moreover, it became the standard against which the next was judged, and each was a little worse than the one before.',
    'The affair raises an awkward question. If a painting moved people deeply on Monday, why should it cease to do so on Tuesday, when a different name is attached to it? Not a line of it has altered. One reply is that we were only ever admiring the name. The philosopher Denis Dutton offered a better one. A work of art, he argued, is not merely an object but a performance, the record of something achieved by a particular person in particular circumstances. To learn that it is a fake is to learn that the achievement was of another kind, much as we should think differently of a runner who turned out to have taken a taxi.',
    'Science has made the forger\'s life harder. Bakelite did not exist before the twentieth century, and a laboratory today would detect it within hours. Yet tests are carried out only when someone has a reason to ask for them, and in the art world such reasons are not always welcome. The owner, the dealer and the expert who has given an opinion all stand to lose by a discovery. Van Meegeren once remarked that his triumph depended on the vanity of others. It would be comforting to suppose that this was a weakness of his time alone.',
  ],
  groups: [
    {
      kind: 'paragraph',
      questions: [
        { text: 'a comparison between art and sport', answers: ['F'], proof: 'much as we should think differently of a runner who turned out to have taken a taxi' },
        { text: 'how a new painting was made to look old', answers: ['C'], proof: 'He then rolled the canvas to produce cracks' },
        { text: 'why some people may prefer not to know that a work is a fake', answers: ['G'], proof: 'all stand to lose by a discovery' },
        { text: 'a change in how the public saw van Meegeren', answers: ['B'], proof: 'a public that had thought him a traitor now regarded him as the man who had tricked Göring' },
        { text: 'a theory that experts wanted to prove', answers: ['E'], proof: 'must have passed through an early religious period under Italian influence' },
      ],
    },
    {
      kind: 'choice',
      questions: [
        {
          text: 'Why did van Meegeren say that he had painted the picture himself?',
          options: ['He wanted to be famous.', 'He was accused of a more serious crime.', 'He wished to help the museums.', 'He hoped to sell more paintings.'],
          answers: ['B'], proof: 'To have sold a national treasure to the enemy was a grave crime.',
        },
        {
          text: 'According to the writer, why are the fakes easy to recognise today?',
          options: ['The paint has begun to fade.', 'We know more facts about Vermeer\'s life.', 'We no longer share the taste of the 1930s.', 'More of Vermeer\'s paintings have been found.'],
          answers: ['C'], proof: 'What looked to Bredius like Vermeer looks to us like the 1930s.',
        },
        {
          text: 'What does the writer say about van Meegeren\'s later forgeries?',
          options: ['They were not as good as the first.', 'They were never sold.', 'They were closer to the real Vermeer.', 'They were judged more strictly.'],
          answers: ['A'], proof: 'each was a little worse than the one before',
        },
        {
          text: 'What does the final sentence suggest?',
          options: ['People were more honest in the past.', 'Forgery is no longer possible.', 'Van Meegeren deserved more praise.', 'People can still be deceived for the same reason.'],
          answers: ['D'], proof: 'It would be comforting to suppose that this was a weakness of his time alone.',
        },
      ],
    },
    {
      kind: 'gaps',
      maxWords: 2,
      questions: [
        { text: 'Van Meegeren painted a new "Vermeer" in front of ___.', answers: ['witnesses'], proof: 'painted another "Vermeer" in the presence of witnesses' },
        { text: 'It takes at least a hundred years for ___ to become completely hard.', answers: ['oil paint'], proof: 'oil paint takes a century or more to harden fully' },
        { text: 'He used ___ to make the cracks look dirty.', answers: ['ink'], proof: 'filled them with ink to imitate the dirt of centuries' },
        { text: 'Dutton described a work of art as a ___ and not only an object.', answers: ['performance'], proof: 'is not merely an object but a performance' },
      ],
    },
  ],
};
