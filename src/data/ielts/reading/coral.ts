import type { ReadingPassage } from './types';

export const coral: ReadingPassage = {
  id: 'read-coral',
  title: 'Cities Beneath the Sea',
  topic: 'Nature',
  level: 2,
  paragraphs: [
    'Coral reefs cover far less than 1 per cent of the ocean floor, yet about a quarter of all known sea creatures depend on them at some stage of their lives. For this reason they are often compared to rainforests, but a better comparison might be with cities: crowded, noisy, busy at all hours, and built over many generations by inhabitants who are tiny in relation to what they have made. The Great Barrier Reef, off the coast of Australia, extends for some 2,300 kilometres and is visible from space.',
    'The builders are animals called polyps, related to jellyfish and usually only a few millimetres across. Each has a soft body and a ring of arms around its mouth, and takes minerals from the sea water to make a hard cup of limestone in which it sits. When it dies, the cup remains, and others build on top. Most reefs rise by no more than a centimetre or so a year. The living part is only a thin skin on the surface of a great mass of ancient stone.',
    'How such rich communities could exist in tropical water was a question that puzzled Charles Darwin, for that water contains very little food; its clearness is a sign of how empty it is. The solution lies inside the polyps themselves. Their bodies contain microscopic algae, simple plant-like organisms that use sunlight to make sugar. The algae hand over most of this to their hosts and receive in return shelter and the waste products they need in order to grow. It is the algae, too, that give corals most of their colour. Because they need light, reefs are found only in shallow water.',
    'The partnership is easily upset. If the sea becomes just one or two degrees warmer than the usual summer maximum for several weeks, the algae begin to produce substances that are harmful to the coral, and the polyps push them out. Without them the coral turns white, an event known as bleaching. It is not dead at this stage, and may recover if the water cools in time. But it is starving, and if the heat continues it will die. Bleaching over wide areas was hardly known before the 1980s. The Great Barrier Reef has now suffered it repeatedly since 2016.',
    'Heat is not the only danger. The sea absorbs about a quarter of the carbon dioxide that we release, and this makes it slightly more acid, so that corals find it harder to build their limestone cups. Soil and fertiliser washed from farms cloud the water and feed seaweed, which competes with coral for space. Where too many fish have been caught, there are fewer left to eat the seaweed. Hundreds of millions of people rely on reefs for food, for work in tourism and for protection from storms, since a healthy reef takes most of the force out of a wave before it reaches the shore.',
    'Biologists are trying to help corals adapt. In Florida and the Caribbean, fragments are grown in underwater nurseries and then fixed to damaged reefs. In Australia, researchers have bred corals from the warmer north with those from the cooler south, in the hope that the young will tolerate more heat, and others are raising algae in the laboratory at ever higher temperatures. One team even discovered that playing the sounds of a healthy reef through underwater speakers attracted young fish to a damaged one, and more of them stayed.',
    'Such projects have had encouraging results, but their scale is tiny. A nursery may restore an area the size of a football field, whereas a single hot summer can damage reefs along a thousand kilometres of coast. The scientists involved are the first to admit that they are buying time. If global warming can be limited, there will be corals left from which reefs can grow again. If it cannot, no amount of gardening will save them.',
  ],
  groups: [
    {
      kind: 'paragraph',
      questions: [
        { text: 'an experiment that used recorded noise', answers: ['F'], proof: 'playing the sounds of a healthy reef through underwater speakers' },
        { text: 'the benefits of reefs to human beings', answers: ['E'], proof: 'Hundreds of millions of people rely on reefs for food' },
        { text: 'an account of how a reef is formed', answers: ['B'], proof: 'When it dies, the cup remains, and others build on top.' },
        { text: 'the size of repair work compared with the size of the damage', answers: ['G'], proof: 'A nursery may restore an area the size of a football field' },
        { text: 'an exchange that benefits two living things', answers: ['C'], proof: 'receive in return shelter and the waste products they need in order to grow' },
      ],
    },
    {
      kind: 'choice',
      questions: [
        {
          text: 'What does the clearness of tropical water show?',
          options: ['that it is very clean', 'that it contains little food', 'that it is shallow', 'that it is good for plants'],
          answers: ['B'], proof: 'its clearness is a sign of how empty it is',
        },
        {
          text: 'What is true of coral that has just turned white?',
          options: ['It died some weeks earlier.', 'It has too many algae.', 'It is protected from the heat.', 'It may still survive.'],
          answers: ['D'], proof: 'may recover if the water cools in time',
        },
        {
          text: 'Why is it a problem for reefs if too many fish are caught?',
          options: ['Seaweed is not eaten.', 'The water becomes cloudy.', 'Fishing boats break the coral.', 'The sea becomes more acid.'],
          answers: ['A'], proof: 'there are fewer left to eat the seaweed',
        },
      ],
    },
    {
      kind: 'gaps',
      maxWords: 1,
      questions: [
        { text: 'Polyps are animals related to ___.', answers: ['jellyfish'], proof: 'animals called polyps, related to jellyfish' },
        { text: 'Algae use sunlight to produce ___.', answers: ['sugar'], proof: 'use sunlight to make sugar' },
        { text: 'Most of a coral\'s ___ comes from the algae in it.', answers: ['colour', 'color'], proof: 'that give corals most of their colour' },
        { text: 'A healthy reef protects the shore from ___.', answers: ['storms', 'waves'], proof: 'for protection from storms' },
        { text: 'Pieces of coral are grown in underwater ___.', answers: ['nurseries'], proof: 'fragments are grown in underwater nurseries' },
      ],
    },
  ],
};
