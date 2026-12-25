import type { ReadingPassage } from './types';

export const commons: ReadingPassage = {
  id: 'read-commons',
  title: 'Who Looks After What Belongs to Everyone?',
  topic: 'Business',
  level: 3,
  paragraphs: [
    'Imagine a pasture open to all the herdsmen of a village. Each keeps as many cattle on it as he can. Sooner or later the land is full, and every further animal damages the grass a little. But the herdsman who adds one more receives the whole profit from it, while the damage is divided among everyone. The sensible course for each is therefore to add another, and another, until the pasture is ruined. "Freedom in a commons," wrote the American biologist Garrett Hardin in 1968, "brings ruin to all."',
    'Few academic articles have been so influential as "The Tragedy of the Commons". Its logic seemed to apply equally to overfished seas, polluted air and crowded roads. Hardin saw only two remedies: either the resource must be divided into private property, or a government must control it by force. For the next two decades policy in many countries followed one path or the other. Forests that villages had managed for centuries were placed in the hands of the state, often with unhappy results, since a distant ministry could neither watch the trees nor win the help of those who lived among them.',
    'The weak point in the argument was its first sentence. Historians objected that the common lands of medieval England had never been open to all. The right to use them belonged to particular households, and custom laid down how many animals each might graze and when. Those who broke the rules were fined by a local court. Hardin had described not a commons but a place with no rules whatever. He conceded something of the kind himself in later years, remarking that he should have written of the "unmanaged" commons.',
    'It was the political scientist Elinor Ostrom who made the exceptions into a subject. Instead of reasoning about imaginary herdsmen she collected accounts of real ones. In the Swiss village of Törbel, a written rule of 1517 forbade anyone to send more cows to the mountain pasture than he could feed through the winter. In Valencia, in Spain, farmers have for centuries settled disputes about water at a court that meets every Thursday outside the cathedral. Lobster fishermen in Maine, Japanese villagers and Filipino rice growers had all devised arrangements of their own. Some had lasted for hundreds of years, and neither the market nor the state had designed them.',
    'Ostrom was equally interested in failure, and by setting the two side by side she identified features that the lasting cases tended to share. It was clear who had a right to the resource and who had not. The rules suited local conditions, and those affected could take part in changing them. Someone kept watch, and was answerable to the users. Penalties were mild for a first offence and grew heavier if it was repeated. There was a cheap and quick way of settling quarrels. She did not offer these as a recipe. There were, she liked to insist, no panaceas, and a rule that worked in one valley might be useless in the next.',
    'In 2009 she became the first woman to receive the Nobel Prize in economics, a field in which she held no degree. The award surprised many economists, some of whom had to look up her name. It was a sign that the profession had begun to take seriously what laboratory games were also showing: that people are neither saints nor the selfish calculators of the textbooks. Many will cooperate if they believe that others are doing so, and will even pay from their own pockets to punish those who are not. When they can talk to one another, cooperation rises sharply, though nothing in Hardin\'s reasoning would lead one to expect it.',
    'How far these lessons can be extended is uncertain. A village can see who has cut down a tree. The atmosphere is shared by eight billion strangers and some two hundred governments, none of which can be fined by the others. Ostrom herself, in her last years, argued against waiting for a single global agreement and in favour of action at many levels at once, by cities, regions and companies as well as nations, so that trust might be built up and mistakes put right. Whether that will be sufficient nobody can say. But her work disposed of one excuse. Ruin is not a law of nature. It is what happens when people who share something are given no means of discussing it.',
  ],
  groups: [
    {
      kind: 'headings',
      headings: [
        'Real communities that found solutions',
        'Can the idea work for the whole planet?',
        'A mistake about history',
        'A simple story with a gloomy end',
        'Why private property is always best',
        'What successful cases have in common',
        'Recognition and new evidence about behaviour',
        'Two answers that became policy',
        'The decline of village life',
      ],
      questions: [
        { text: 'A', answers: ['iv'], proof: 'until the pasture is ruined' },
        { text: 'B', answers: ['viii'], proof: 'policy in many countries followed one path or the other' },
        { text: 'C', answers: ['iii'], proof: 'the common lands of medieval England had never been open to all' },
        { text: 'D', answers: ['i'], proof: 'Instead of reasoning about imaginary herdsmen she collected accounts of real ones.' },
        { text: 'E', answers: ['vi'], proof: 'she identified features that the lasting cases tended to share' },
        { text: 'F', answers: ['vii'], proof: 'she became the first woman to receive the Nobel Prize in economics' },
        { text: 'G', answers: ['ii'], proof: 'How far these lessons can be extended is uncertain.' },
      ],
    },
    {
      kind: 'truth',
      questions: [
        { text: 'State control of village forests was usually a success.', answers: ['FALSE'], proof: 'often with unhappy results' },
        { text: 'Hardin later admitted that his description was not exact.', answers: ['TRUE'], proof: 'he should have written of the "unmanaged" commons' },
        { text: 'Hardin and Ostrom worked together for a time.', answers: ['NOT GIVEN'] },
      ],
    },
    {
      kind: 'gaps',
      maxWords: 2,
      questions: [
        { text: 'In Törbel, the number of cows allowed depended on how many could be fed during the ___.', answers: ['winter'], proof: 'more cows to the mountain pasture than he could feed through the winter' },
        { text: 'In Valencia a court deals with arguments about ___.', answers: ['water'], proof: 'settled disputes about water at a court' },
        { text: 'In lasting systems, the punishment for a ___ was not severe.', answers: ['first offence', 'first offense'], proof: 'Penalties were mild for a first offence' },
        { text: 'Experiments show that people cooperate more when they can ___ to each other.', answers: ['talk'], proof: 'When they can talk to one another, cooperation rises sharply' },
      ],
    },
  ],
};
