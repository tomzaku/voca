import type { ReadingPassage } from './types';

export const bicycle: ReadingPassage = {
  id: 'read-bicycle',
  title: 'The Machine That Took a Century to Invent',
  topic: 'History',
  level: 1,
  paragraphs: [
    'The bicycle looks so simple that it is easy to assume it was invented in one go. In fact it took most of the nineteenth century, and the work of people in several countries, to arrive at the machine we would recognise today. Many of the ideas that seem obvious now were tried, abandoned and picked up again decades later.',
    'The story usually begins with Karl von Drais, a German baron who in 1817 demonstrated a wooden running machine with two wheels in a line. It had no pedals: the rider sat on a padded seat and pushed against the ground with each foot in turn. Drais covered the first thirteen kilometres or so in less than an hour, faster than the horse-drawn post coach. The craze he started was brief, however. Riders took to the pavements because the roads were so rutted, and several cities responded by banning the machines.',
    'Pedals arrived in the 1860s, when Parisian workshops began fixing them directly to the front wheel. The resulting velocipede had a heavy iron frame and wheels with iron tyres, and on cobbled streets it earned the English nickname "boneshaker". Because one turn of the pedals produced exactly one turn of the wheel, there was only one way to go faster: make the wheel bigger. By the 1870s the front wheel had grown to as much as a metre and a half across, producing the high-wheeler, or penny-farthing.',
    'The high-wheeler was quick and, thanks to its size and its solid rubber tyres, surprisingly comfortable. It was also dangerous. The rider sat almost directly above the front axle, so a stone in the road or a sudden stop could send him over the handlebars head first. It was expensive as well, and cycling became a sport for wealthy, athletic young men. Women, whose long skirts made mounting such a machine almost impossible, were largely shut out, and so were most older people.',
    'The answer came from Coventry in England. In 1885 John Kemp Starley introduced the Rover, which had two wheels of nearly equal size and a chain that carried power from the pedals to the back wheel. By choosing cogs of different sizes, a manufacturer could now make the back wheel turn several times for each turn of the pedals, so a huge wheel was no longer needed for speed. With the rider sitting lower and further back, falls were less frequent and less serious, and the design was sold as the "safety" bicycle.',
    'The Rover had one weakness: its smaller wheels passed on every bump. The remedy came three years later from John Boyd Dunlop, a Scottish vet working in Belfast, who wrapped air-filled rubber tubes around the wheels of his young son\'s tricycle. Buyers were doubtful of the fat, odd-looking tyres until racers using them began to win. Within a few years almost every new bicycle was fitted with them, and the high-wheeler had all but disappeared.',
    'The combination of chain drive and air-filled tyres set off a boom in the 1890s. Mass production brought prices down, and a machine that had been a rich man\'s toy became a means of getting to work. Clerks and factory workers could live further from their jobs, and country people could find husbands and wives beyond their own village. For women the change was greater still. The American campaigner Susan B. Anthony said in 1896 that the bicycle had done more to free women than anything else in the world. Since then materials have become lighter and gears more numerous, but the basic shape of Starley\'s machine has hardly altered.',
  ],
  groups: [
    {
      kind: 'truth',
      questions: [
        { text: 'The bicycle was the work of a single inventor.', answers: ['FALSE'], proof: 'the work of people in several countries' },
        { text: 'Drais\'s machine could travel faster than the post coach.', answers: ['TRUE'], proof: 'faster than the horse-drawn post coach' },
        { text: 'Drais made a large profit from his running machine.', answers: ['NOT GIVEN'] },
        { text: 'The high-wheeler was popular with people of all ages.', answers: ['FALSE'], proof: 'Women, whose long skirts made mounting such a machine almost impossible, were largely shut out, and so were most older people.' },
        { text: 'Buyers trusted Dunlop\'s tyres as soon as they appeared.', answers: ['FALSE'], proof: 'Buyers were doubtful of the fat, odd-looking tyres until racers using them began to win.' },
        { text: 'The Rover was cheaper to make than the high-wheeler.', answers: ['NOT GIVEN'] },
        { text: 'The shape of the bicycle has changed little since Starley.', answers: ['TRUE'], proof: 'the basic shape of Starley\'s machine has hardly altered' },
      ],
    },
    {
      kind: 'gaps',
      maxWords: 2,
      questions: [
        { text: 'Several cities banned running machines because riders used the ___.', answers: ['pavements'], proof: 'Riders took to the pavements because the roads were so rutted' },
        { text: 'The velocipede\'s pedals were attached to its ___.', answers: ['front wheel'], proof: 'fixing them directly to the front wheel' },
        { text: 'A sudden stop could throw a high-wheeler\'s rider over the ___.', answers: ['handlebars'], proof: 'could send him over the handlebars head first' },
        { text: 'On the Rover, a ___ took power to the back wheel.', answers: ['chain'], proof: 'a chain that carried power from the pedals to the back wheel' },
        { text: 'Dunlop first tried his tyres on his son\'s ___.', answers: ['tricycle'], proof: 'around the wheels of his young son\'s tricycle' },
        { text: 'In the 1890s, ___ made bicycles cheaper.', answers: ['mass production'], proof: 'Mass production brought prices down' },
      ],
    },
  ],
};
