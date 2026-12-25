import type { ReadingPassage } from './types';

export const eel: ReadingPassage = {
  id: 'read-eel',
  title: 'The Secret Life of the Eel',
  topic: 'Nature',
  level: 1,
  paragraphs: [
    'For most of history nobody knew where eels came from. They were common in the rivers and lakes of Europe, and people had eaten them since ancient times, yet no one had ever seen a young eel being born or found an eel carrying eggs. The Greek thinker Aristotle, who studied animals with great care, decided that they must simply appear out of mud. Others suggested that they grew from drops of dew, or from pieces of skin that older eels rubbed off against rocks.',
    'Later scientists did little better. In 1876 a young student named Sigmund Freud, who would become famous for his ideas about the human mind, was sent to the coast at Trieste to look for the male eel\'s reproductive organs. He cut open about 400 eels over several weeks and could not reach a firm answer. The reason is now understood: eels do not develop these organs fully until they have begun their last journey, far from the rivers where people catch them.',
    'The first real clue was a tiny sea creature, flat and transparent like a leaf made of glass. It had been given its own scientific name, as if it were a separate kind of fish. In the 1890s two Italian researchers kept some of these animals in a tank and watched in surprise as they changed shape and became young eels. If the young lived in the sea, then the adults must go there to breed. But where?',
    'A Danish biologist, Johannes Schmidt, spent almost twenty years trying to find out. From 1904 he sailed back and forth across the Atlantic, catching young eels in fine nets and measuring them. His idea was simple. The smaller the eels, the closer he must be to the place where they had been born. The shortest of all, only a few millimetres long, came from the Sargasso Sea, an area of calm, warm water south of Bermuda. In the early 1920s he announced that this was where the eels of Europe began their lives.',
    'We now know a good deal about what follows. The young drift towards Europe on ocean currents, a trip that may take two years or more. Near the coast they turn into small, clear "glass eels" and swim into rivers, where they grow darker and may stay for ten or twenty years. Then, one autumn, they change for the last time. Their eyes grow larger, their skin turns silver and their stomachs shrink, because they will not eat again. They swim some 5,000 kilometres back to the Sargasso, breed and, it is believed, die.',
    'Even so, there are gaps in the story. No one has ever seen European eels breeding in the wild, and no egg has been found there. In 2022 researchers reported that eels fitted with electronic tags near the Azores islands had been followed all the way to the Sargasso Sea. It was the first direct proof that adults really arrive, a full century after Schmidt had shown where the young began.',
    'The need for answers has become urgent. The number of glass eels reaching Europe has fallen by more than 90 per cent since the early 1980s, and the species is now listed as critically endangered. Dams block the way to rivers, disease and pollution weaken the adults, and young eels are caught and smuggled to fish farms in Asia, where they sell for very high prices. Farmers cannot simply raise their own from eggs, as they do with salmon, because it is still extremely difficult to keep newly born eels alive. For now, every eel on a plate began its life in the wild.',
  ],
  groups: [
    {
      kind: 'paragraph',
      questions: [
        { text: 'a description of how eels\' bodies change before their final journey', answers: ['E'], proof: 'Their eyes grow larger, their skin turns silver and their stomachs shrink' },
        { text: 'early beliefs about how eels came into being', answers: ['A'], proof: 'decided that they must simply appear out of mud' },
        { text: 'reasons why there are fewer eels today', answers: ['G'], proof: 'Dams block the way to rivers, disease and pollution weaken the adults' },
        { text: 'the discovery that two animals were really the same one', answers: ['C'], proof: 'watched in surprise as they changed shape and became young eels' },
        { text: 'how technology was used to follow adult eels', answers: ['F'], proof: 'eels fitted with electronic tags near the Azores islands' },
      ],
    },
    {
      kind: 'truth',
      questions: [
        { text: 'Freud found a clear answer to the question he was given.', answers: ['FALSE'], proof: 'could not reach a firm answer' },
        { text: 'Schmidt\'s voyages were paid for by the Danish government.', answers: ['NOT GIVEN'] },
        { text: 'Schmidt used the size of eels to work out where they were born.', answers: ['TRUE'], proof: 'The smaller the eels, the closer he must be to the place where they had been born.' },
        { text: 'Scientists have watched European eels breeding in the sea.', answers: ['FALSE'], proof: 'No one has ever seen European eels breeding in the wild' },
      ],
    },
    {
      kind: 'gaps',
      maxWords: 1,
      questions: [
        { text: 'Young eels are carried towards Europe by ocean ___.', answers: ['currents'], proof: 'The young drift towards Europe on ocean currents' },
        { text: 'When they reach the coast, the young are known as ___ eels.', answers: ['glass'], proof: 'they turn into small, clear "glass eels"' },
        { text: 'Adult eels do not ___ during their last journey.', answers: ['eat'], proof: 'they will not eat again' },
        { text: 'Unlike ___, eels cannot easily be raised from eggs by farmers.', answers: ['salmon'], proof: 'Farmers cannot simply raise their own from eggs, as they do with salmon' },
      ],
    },
  ],
};
