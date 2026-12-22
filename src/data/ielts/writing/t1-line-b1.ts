import type { IeltsWritingQuestion } from '../../ieltsWriting';

const items: IeltsWritingQuestion[] = [
  {
    id: 'w1-line-b01',
    task: 1,
    category: 'line-graph',
    prompt: 'The line graph below shows the percentage of adult men and women who smoked in one country between 1970 and 2020. Summarise the information by selecting and reporting the main features, and make comparisons where relevant.',
    dataDescription: 'In 1970, 58% of men and 32% of women smoked. The figure for men falls continuously: 49% in 1980, 38% in 1990, 30% in 2000, 24% in 2010 and 18% in 2020. The figure for women rises slightly to 34% in 1980, then declines to 29% in 1990, 25% in 2000, 20% in 2010 and 15% in 2020. The gap between the sexes narrows from 26 percentage points to 3.',
    chartData: {
      kind: 'line',
      xLabels: ['1970', '1980', '1990', '2000', '2010', '2020'],
      unit: '%',
      series: [
        { name: 'Men', values: [58, 49, 38, 30, 24, 18] },
        { name: 'Women', values: [32, 34, 29, 25, 20, 15] },
      ],
    },
    minWords: 150,
    timeMinutes: 20,
    sampleAnswers: [
      {
        band: 5,
        text: `The line graph show the percent of men and women who smoking in one country from 1970 to 2020.

In 1970, men smoke more than women. It was 58% for men and 32% for women. After that the number of men go down every years. In 1980 it was 49%, in 1990 it was 38% and in 2000 it was 30%. In 2010 is 24% and finally in 2020 is 18%.

For women, it is different. In 1980 it increased a little to 34%. Then it decreased to 29% in 1990, 25% in 2000, 20% in 2010 and 15% in 2020.

In conclusion, both men and women smoke less in 2020. Men is always more than women but the different is small at the end.`,
        explanation: 'Around Band 5: all the figures are accurate and there is a simple closing summary, but the body mostly lists year after year with little comparison. Tense switches between past and present ("men smoke more", "In 2010 is 24%"), and errors such as "who smoking", "every years" and "the different" are frequent.',
      },
      {
        band: 6.5,
        text: `The line graph compares the proportion of male and female smokers in a particular country over a 50-year period from 1970 to 2020.

Overall, smoking became much less common for both sexes. Men were always more likely to smoke than women, but the gap between them became much smaller.

In 1970, 58% of men smoked, which was much higher than the figure for women, at 32%. The percentage of male smokers then dropped steadily to 49% in 1980 and 38% in 1990. It continued to fall, reaching 30% in 2000 and only 18% by 2020.

In contrast, the figure for women increased slightly to 34% in 1980. After this, it also went down, to 29% in 1990 and 25% in 2000. By the end of the period, just 15% of women smoked. As a result, the difference between men and women was only 3% in 2020, compared with 26% at the beginning.`,
        explanation: 'A Band 6.5 answer: it has a clear overview, logical paragraphs and accurate figures, including a useful comparison of the gap at the start and end. The language is correct but plain and repetitive ("much higher", "also went down"), and "3%" should be "3 percentage points".',
      },
      {
        band: 8,
        text: `The line graph illustrates how the prevalence of smoking among adult men and women changed in one country between 1970 and 2020.

Overall, smoking declined markedly among both sexes, although the fall was far steeper for men. Consequently, a very wide gender gap at the start of the period had almost disappeared by its end.

In 1970, well over half of men (58%) were smokers, compared with just under a third of women (32%). Male smoking then fell without interruption, with the sharpest reductions occurring in the first two decades, when the figure dropped by 20 percentage points to 38%. The decline subsequently slowed somewhat, and by 2020 only 18% of men smoked.

Women, by contrast, initially moved in the opposite direction, their rate edging up to a peak of 34% in 1980. From then onwards it decreased at a fairly consistent pace, passing 25% at the turn of the century and finishing at 15%. This left the two groups separated by a mere 3 points, as opposed to 26 points fifty years earlier.`,
        explanation: 'A Band 8 response: the overview captures both the shared trend and the closing gap, and the data are selected and grouped rather than listed. Precise phrasing ("fell without interruption", "edging up to a peak") and accurate complex structures show a wide range with very little repetition.',
      },
    ],
  },
  {
    id: 'w1-line-b02',
    task: 1,
    category: 'line-graph',
    prompt: 'The line graph below shows the percentage of household waste that was recycled in three countries between 2000 and 2020. Summarise the information by selecting and reporting the main features, and make comparisons where relevant.',
    dataDescription: 'Country X starts at 30% in 2000 and rises steadily: 36% in 2005, 43% in 2010, 49% in 2015 and 55% in 2020. Country Y starts lowest at 8%, rises to 12% in 2005, then climbs steeply to 27% in 2010 and 44% in 2015, reaching 52% in 2020. Country Z begins at 22%, reaches 28% in 2005 and a peak of 31% in 2010, then falls to 26% in 2015 and 24% in 2020.',
    chartData: {
      kind: 'line',
      xLabels: ['2000', '2005', '2010', '2015', '2020'],
      unit: '%',
      series: [
        { name: 'Country X', values: [30, 36, 43, 49, 55] },
        { name: 'Country Y', values: [8, 12, 27, 44, 52] },
        { name: 'Country Z', values: [22, 28, 31, 26, 24] },
      ],
    },
    minWords: 150,
    timeMinutes: 20,
    sampleAnswers: [
      {
        band: 4.5,
        text: `This graph is about recycle household waste in three country from 2000 to 2020.

Country X is the most high. It start at 30% and go up to 36%, 43%, 49% and 55% in 2020. It is good for environment because people recycle more.

Country Y is very low in 2000, only 8%. But it increase very fast and in 2020 it have 52%.

Country Z is 22% in 2000. It go up to 31% in 2010 but after it go down to 24%. Maybe the government of this country not care about recycling.

Overall, two countries increase and one country is up and down.`,
        explanation: 'About Band 4.5: the main movements are visible, but the writer adds personal opinions ("It is good for environment", "Maybe the government... not care") that are not in the graph and do not belong in a Task 1 report. Verb forms and comparatives are often wrong ("the most high", "it have"), and the response is short.',
      },
      {
        band: 6,
        text: `The line graph shows how much household waste was recycled in three countries, X, Y and Z, from 2000 to 2020.

Overall, the recycling rate increased in Country X and Country Y, while Country Z had only a small change.

In 2000, Country X recycled 30% of its waste, which was the highest figure. This number went up steadily to 43% in 2010 and 55% in 2020. Country Z was in second place with 22% in 2000, and it rose to 31% in 2010. However, it then decreased to 26% in 2015 and 24% in 2020.

Country Y had the lowest percentage at the beginning, with only 8%. It increased slowly to 12% in 2005, but after that it rose very quickly to 27% in 2010 and 44% in 2015. In 2020, it reached 52%, which was much higher than Country Z and close to Country X.`,
        explanation: 'A Band 6 answer: the information is organised clearly, figures are accurate and there are some comparisons. The overview is weak because describing Country Z as a "small change" misses its rise and fall, and vocabulary is narrow ("went up", "increased", "rose" with "figure" and "number").',
      },
      {
        band: 7.5,
        text: `The line graph compares the proportion of household waste recycled in three countries over the two decades from 2000 to 2020.

Overall, Countries X and Y made substantial progress, whereas Country Z ended the period only slightly above where it began. Country X led throughout, although Y had nearly caught up by 2020.

Country X recycled 30% of its household waste in 2000, and this share grew at a remarkably even pace, adding six or seven points every five years to reach 55% in 2020. Country Y, starting from a low base of just 8%, saw only modest growth until 2005, when it stood at 12%. The following decade, however, witnessed a dramatic surge to 44%, followed by a further rise to 52%.

Country Z displayed a different pattern. Its recycling rate initially climbed from 22% to a high of 31% in 2010, but this improvement was not sustained. It slipped to 26% in 2015 and 24% in 2020, leaving it at less than half the level of either of the other two nations.`,
        explanation: 'A Band 7.5 response: the overview is clear and comparative, and each paragraph groups the data by trend with well-chosen figures. Vocabulary is varied and mostly precise ("a low base", "was not sustained"), though a few phrasings such as "witnessed a dramatic surge" feel slightly formulaic.',
      },
    ],
  },
  {
    id: 'w1-line-b03',
    task: 1,
    category: 'line-graph',
    prompt: 'The line graph below shows the number of international tourists visiting three island destinations between 2012 and 2022. Summarise the information by selecting and reporting the main features, and make comparisons where relevant.',
    dataDescription: 'Island A receives 1.2 million tourists in 2012, 1.8 million in 2014, 2.5 million in 2016, 3.1 million in 2018, plunges to 0.6 million in 2020 and recovers to 2.4 million in 2022. Island B receives 2.0 million in 2012, 2.2 million in 2014, 2.3 million in 2016, 2.4 million in 2018, 0.5 million in 2020 and 1.6 million in 2022. Island C receives 0.4 million in 2012, 0.6 million in 2014, 0.9 million in 2016, 1.3 million in 2018, 0.2 million in 2020 and 1.5 million in 2022, its highest figure.',
    chartData: {
      kind: 'line',
      xLabels: ['2012', '2014', '2016', '2018', '2020', '2022'],
      unit: 'million tourists',
      series: [
        { name: 'Island A', values: [1.2, 1.8, 2.5, 3.1, 0.6, 2.4] },
        { name: 'Island B', values: [2.0, 2.2, 2.3, 2.4, 0.5, 1.6] },
        { name: 'Island C', values: [0.4, 0.6, 0.9, 1.3, 0.2, 1.5] },
      ],
    },
    minWords: 150,
    timeMinutes: 20,
    sampleAnswers: [
      {
        band: 5,
        text: `The graph shows how many tourists visited three islands between 2012 and 2022.

In 2012, Island B had the most tourists with 2 million. Island A had 1.2 million and Island C only had 0.4 million. Then all islands increased until 2018. Island A increased to 3.1 million and it was the highest. Island B increased a few to 2.4 million and Island C increased to 1.3 million.

In 2020, all of them was decreased very much. Island A was 0.6 million, Island B was 0.5 million and Island C was 0.2 million.

In 2022, the tourists came back again. Island A was 2.4 million, B was 1.6 million and C was 1.5 million.`,
        explanation: 'Around Band 5: the data are accurate and follow a clear time order, but there is no overview summarising the main trends. Language is simple and repetitive ("increased", "was"), with errors such as "increased a few" and "all of them was decreased".',
      },
      {
        band: 6.5,
        text: `The line graph gives information about international tourist numbers on three islands from 2012 to 2022.

Overall, all three islands saw growth until 2018, followed by a sharp fall in 2020 and then a recovery. Island A was the most popular destination for most of the second half of the period.

In 2012, Island B attracted the most visitors, at 2 million, compared with 1.2 million for Island A and 0.4 million for Island C. Over the next six years, Island A's figure rose quickly to 3.1 million, overtaking Island B, which only increased slightly to 2.4 million. Island C also grew, to 1.3 million.

In 2020, the number of tourists dropped dramatically in all three places, with Island C receiving only 0.2 million people. By 2022, numbers had recovered. Island A reached 2.4 million and Island B 1.6 million, while Island C rose to 1.5 million, which was higher than its level in 2018.`,
        explanation: 'A Band 6.5 report: there is a clear overview, the overtaking point and the 2020 collapse are both identified, and comparisons are accurate. Sentences are mostly straightforward and vocabulary such as "rose", "dropped" and "recovered" could be more precise and varied.',
      },
      {
        band: 8,
        text: `The line graph charts annual international arrivals at three island destinations, recorded every two years from 2012 to 2022.

Overall, each island enjoyed steady growth until 2018, suffered a collapse in 2020 and then bounced back. Only Island C, however, had surpassed its earlier peak by 2022.

At the outset, Island B was the clear favourite with 2 million visitors, well ahead of Island A (1.2 million) and Island C (0.4 million). Island B's growth was sluggish, adding just 0.4 million by 2018. Island A, meanwhile, expanded rapidly, overtaking its rival by 2016 and reaching 3.1 million two years later. Island C's numbers more than tripled over the same six years, to 1.3 million.

The year 2020 saw arrivals plummet across the board, to between 0.2 and 0.6 million. The subsequent rebound was uneven. Islands A and B recovered to 2.4 and 1.6 million respectively, both still short of their 2018 figures, whereas Island C climbed to a new high of 1.5 million, almost drawing level with Island B.`,
        explanation: 'A Band 8 response: the overview highlights the single most interesting contrast, and the body compares the islands throughout instead of describing them one by one. Lexis such as "sluggish", "plummet" and "drawing level" is accurate and natural, and complex sentences are well controlled.',
      },
    ],
  },
  {
    id: 'w1-line-b04',
    task: 1,
    category: 'line-graph',
    prompt: 'The line graph below shows the percentage of households in one country that owned four electrical appliances between 1980 and 2020. Summarise the information by selecting and reporting the main features, and make comparisons where relevant.',
    dataDescription: 'Washing machine ownership rises gradually from 65% in 1980 to 72% in 1990, 80% in 2000, 85% in 2010 and 88% in 2020. Microwave ownership climbs steeply from 8% to 40%, 70%, 82% and then 84%. Dishwasher ownership grows slowly from 5% to 12%, 22%, 35% and 46%. DVD player ownership is 0% in 1980 and 1990, jumps to 45% in 2000 and 75% in 2010, then falls to 38% in 2020.',
    chartData: {
      kind: 'line',
      xLabels: ['1980', '1990', '2000', '2010', '2020'],
      unit: '%',
      series: [
        { name: 'Washing machine', values: [65, 72, 80, 85, 88] },
        { name: 'Microwave', values: [8, 40, 70, 82, 84] },
        { name: 'Dishwasher', values: [5, 12, 22, 35, 46] },
        { name: 'DVD player', values: [0, 0, 45, 75, 38] },
      ],
    },
    minWords: 150,
    timeMinutes: 20,
    sampleAnswers: [
      {
        band: 4.5,
        text: `The graph is show the household have four electrical from 1980 to 2020.

Washing machine is the most popular. In 1980 have 65% and in 2020 have 88%. It is go up all the time.

Microwave was 8% in 1980. Then it go up very quickly to 40% in 1990 and 70% in 2000. In 2020 it is 84%.

Dishwasher is low. It start 5% and finish 46%.

DVD player dont have in 1980 and 1990. In 2000 it is 45% and 2010 it is 75%, but in 2020 it go down to 38% because people use internet for watch film.`,
        explanation: 'About Band 4.5: each appliance is mentioned with some correct figures, but there is no overview and very little comparison. Basic verb forms are wrong ("is show", "It is go up"), "four electrical" is missing its noun, and the reason given for the DVD decline is not in the data.',
      },
      {
        band: 6,
        text: `The line graph shows the percentage of households which had a washing machine, a microwave, a dishwasher and a DVD player between 1980 and 2020.

Overall, ownership of most appliances increased over the period. Washing machines were the most common item, while dishwashers were less popular.

In 1980, 65% of households had a washing machine, and this figure rose gradually to 88% in 2020. Microwaves were owned by only 8% of households in 1980, but the number increased sharply to 70% in 2000 and then reached 84% in 2020. Dishwashers also went up, from 5% to 46%, although the growth was slow.

DVD players were not owned by anyone in 1980 and 1990. In 2000, 45% of households had one, and this increased to 75% in 2010. However, it fell to 38% in 2020, which was the only decrease in the graph.`,
        explanation: 'A Band 6 answer: all key trends are covered with accurate figures and there is a basic overview. It tends to describe one line after another with limited comparison between them, and phrases like "Dishwashers also went up" show weak control of word choice.',
      },
      {
        band: 7.5,
        text: `The line graph tracks the ownership of four electrical appliances among households in one country over a forty-year period beginning in 1980.

Overall, washing machines, microwaves and dishwashers all became more widespread. The DVD player was the exception, rising quickly before losing much of its popularity.

Washing machines were already found in 65% of homes in 1980 and remained the most common appliance thereafter, reaching 88% by 2020. Microwaves, initially a rarity at 8%, spread far more rapidly: their ownership had soared to 70% by 2000 and then levelled off, finishing at 84%, only slightly behind washing machines. Dishwashers followed a slower but consistent upward path, from 5% to 46%.

DVD players did not appear in any home until after 1990, yet by 2000 almost half of households (45%) had one, and the figure peaked at 75% a decade later. By 2020, however, it had roughly halved to 38%, leaving DVD players as the least owned of the four items.`,
        explanation: 'A Band 7.5 report: the overview separates the one exceptional trend from the rest, and the figures are woven into comparisons. There is good range ("initially a rarity", "levelled off"), with accurate tenses including the past perfect.',
      },
    ],
  },
  {
    id: 'w1-line-b05',
    task: 1,
    category: 'line-graph',
    prompt: 'The line graph below shows the percentage of the population aged 65 and over in three countries from 1990, with projections to 2050. Summarise the information by selecting and reporting the main features, and make comparisons where relevant.',
    dataDescription: 'In Country A the share of people aged 65 and over rises from 12% in 1990 to 17% in 2005 and 29% in 2020, and is projected to reach 34% in 2035 and 38% in 2050. In Country B it goes from 13% to 14% and 17%, and is projected to reach 21% and 23%. In Country C it starts at 5%, rises to 6% and 8%, and is projected to climb sharply to 15% in 2035 and 25% in 2050, overtaking Country B.',
    chartData: {
      kind: 'line',
      xLabels: ['1990', '2005', '2020', '2035', '2050'],
      unit: '%',
      series: [
        { name: 'Country A', values: [12, 17, 29, 34, 38] },
        { name: 'Country B', values: [13, 14, 17, 21, 23] },
        { name: 'Country C', values: [5, 6, 8, 15, 25] },
      ],
    },
    minWords: 150,
    timeMinutes: 20,
    sampleAnswers: [
      {
        band: 5,
        text: `The line graph shows the percentage of old people in three countries from 1990 to 2050.

In 1990, Country B had 13% old people, Country A had 12% and Country C had 5%. In 2005, Country A increased to 17%, but B and C only increased a little, to 14% and 6%.

In 2020, Country A was 29%, it was much more than other countries. Country B was 17% and C was 8%.

In the future, all countries will increase. In 2035, A is 34%, B is 21% and C is 15%. In 2050, A will be 38%, C will be 25% and B will be 23%.

So the old people will be more and more in these countries.`,
        explanation: 'Around Band 5: the figures are correct and past and future are partly distinguished, but the report is mainly a year-by-year list. The overview is very thin and appears only as a last sentence, and expressions such as "Country A was 29%" and "the old people will be more and more" are inaccurate.',
      },
      {
        band: 6.5,
        text: `The graph compares the proportion of people aged 65 or above in three countries between 1990 and 2050, including predictions for the future.

Overall, the percentage of elderly people is expected to increase in all three countries. Country A will have the highest figure, while Country C is predicted to see the fastest growth in the later years.

In 1990, the figures for Country A and Country B were similar, at 12% and 13%, whereas Country C had only 5%. Country A then grew quickly to 29% in 2020, and it is predicted to reach 38% by 2050.

Country B increased more slowly, from 13% to 17% in 2020, and is expected to be 23% at the end of the period. Country C remained low until 2020, with only 8%. However, it is forecast to rise sharply to 25% in 2050, which means it will overtake Country B.`,
        explanation: 'A Band 6.5 response: it has a relevant overview, sensible grouping and correct use of forecasting language ("is expected to", "is forecast to"). Some wording is loose, for example a country "grew" or "increased" when the writer means its elderly share did.',
      },
      {
        band: 8,
        text: `The line graph shows how the share of residents aged 65 and over in three countries changed between 1990 and 2020, and how it is projected to develop up to 2050.

Overall, all three populations are ageing, though at very different speeds. Country A is set to remain by far the oldest, while Country C, currently the youngest, is expected to move into second place.

In 1990, Countries A and B had almost identical proportions of older people (12% and 13% respectively), more than double the 5% recorded in Country C. Their paths soon diverged. Country A's figure surged to 29% by 2020 and is forecast to continue rising, albeit more gently, to 38%. Country B's increase has been, and should continue to be, far more gradual, ending at 23%.

Country C saw little change in the first thirty years, edging up to just 8%. From 2020 onwards, however, its proportion is predicted to roughly triple, reaching 25% in 2050 and thereby overtaking Country B.`,
        explanation: 'A Band 8 report: the overview is concise and insightful, and past data and projections are handled with accurate, varied tenses. Cohesion is smooth ("Their paths soon diverged", "albeit more gently") and every comparison is supported by a relevant figure.',
      },
    ],
  },
];

export default items;
