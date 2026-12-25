import type { ReadingPassage } from './types';

export const languages: ReadingPassage = {
  id: 'read-languages',
  title: 'When a Language Falls Silent',
  topic: 'Language',
  level: 3,
  paragraphs: [
    'When Marie Smith Jones died in Alaska in January 2008, at the age of eighty-nine, a language died with her. She was the last person to have spoken Eyak from childhood, and for some fifteen years she had had nobody to speak it with. Her case was unusual only in being so well recorded. Of the roughly 7,000 languages in use today, around 40 per cent are thought to be endangered, and most of these will vanish without an obituary.',
    'Languages have always disappeared, as Latin\'s rivals in ancient Italy could testify, but the present rate is probably without precedent. It is tempting to picture the cause as violence, and conquest and disease have indeed silenced many peoples. More often, however, the speakers survive and the language does not. For much of the nineteenth and twentieth centuries, children in Australia, North America and elsewhere were punished at school for using their mother tongue. Many of them grew up determined to spare their own children the same humiliation. A language is seldom abandoned because its speakers cease to value it. It is abandoned because they have been given reason to think that it will hold their children back.',
    'Does it matter? A common view is that it does not, or even that a world with fewer languages would be a more harmonious one. The argument is weaker than it looks. Some of the bloodiest civil wars have been fought between people who understood one another perfectly. Nor need anyone choose between a small language and a large one, for the majority of human beings manage more than one language without strain. What is lost when a community changes over completely is not a barrier to communication but one of the things there was to communicate.',
    'Part of the loss is scientific. In Guugu Yimithirr, spoken in the far north-east of Australia, there are no everyday words for left and right as English has them. A speaker will warn you of an ant north of your foot, and must therefore keep track of the compass directions at every moment, indoors as well as out. Before such languages were studied, it was widely assumed that all human beings describe space from the position of their own bodies. Every undocumented language that disappears may take with it a counter-example of this kind, and we shall not know what we have missed.',
    'Knowledge of a more practical sort is also at risk. Communities that have lived in one place for centuries possess detailed names for its plants and animals, and these names often record distinctions that outsiders have overlooked. One study of medicinal plants in North America, the north-west Amazon and New Guinea concluded that most of the uses it examined were known in one language only. It would be wrong to suppose that such knowledge is untranslatable. The difficulty is that, in practice, no one translates it. When the young change languages, they generally stop asking the questions to which the old words were the answers.',
    'Decline can sometimes be reversed. Hebrew, which for many centuries had been used for prayer and scholarship but was hardly anyone\'s mother tongue, is now the daily speech of millions. It is an encouraging example but a misleading one, since the settlers who revived it came from many countries and needed a language in common. The experience of Maori in New Zealand is more instructive. In 1982, when most fluent speakers were already past middle age, Maori families opened the first of the "language nests", nurseries in which older people spoke nothing but Maori to small children. Hundreds followed within a few years. The language is not yet safe, but it is heard again in schools, on television and in Parliament.',
    'Technology is frequently proposed as the rescuer. Recordings, dictionaries and telephone apps have their uses, and descendants have occasionally rebuilt a lost language from the notes of a long-dead linguist. But a recording preserves a language much as a photograph preserves a person. What keeps a language alive is a kitchen in which it is spoken and a child who has reason to answer in it. Outsiders can offer money, training and, above all, an end to contempt. The decision to go on speaking belongs to the speakers, and those who admire a language from afar should be slow to reproach a family that has chosen otherwise.',
  ],
  groups: [
    {
      kind: 'paragraph',
      questions: [
        { text: 'a reason why one success may not be a useful model for others', answers: ['F'], proof: 'came from many countries and needed a language in common' },
        { text: 'a comparison showing the limits of recordings', answers: ['G'], proof: 'a recording preserves a language much as a photograph preserves a person' },
        { text: 'an example of a belief that was corrected by studying a language', answers: ['D'], proof: 'it was widely assumed that all human beings describe space from the position of their own bodies' },
        { text: 'an explanation of why parents stop passing on a language', answers: ['B'], proof: 'it will hold their children back' },
        { text: 'a claim that information about nature may exist in a single language', answers: ['E'], proof: 'most of the uses it examined were known in one language only' },
      ],
    },
    {
      kind: 'choice',
      questions: [
        {
          text: 'What does the writer say was unusual about Eyak?',
          options: ['It had never been written down.', 'Its end was carefully documented.', 'It disappeared very quickly.', 'It was spoken only by adults.'],
          answers: ['B'], proof: 'Her case was unusual only in being so well recorded.',
        },
        {
          text: 'Why does the writer mention civil wars?',
          options: ['To explain why many languages have disappeared.', 'To show that languages cause conflict.', 'To argue that small languages need protection.', 'To show that sharing a language does not guarantee peace.'],
          answers: ['D'], proof: 'Some of the bloodiest civil wars have been fought between people who understood one another perfectly.',
        },
        {
          text: 'What does the writer think about families who give up a language?',
          options: ['They should not be criticised.', 'They will regret their decision.', 'They do not value their culture.', 'They should be offered money to continue.'],
          answers: ['A'], proof: 'should be slow to reproach a family that has chosen otherwise',
        },
      ],
    },
    {
      kind: 'gaps',
      maxWords: 2,
      questions: [
        { text: 'In the past, many children were ___ at school for speaking their own language.', answers: ['punished'], proof: 'were punished at school for using their mother tongue' },
        { text: 'Speakers of Guugu Yimithirr must always be aware of ___.', answers: ['compass directions'], proof: 'must therefore keep track of the compass directions at every moment' },
        { text: 'For centuries Hebrew was used mainly for scholarship and ___.', answers: ['prayer'], proof: 'had been used for prayer and scholarship' },
        { text: 'In Maori "language nests", small children are taught by ___.', answers: ['older people'], proof: 'older people spoke nothing but Maori to small children' },
        { text: 'The writer says that outsiders can give money and ___, and show respect.', answers: ['training'], proof: 'Outsiders can offer money, training and, above all, an end to contempt.' },
      ],
    },
  ],
};
