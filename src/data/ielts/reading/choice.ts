import type { ReadingPassage } from './types';

export const choice: ReadingPassage = {
  id: 'read-choice',
  title: 'Can We Have Too Much Choice?',
  topic: 'Psychology',
  level: 3,
  paragraphs: [
    'That more choice is better than less has long seemed too obvious to need defending. In economic theory an additional option can do no harm: a shopper who dislikes it need only ignore it. In political life choice is close to being another word for freedom. It was therefore with some relish that psychologists, at the turn of this century, began to claim that beyond a certain point the reverse was true, and that an abundance of options leaves people confused, passive and dissatisfied.',
    'The most celebrated piece of evidence came from a food shop in California. In a study published in 2000, Sheena Iyengar and Mark Lepper set up a table at which customers could taste jam. At some hours it held twenty-four varieties, at others only six. The larger display was the more attractive, drawing 60 per cent of those who walked by, against 40 per cent for the smaller. When it came to buying, however, the positions were reversed. Of those who had stopped at the small table, 30 per cent went on to purchase a jar; of those who had stopped at the large one, a mere 3 per cent did so.',
    'The finding travelled far beyond the universities. Barry Schwartz made it a centrepiece of his 2004 book The Paradox of Choice, in which he argued that the freedom to select from endless jeans, pensions and partners was making prosperous societies miserable. Each extra option, he reasoned, raises our expectations, adds to the attractions we must give up, and leaves us with nobody but ourselves to blame if the result disappoints. Business consultants took up the theme with enthusiasm, and the jam table became a fixture of management talks, usually with the advice that companies should offer less.',
    'Yet when other researchers looked for the effect, it proved strangely elusive. In 2010 Benjamin Scheibehenne and two colleagues combined the results of fifty experiments, published and unpublished, involving some 5,000 people. In some, a wider choice had discouraged people; in others it had encouraged them; and in many it had made no difference. Taken together, the average effect was almost exactly zero. This did not show that the jam study was wrong, but it did suggest that it could not bear the weight that had been placed upon it.',
    'A later analysis offered a way out of the impasse. Alexander Chernev and his co-authors, writing in 2015, asked not whether too much choice was harmful but when. Four conditions, they found, made trouble more likely: when the options were hard to compare, when the decision itself was demanding, when people were unsure of their own tastes, and when they were seriously trying to reach a decision rather than merely looking around. Someone who knows that she wants strawberry jam is not disturbed by twenty-three other kinds. Someone choosing a pension for the first time, from a list of products described in unfamiliar language, may well give up.',
    'People also differ in what they demand of a decision. In the 1950s the economist Herbert Simon observed that human beings seldom look for the best possible option. They look until they find one that is good enough, a habit he called "satisficing". Schwartz and others have since identified a contrasting type, the "maximiser", who cannot rest until every alternative has been examined. One study of university graduates looking for work found that maximisers obtained starting salaries around 20 per cent higher than those of their more easily pleased classmates. They were also less satisfied with the jobs they had got. By the ordinary measure they had chosen better; by their own account they felt worse.',
    'What, then, should a shop or a government do? Cutting the number of options is the crudest remedy, and often an unnecessary one. Goods can be arranged in clear categories, a sensible default can be supplied for those who do not wish to choose, and reviews or advisers can do some of the comparing on our behalf. Large online shops, with their millions of products, would hardly have prospered if abundance by itself drove customers away. The original insight survives, but in a humbler form. It is not choice that defeats us so much as choice without guidance, and the tale of the jam should perhaps be remembered as a lesson of another kind: that a striking result, however often it is repeated, is still only one result.',
  ],
  groups: [
    {
      kind: 'headings',
      headings: [
        'Circumstances that make the problem worse',
        'A failure to confirm the theory',
        'Why shops prefer to offer less',
        'An assumption that came under attack',
        'Better results, less happiness',
        'A dramatic difference in sales',
        'How an idea became popular',
        'The dangers of online shopping',
        'Help rather than fewer options',
      ],
      questions: [
        { text: 'A', answers: ['iv'], proof: 'That more choice is better than less has long seemed too obvious to need defending.' },
        { text: 'B', answers: ['vi'], proof: 'of those who had stopped at the large one, a mere 3 per cent did so' },
        { text: 'C', answers: ['vii'], proof: 'The finding travelled far beyond the universities.' },
        { text: 'D', answers: ['ii'], proof: 'when other researchers looked for the effect, it proved strangely elusive' },
        { text: 'E', answers: ['i'], proof: 'Four conditions, they found, made trouble more likely' },
        { text: 'F', answers: ['v'], proof: 'By the ordinary measure they had chosen better; by their own account they felt worse.' },
        { text: 'G', answers: ['ix'], proof: 'It is not choice that defeats us so much as choice without guidance' },
      ],
    },
    {
      kind: 'choice',
      questions: [
        {
          text: 'What does the writer say about the analysis of fifty experiments?',
          options: ['It showed that the jam study had been carried out badly.', 'It suggested that too much importance had been given to the jam study.', 'It proved that people prefer a wide choice.', 'It ignored experiments that had not been published.'],
          answers: ['B'], proof: 'it could not bear the weight that had been placed upon it',
        },
        {
          text: 'The example of strawberry jam is used to show that',
          options: ['some products are easier to sell than others.', 'most people have similar tastes.', 'shoppers rarely compare what is on offer.', 'people who know what they want are not harmed by choice.'],
          answers: ['D'], proof: 'Someone who knows that she wants strawberry jam is not disturbed by twenty-three other kinds.',
        },
        {
          text: 'What is the writer\'s final point about the jam study?',
          options: ['It should not be treated as proof by itself.', 'It should be repeated in other countries.', 'It has been of no value.', 'It was misunderstood by its own authors.'],
          answers: ['A'], proof: 'a striking result, however often it is repeated, is still only one result',
        },
      ],
    },
    {
      kind: 'truth',
      questions: [
        { text: 'More people stopped at the table with fewer kinds of jam.', answers: ['FALSE'], proof: 'The larger display was the more attractive' },
        { text: 'Schwartz believed that more options lead us to expect more.', answers: ['TRUE'], proof: 'raises our expectations' },
        { text: 'Simon thought that people usually search for the best option.', answers: ['FALSE'], proof: 'human beings seldom look for the best possible option' },
        { text: 'Maximisers changed jobs more often than their classmates.', answers: ['NOT GIVEN'] },
      ],
    },
  ],
};
