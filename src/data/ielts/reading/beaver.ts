import type { ReadingPassage } from './types';

export const beaver: ReadingPassage = {
  id: 'read-beaver',
  title: 'The Return of the Beaver',
  topic: 'Nature',
  level: 1,
  paragraphs: [
    'At the start of the twentieth century the Eurasian beaver was close to disappearing. An animal that had once lived along rivers from Britain to eastern Siberia survived in only a handful of scattered groups, and the whole population is thought to have been about 1,200. It had been hunted for its thick fur, for its meat and for castoreum, an oily substance from glands near its tail that was used in perfumes and as a medicine.',
    'Protection came just in time. Norway and Sweden were among the first countries to limit hunting, and in the 1920s animals from Norway were taken to Sweden, where the beaver had died out. Dozens of similar projects followed in other countries. Today there are well over a million beavers in Europe, one of the most successful recoveries of any mammal on the continent.',
    'Britain was slow to join in. Its beavers had been hunted out by about the sixteenth century, so long ago that hardly anyone thought of them as native animals. Only in 2009 were several families from Norway released at Knapdale, in the west of Scotland, for an official trial lasting five years. In England a group of unknown origin was found living on the River Otter in Devon, and instead of removing the animals the government agreed in 2015 to let researchers study them where they were.',
    'What makes beavers so interesting to scientists is that they change the places they live in. A beaver is safest in water deep enough to dive into, so where a stream is shallow it builds a dam of branches, stones and mud to raise the level. Behind the dam a pond forms, trees are felled and light reaches the ground. Insects, frogs, water plants and birds move in. Biologists call a species with this kind of effect an "ecosystem engineer".',
    'There may be advantages for people too. A row of dams slows a stream down, so that after heavy rain the water arrives downstream over a longer period and the highest flood level is lower. In dry months the same ponds release water gradually. The Devon researchers also found that water leaving beaver ponds carried less soil and fewer farm chemicals than the water flowing in, because these settled at the bottom of the ponds.',
    'Not everyone is delighted. Water held back by a dam can spread over farmland, and on flat ground a single family can put a field out of use. Beavers sometimes cut down fruit trees or dig into river banks. Anglers have worried that dams will stop salmon and trout from swimming upstream to breed, although studies of this have given mixed results. In some areas farmers complained that they had been given no say in the matter, because beavers had escaped or been released without permission.',
    'Countries with longer experience suggest that most of these problems can be managed. In Bavaria, in southern Germany, trained volunteers visit landowners within days of a complaint. They may protect a valuable tree with wire, or push a pipe through a dam so that the pond cannot rise above a certain level. Only when such measures fail is an animal moved or killed. The lesson, say those involved, is that bringing back a species is the easy part. Learning to live next to it again takes far longer.',
  ],
  groups: [
    {
      kind: 'paragraph',
      questions: [
        { text: 'a description of how one region deals with complaints', answers: ['G'], proof: 'trained volunteers visit landowners within days of a complaint' },
        { text: 'reasons why beavers were hunted', answers: ['A'], proof: 'It had been hunted for its thick fur, for its meat and for castoreum' },
        { text: 'an explanation of why beavers build dams', answers: ['D'], proof: 'A beaver is safest in water deep enough to dive into' },
        { text: 'a comparison of water before and after it passes through ponds', answers: ['E'], proof: 'carried less soil and fewer farm chemicals than the water flowing in' },
        { text: 'a mention of beavers whose origin was not known', answers: ['C'], proof: 'a group of unknown origin was found living on the River Otter' },
      ],
    },
    {
      kind: 'truth',
      questions: [
        { text: 'Beavers had died out in Sweden before the 1920s.', answers: ['TRUE'], proof: 'animals from Norway were taken to Sweden, where the beaver had died out' },
        { text: 'The Knapdale beavers came from Germany.', answers: ['FALSE'], proof: 'several families from Norway released at Knapdale' },
        { text: 'The Knapdale trial cost more than the study in Devon.', answers: ['NOT GIVEN'] },
        { text: 'Research has proved that dams prevent fish from breeding.', answers: ['FALSE'], proof: 'studies of this have given mixed results' },
      ],
    },
    {
      kind: 'gaps',
      maxWords: 1,
      questions: [
        { text: 'Dams make the highest ___ level lower after heavy rain.', answers: ['flood'], proof: 'the highest flood level is lower' },
        { text: 'Beavers can damage river ___ by digging.', answers: ['banks'], proof: 'dig into river banks' },
        { text: 'In Bavaria, a valuable tree may be protected with ___.', answers: ['wire'], proof: 'protect a valuable tree with wire' },
        { text: 'A ___ through a dam stops the pond rising too high.', answers: ['pipe'], proof: 'push a pipe through a dam so that the pond cannot rise above a certain level' },
      ],
    },
  ],
};
