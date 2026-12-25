import type { ReadingPassage } from './types';

export const antikythera: ReadingPassage = {
  id: 'read-antikythera',
  title: 'The Computer from the Bottom of the Sea',
  topic: 'History',
  level: 2,
  paragraphs: [
    'In the spring of 1900 a boat carrying Greek sponge divers was driven by a storm to the small island of Antikythera. While they waited for better weather, one of the divers went down and came up in terror, talking of a heap of dead bodies on the sea bed. They were statues. The ship that had been carrying them had sunk in the first century BC, and over the following year divers brought up works in bronze and marble, glass, jewellery and furniture. It was the first major underwater excavation in history, and it cost one man his life.',
    'Among the finds was a lump of bronze and wood the size of a large dictionary, which attracted no attention at all until it broke open. In 1902 an archaeologist noticed that there was a toothed wheel inside. Experts could make little of it. Some thought it was an instrument for navigation; others said that it was much too complicated to belong to the ship and must have fallen into the sea many centuries later. It was put away in the National Archaeological Museum in Athens and largely forgotten.',
    'The first person to take it seriously was Derek de Solla Price, a British historian of science. From the 1950s he studied the fragments for more than twenty years, and with a Greek physicist he examined them using X-rays, which revealed at least thirty bronze wheels, their teeth cut by hand. Price concluded that the device was a kind of calculator that showed the movements of the sun and moon. Finding such a thing, he said, was like finding a jet plane in the tomb of an Egyptian king.',
    'Much more was learned in 2005, when an international team brought an eight-tonne X-ray machine to the museum, since the fragments were too delicate to travel. It produced three-dimensional pictures of the interior and made it possible to read thousands of tiny letters that had been hidden for two thousand years. They turned out to be a kind of instruction manual. The device had been worked by turning a handle at the side. As the user chose a date, pointers on the front showed the position of the sun and moon among the stars, while dials on the back predicted eclipses and even gave the four-year cycle of the Olympic Games.',
    'The cleverest part concerns the moon. Because its path around the Earth is not a perfect circle, the moon seems to move faster at some times of the month than at others. The maker reproduced this by placing one wheel slightly off the centre of another and joining them with a pin that slid in a slot. It is a solution that a modern engineer might be proud of. The inscriptions also suggest that the front once showed the five planets known to the Greeks, but most of that part is missing, and the models that have been proposed for it remain matters of debate.',
    'Who made it, and where, is not known. Some of the month names are those used in Corinth and its colonies, which has led to suggestions of a link with Syracuse, the home of Archimedes. The Roman writer Cicero mentions bronze instruments of this type, one of them made by Archimedes himself. Others prefer the island of Rhodes, a centre of astronomy at which the ship may have called. Whatever the truth, so accomplished an object can hardly have been the first of its kind. There must have been simpler ones before it.',
    'Why, then, has nothing else like it survived? The most likely reason is a sad one. Bronze was valuable, and objects that were broken or out of fashion were melted down and made into something else. The Antikythera device was saved only because it was lost. Nothing as complex is known until the great clocks of the fourteenth century, although simpler instruments with toothed wheels were made in the Byzantine and Islamic worlds, so the knowledge may never have died out completely. The lump of bronze has changed our picture of the ancient world, and it leaves us wondering what else went into the fire.',
  ],
  groups: [
    {
      kind: 'gaps',
      maxWords: 1,
      questions: [
        { text: 'The diver believed that he had seen dead ___ on the sea bed.', answers: ['bodies'], proof: 'a heap of dead bodies on the sea bed' },
        { text: 'In 1902 a toothed ___ was seen inside the object.', answers: ['wheel'], proof: 'there was a toothed wheel inside' },
        { text: 'The user operated the device by turning a ___.', answers: ['handle'], proof: 'worked by turning a handle at the side' },
        { text: 'The dials on the back could predict ___.', answers: ['eclipses'], proof: 'dials on the back predicted eclipses' },
        { text: 'The five ___ were probably shown on the front.', answers: ['planets'], proof: 'the front once showed the five planets known to the Greeks' },
      ],
    },
    {
      kind: 'truth',
      questions: [
        { text: 'Some early experts thought that the object was newer than the ship.', answers: ['TRUE'], proof: 'must have fallen into the sea many centuries later' },
        { text: 'Price was the first person to use the word "computer" for the device.', answers: ['NOT GIVEN'] },
        { text: 'In 2005 the fragments were taken abroad to be examined.', answers: ['FALSE'], proof: 'the fragments were too delicate to travel' },
        { text: 'It has been proved that Archimedes made the device.', answers: ['FALSE'], proof: 'Who made it, and where, is not known.' },
      ],
    },
    {
      kind: 'choice',
      questions: [
        {
          text: 'What did Price mean by comparing the device to a jet plane?',
          options: ['It could move very fast.', 'It was far more advanced than anyone expected for its time.', 'It had been stolen from a tomb.', 'It must have been a modern copy.'],
          answers: ['B'], proof: 'was like finding a jet plane in the tomb of an Egyptian king',
        },
        {
          text: 'What was found in the hidden writing?',
          options: ['the name of the maker', 'a list of the ship\'s goods', 'the story of the Olympic Games', 'information about how to use the device'],
          answers: ['D'], proof: 'They turned out to be a kind of instruction manual.',
        },
        {
          text: 'What does the writer particularly admire?',
          options: ['the way the moon\'s changing speed was shown', 'the quality of the bronze', 'the size of the wheels', 'the beauty of the writing'],
          answers: ['A'], proof: 'It is a solution that a modern engineer might be proud of.',
        },
        {
          text: 'Why have no similar devices been found?',
          options: ['They were kept secret.', 'They were made of wood.', 'The metal was probably used again.', 'They were all lost at sea.'],
          answers: ['C'], proof: 'were melted down and made into something else',
        },
      ],
    },
  ],
};
