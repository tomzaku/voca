import type { ReadingPassage } from './types';

export const pencil: ReadingPassage = {
  id: 'read-pencil',
  title: 'The Long Life of the Pencil',
  topic: 'Business',
  level: 1,
  paragraphs: [
    'There has never been any lead in a lead pencil. The black material in the middle is graphite, a soft form of carbon, and the mistake goes back to the time when it was discovered. In the sixteenth century, so the story goes, a storm in Borrowdale, in the north of England, blew down a tree and uncovered a large amount of a strange dark substance. People who found it thought that it was a kind of lead. Shepherds used it to mark their sheep.',
    'It soon proved to have other uses. Graphite left a darker line than real lead, and the marks could be rubbed out, at first with a piece of bread. It was too soft to hold in the fingers, so users wrapped it in string or sheepskin, and later put thin sticks of it between two pieces of wood. The graphite of Borrowdale was so pure that it could simply be cut into shape, and nothing of the same quality has been found anywhere else. It was also used in making cannonballs, which made it valuable to the army. Guards were placed at the mine, and stealing from it became a serious crime.',
    'Other countries had to manage without it. When France went to war with Britain in the 1790s, it could no longer buy English graphite, and the government asked an officer and inventor named Nicolas-Jacques Conté to find an alternative. In 1795 he patented a new method. He ground poor-quality graphite to powder, mixed it with clay and water, and baked the sticks in an oven. By changing the amount of clay he could make the pencil harder or softer. Pencils are still made in much the same way.',
    'In the nineteenth century the centre of the industry was the area around Nuremberg, in Germany. There Lothar von Faber turned his family\'s small workshop into an international company. He was one of the first to print his name on every pencil, so that customers would know what they were buying, and he paid for a school and houses for his workers. It was also in his time that the six-sided pencil became popular, because it did not roll off a sloping desk.',
    'Across the Atlantic, the writer Henry David Thoreau worked for years in his father\'s pencil business and improved its products so much that they were considered the best in America. In 1858 Hymen Lipman, of Philadelphia, was granted a patent for a pencil with a piece of rubber at one end. He sold the rights for a large sum, but the buyer was unlucky. In 1875 a court ruled that joining two things that already existed was not a real invention.',
    'Many American pencils are yellow, and there is a reason for that as well. In the late nineteenth century the finest graphite came from Siberia, near the border with China. A company in central Europe wanted buyers to connect its best pencil with the East, and yellow was the colour of Chinese emperors. It named the pencil Koh-i-Noor, after a famous diamond, and showed it at the world\'s fair in Chicago in 1893. It was such a success that other companies began to paint their pencils yellow too, whatever was inside them.',
    'The pencil has often been declared out of date, first because of the typewriter, then the ballpoint pen and finally the computer. Yet billions are still made each year, more than half of them in China. They are cheap, they need no power, and they work upside down, in the cold and even under water. Above all, what they write can be changed. Architects and artists say that this encourages them to try out ideas, because a pencil line, unlike an ink one, never claims to be final.',
  ],
  groups: [
    {
      kind: 'gaps',
      maxWords: 1,
      questions: [
        { text: 'The first people to use graphite put it on their ___.', answers: ['sheep'], proof: 'Shepherds used it to mark their sheep.' },
        { text: 'Pencil marks were first removed with ___.', answers: ['bread'], proof: 'the marks could be rubbed out, at first with a piece of bread' },
        { text: 'Graphite was important to the army for making ___.', answers: ['cannonballs'], proof: 'It was also used in making cannonballs' },
        { text: 'Conté mixed graphite powder with water and ___.', answers: ['clay'], proof: 'mixed it with clay and water' },
        { text: 'Lipman\'s pencil had ___ at one end.', answers: ['rubber'], proof: 'a pencil with a piece of rubber at one end' },
        { text: 'The Koh-i-Noor pencil was named after a ___.', answers: ['diamond'], proof: 'after a famous diamond' },
      ],
    },
    {
      kind: 'truth',
      questions: [
        { text: 'Early pencils in England were made of lead.', answers: ['FALSE'], proof: 'There has never been any lead in a lead pencil.' },
        { text: 'Graphite as pure as Borrowdale\'s was later found in France.', answers: ['FALSE'], proof: 'nothing of the same quality has been found anywhere else' },
        { text: 'More clay in the mixture changes how hard a pencil is.', answers: ['TRUE'], proof: 'By changing the amount of clay he could make the pencil harder or softer.' },
        { text: 'Von Faber printed his name on his pencils.', answers: ['TRUE'], proof: 'one of the first to print his name on every pencil' },
        { text: 'Thoreau earned more from pencils than from his books.', answers: ['NOT GIVEN'] },
        { text: 'The court decided that Lipman\'s pencil was a true invention.', answers: ['FALSE'], proof: 'joining two things that already existed was not a real invention' },
        { text: 'Most of the world\'s pencils are now produced in China.', answers: ['TRUE'], proof: 'more than half of them in China' },
      ],
    },
  ],
};
