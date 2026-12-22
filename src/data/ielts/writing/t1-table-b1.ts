import type { IeltsWritingQuestion } from '../../ieltsWriting';

const items: IeltsWritingQuestion[] = [
  {
    id: 'w1-table-b01',
    task: 1,
    category: 'table',
    prompt: 'The table below shows the percentage of adults with four health-related habits or conditions in four countries in 2019. Summarise the information by selecting and reporting the main features, and make comparisons where relevant.',
    dataDescription: 'Percentage of adults in 2019. Japan: daily smokers 17%, obese 5%, exercising regularly 45%, eating five portions of fruit and vegetables a day 30%. United States: smokers 12%, obese 42%, regular exercise 53%, five a day 12%. France: smokers 25%, obese 17%, regular exercise 40%, five a day 33%. Australia: smokers 11%, obese 31%, regular exercise 55%, five a day 8%.',
    chartData: {
      kind: 'table',
      columns: ['Country', 'Daily smokers (%)', 'Obese (%)', 'Regular exercise (%)', 'Five a day (%)'],
      rows: [
        ['Japan', 17, 5, 45, 30],
        ['United States', 12, 42, 53, 12],
        ['France', 25, 17, 40, 33],
        ['Australia', 11, 31, 55, 8],
      ],
    },
    minWords: 150,
    timeMinutes: 20,
    sampleAnswers: [
      {
        band: 5,
        text: `The table give information about health of adults in Japan, United States, France and Australia in 2019.

In Japan, 17% people smoke every day and only 5% are obese. 45% do exercise and 30% eat five fruit and vegetable. In United States, smoker is 12% and obese is 42%, which is very big. Exercise is 53% and five a day is 12%.

In France, the smokers are 25%, it is the most high. Obese is 17%, exercise is 40% and five a day is 33%. In Australia, 11% smoke, 31% are obese, 55% do exercise and 8% eat five a day.

To sum up, United States has the most obese people and France has the most smoker. Japan is healthy country.`,
        explanation: 'Around Band 5: every figure is reported, but mostly as a country-by-country list with almost no comparison until the final lines. Errors such as "The table give", "the most high" and "the most smoker" are frequent, and the claim that Japan is a "healthy country" is not supported with any explanation from the data.',
      },
      {
        band: 6.5,
        text: `The table compares four health indicators among adults in Japan, the United States, France and Australia in 2019.

Overall, obesity was much more common in the United States and Australia than in Japan and France. However, people in these two countries also exercised more, although they ate less fruit and vegetables.

The obesity rate was highest in the United States, at 42%, followed by Australia with 31%. France had a lower figure of 17%, and Japan had only 5%. Regarding exercise, Australia ranked first with 55%, slightly more than the United States at 53%, while the figures for Japan and France were 45% and 40%.

France had the largest proportion of daily smokers, at 25%, compared with 17% in Japan, 12% in the United States and 11% in Australia. In terms of diet, 33% of French adults ate five portions of fruit and vegetables a day, and 30% of Japanese did so. By contrast, the figures were only 12% for Americans and 8% for Australians.`,
        explanation: 'A clear Band 6.5 report: there is a sensible overview and the figures are grouped by indicator with accurate comparisons. It stays at this level because the sentence patterns are repetitive ("at 42%", "with 31%") and the contrasts are stated without being drawn together.',
      },
      {
        band: 8,
        text: `The table compares the prevalence of four health-related habits and conditions among adults in Japan, the United States, France and Australia in 2019.

Overall, no country performed best on every measure. The United States and Australia combined the highest levels of regular exercise with the most obesity and the poorest fruit and vegetable intake, whereas Japan and France showed broadly the opposite pattern.

The gap in obesity was particularly striking. While only 5% of Japanese adults were obese, the figure was 17% in France, 31% in Australia and as high as 42% in the United States. Yet exercise was most widespread in Australia (55%) and the United States (53%), well ahead of Japan (45%) and France (40%).

Diet followed a clearer divide. Around a third of adults in France (33%) and Japan (30%) ate five portions of fruit and vegetables daily, compared with just 12% of Americans and a mere 8% of Australians. France did, however, have by far the most daily smokers, at 25%, more than double the proportions in Australia (11%) and the United States (12%), with Japan falling in between at 17%.`,
        explanation: 'A strong Band 8 response: the overview identifies the real pattern (more exercise but also more obesity), and the body is organised around contrasts rather than rows. Phrases such as "as high as", "a mere 8%" and "more than double" show flexible, precise comparison with virtually no errors.',
      },
    ],
  },
  {
    id: 'w1-table-b02',
    task: 1,
    category: 'table',
    prompt: 'The table below shows the percentage of five types of household waste that were recycled in one town in 2005, 2012 and 2020. Summarise the information by selecting and reporting the main features, and make comparisons where relevant.',
    dataDescription: 'Recycling rates in 2005, 2012 and 2020 respectively: paper 45%, 62%, 78%; glass 50%, 58%, 66%; metal 35%, 49%, 57%; plastic 8%, 21%, 46%; food waste 3%, 6%, 40%.',
    chartData: {
      kind: 'table',
      columns: ['Material', '2005 (%)', '2012 (%)', '2020 (%)'],
      rows: [
        ['Paper', 45, 62, 78],
        ['Glass', 50, 58, 66],
        ['Metal', 35, 49, 57],
        ['Plastic', 8, 21, 46],
        ['Food waste', 3, 6, 40],
      ],
    },
    minWords: 150,
    timeMinutes: 20,
    sampleAnswers: [
      {
        band: 4.5,
        text: `The table shows recycle of waste in a town in 2005, 2012 and 2020. There are paper, glass, metal, plastic and food.

In 2005, glass is 50% and paper is 45%. Metal is 35%. Plastic is only 8% and food is 3%.

In 2012, all of them go up. Paper is 62%, glass is 58%, metal 49%, plastic 21% and food 6%.

In 2020, paper become 78%, glass 66%, metal 57%, plastic 46% and food waste 40%.

I think people in the town care more about environment now, so they recycling more.`,
        explanation: 'Around Band 4.5: the figures are copied year by year with no overview and hardly any comparison between materials. Errors like "recycle of waste", "paper become" and "they recycling" are basic, and the closing opinion adds speculation that Task 1 does not ask for.',
      },
      {
        band: 6,
        text: `The table illustrates how much of five kinds of household waste was recycled in a town in 2005, 2012 and 2020.

Overall, the recycling rate increased for all materials during this period. Paper had the highest rate at the end, while food waste had the lowest.

In 2005, glass was recycled the most, at 50%, followed by paper at 45% and metal at 35%. Plastic and food waste were very low, at only 8% and 3%. By 2012, paper had risen to 62% and it became the first, higher than glass with 58%. Metal also increased to 49%, and plastic went up to 21%, but food waste only grew to 6%.

In 2020, the figure for paper reached 78%, and glass and metal were 66% and 57%. Plastic increased a lot to 46%. Food waste also increased dramatically to 40%, which was much higher than before.`,
        explanation: 'A solid Band 6 answer: it has an overview and reports the data accurately in time order, noting that paper overtook glass. It is limited by repetitive verbs ("increased", "went up"), an awkward phrase ("became the first") and little analysis of which materials improved most.',
      },
      {
        band: 7.5,
        text: `The table illustrates changes in the recycling rates of five categories of household waste in one town between 2005 and 2020.

Overall, a growing share of every material was recycled. Paper, glass and metal remained the most commonly recycled throughout, but the most dramatic progress was made with plastic and food waste, which started from a very low base.

In 2005, glass had the highest rate, at 50%, narrowly ahead of paper (45%), with metal further behind at 35%. Paper then overtook glass, climbing to 62% in 2012 and 78% in 2020. Glass rose more modestly, to 66% by the end, while metal increased from 35% to 57%.

The figures for plastic and food waste were initially negligible, at 8% and 3% respectively. Plastic recycling grew to 21% in 2012 before more than doubling to 46%. Food waste showed an even sharper jump: having edged up to just 6% in 2012, it soared to 40% eight years later, although it was still the least recycled category.`,
        explanation: 'A Band 7.5 response: it has a well-judged overview and groups materials by their starting level and pace of change. Trend language is varied and accurate ("narrowly ahead of", "edged up", "soared"); slightly more direct comparison in the final year would lift it further.',
      },
    ],
  },
  {
    id: 'w1-table-b03',
    task: 1,
    category: 'table',
    prompt: 'The table below gives information about international visitors to five destinations in 2023: the number of arrivals, the average length of stay and the average amount spent per visitor. Summarise the information by selecting and reporting the main features, and make comparisons where relevant.',
    dataDescription: 'In 2023: Thailand received 28 million arrivals, average stay 9 nights, average spending US$1,200. Vietnam: 13 million, 8 nights, US$1,100. Japan: 25 million, 7 nights, US$1,500. Australia: 7 million, 14 nights, US$3,200. Iceland: 2 million, 6 nights, US$2,100.',
    chartData: {
      kind: 'table',
      columns: ['Destination', 'Arrivals (millions)', 'Average stay (nights)', 'Spending per visitor (US$)'],
      rows: [
        ['Thailand', 28, 9, 1200],
        ['Vietnam', 13, 8, 1100],
        ['Japan', 25, 7, 1500],
        ['Australia', 7, 14, 3200],
        ['Iceland', 2, 6, 2100],
      ],
    },
    minWords: 150,
    timeMinutes: 20,
    sampleAnswers: [
      {
        band: 5,
        text: `The table show about tourists who visit five places in 2023. It has arrivals, stay and spend money.

Thailand have the most visitors with 28 million. Japan is second, 25 million. Vietnam is 13 million, Australia 7 million and Iceland only 2 million.

For stay, Australia is longest with 14 nights. Thailand is 9 nights, Vietnam 8 nights, Japan 7 nights and Iceland 6 nights.

For money, the visitor in Australia spend 3200 dollars, it is the most expensive. Iceland is 2100 dollars. Japan is 1500, Thailand is 1200 and Vietnam is 1100.

So Thailand is popular but Australia is get more money from one person.`,
        explanation: 'Around Band 5: the three columns are reported clearly one after another and a basic conclusion is drawn. There is little linking between the columns, and errors such as "The table show about", "Thailand have" and "is get" limit the score.',
      },
      {
        band: 6.5,
        text: `The table presents data on international tourism in five destinations in 2023, including arrival numbers, length of stay and average spending.

Overall, Thailand attracted the most visitors, whereas Australia had the longest stays and the highest spending per person.

Thailand received 28 million arrivals, a little more than Japan with 25 million. Vietnam had 13 million, which was less than half of Thailand's figure. Australia and Iceland were visited by far fewer people, at 7 million and 2 million respectively.

Visitors to Australia stayed for 14 nights on average and spent US$3,200, which was the highest in both categories. In the other countries, the average stay was between 6 and 9 nights. Iceland had the shortest stay at 6 nights, but its visitors spent US$2,100, which was the second highest amount. Japan came next with US$1,500, while spending in Thailand and Vietnam was similar, at US$1,200 and US$1,100.`,
        explanation: 'A clear Band 6.5 report with an accurate overview, grouped figures and one useful observation about Iceland. The range is somewhat restricted, with several "which was" clauses, and the relationship between popularity and spending is not fully developed.',
      },
      {
        band: 8,
        text: `The table compares five destinations in terms of international arrivals, average length of stay and spending per visitor in 2023.

Overall, the countries that drew the largest crowds were not those where each tourist spent the most. Thailand and Japan dominated in visitor numbers, while Australia stood out for both long stays and high expenditure.

Thailand welcomed 28 million arrivals, narrowly more than Japan (25 million) and over twice as many as Vietnam (13 million). Australia, with 7 million, and Iceland, with only 2 million, were much smaller markets.

The ranking changes considerably when spending is considered. A typical visitor to Australia spent US$3,200, almost three times the figure for Vietnam (US$1,100), and stayed 14 nights, considerably longer than anywhere else. Iceland is a notable case: although its visitors stayed the shortest time, just six nights, they spent US$2,100 each, the second-highest sum. Japan (US$1,500) and Thailand (US$1,200) occupied the lower-middle positions, despite their popularity.`,
        explanation: 'A strong Band 8 answer: the overview captures the key contrast between popularity and value, and the details support it selectively. Comparisons such as "over twice as many" and "almost three times" are accurate, and the structure flows naturally from volume to spending.',
      },
    ],
  },
  {
    id: 'w1-table-b04',
    task: 1,
    category: 'table',
    prompt: 'The table below shows the average number of minutes per day that men and women in one country spent on five household tasks in 2000 and 2020. Summarise the information by selecting and reporting the main features, and make comparisons where relevant.',
    dataDescription: 'Average minutes per day. Cooking: men 20 (2000) and 34 (2020), women 75 and 62. Cleaning: men 12 and 18, women 58 and 45. Laundry: men 3 and 7, women 24 and 18. Shopping: men 22 and 24, women 35 and 30. Household repairs: men 18 and 14, women 4 and 5. Totals: men 75 and 97, women 196 and 160.',
    chartData: {
      kind: 'table',
      columns: ['Task', 'Men 2000', 'Men 2020', 'Women 2000', 'Women 2020'],
      rows: [
        ['Cooking', 20, 34, 75, 62],
        ['Cleaning', 12, 18, 58, 45],
        ['Laundry', 3, 7, 24, 18],
        ['Shopping', 22, 24, 35, 30],
        ['Repairs', 18, 14, 4, 5],
      ],
    },
    minWords: 150,
    timeMinutes: 20,
    sampleAnswers: [
      {
        band: 5,
        text: `The table shows how many minutes men and women do housework in 2000 and 2020.

Women spend more time than men in cooking, cleaning, laundry and shopping. In 2000 women cook 75 minutes but men only 20 minutes. In 2020 it change to 62 and 34. Cleaning of women was 58 and then 45, men was 12 and then 18. Laundry is small, men 3 and 7, women 24 and 18.

For shopping, men is 22 and 24, women is 35 and 30. Only repairs men do more, 18 and 14 minutes, women just 4 and 5.

In general men doing more housework in 2020 and women doing less.`,
        explanation: 'Around Band 5: the main gender difference is noticed and the data is mostly complete, but it is presented as a string of number pairs. Tense control is weak ("In 2000 women cook", "it change") and forms like "men is" and "men doing" recur.',
      },
      {
        band: 6,
        text: `The table gives information about the time that men and women spent on five household tasks each day in 2000 and 2020.

Overall, women did much more housework than men in both years, but the difference between them became smaller.

In 2000, women spent 75 minutes on cooking, while men spent only 20 minutes. Twenty years later, the figure for women fell to 62 minutes and the figure for men rose to 34 minutes. Cleaning had a similar trend, with women's time decreasing from 58 to 45 minutes and men's time increasing from 12 to 18 minutes.

Laundry took women 24 minutes in 2000 and 18 minutes in 2020, compared with only 3 and 7 minutes for men. For shopping, the gap was smaller, at 35 and 30 minutes for women and 22 and 24 minutes for men. Repairs was the only task where men spent more time than women, although their time dropped from 18 to 14 minutes.`,
        explanation: 'A Band 6 report: the overview is accurate, all tasks are covered and there are several direct comparisons. The vocabulary is safe and repetitive ("the figure for", "spent ... minutes"), and there is a small agreement slip ("Repairs was").',
      },
      {
        band: 7.5,
        text: `The table compares the average daily time that men and women in one country devoted to five domestic tasks in 2000 and 2020.

Overall, although women continued to shoulder the larger share of household work, the gender gap narrowed noticeably over the two decades. Repairs were the sole activity dominated by men.

Cooking showed the biggest shift. Women's time in the kitchen fell from 75 to 62 minutes, whereas men's rose from 20 to 34. Cleaning followed the same pattern, dropping from 58 to 45 minutes for women and increasing from 12 to 18 for men. In laundry, men more than doubled their contribution, yet at 7 minutes it remained well below the 18 recorded for women.

The changes in the other tasks were minor. Shopping was the most evenly shared chore by 2020, at 24 minutes for men and 30 for women. Meanwhile, men's time on repairs declined from 18 to 14 minutes, while women's barely moved, from 4 to 5.`,
        explanation: 'A Band 7.5 response: it leads with the narrowing gap and organises the detail by size of change. Expressions such as "shoulder the larger share" and "the sole activity" are effective, though adding total daily figures would strengthen the overview further.',
      },
    ],
  },
  {
    id: 'w1-table-b05',
    task: 1,
    category: 'table',
    prompt: 'The table below shows the percentage of people aged under 15 and aged 65 or over in five countries in 1980 and 2020. Summarise the information by selecting and reporting the main features, and make comparisons where relevant.',
    dataDescription: 'Under 15 in 1980 and 2020: Japan 24% and 12%; Italy 22% and 13%; China 35% and 18%; Vietnam 42% and 23%; Nigeria 45% and 43%. Aged 65 or over in 1980 and 2020: Japan 9% and 29%; Italy 13% and 23%; China 5% and 13%; Vietnam 6% and 8%; Nigeria 3% and 3%.',
    chartData: {
      kind: 'table',
      columns: ['Country', 'Under 15, 1980 (%)', 'Under 15, 2020 (%)', '65+, 1980 (%)', '65+, 2020 (%)'],
      rows: [
        ['Japan', 24, 12, 9, 29],
        ['Italy', 22, 13, 13, 23],
        ['China', 35, 18, 5, 13],
        ['Vietnam', 42, 23, 6, 8],
        ['Nigeria', 45, 43, 3, 3],
      ],
    },
    minWords: 150,
    timeMinutes: 20,
    sampleAnswers: [
      {
        band: 5,
        text: `The table is about young people and old people in Japan, Italy, China, Vietnam and Nigeria in 1980 and 2020.

The percent of children under 15 was go down in all countries. Japan was 24% to 12%, Italy 22% to 13%, China 35% to 18%, Vietnam 42% to 23% and Nigeria 45% to 43%.

About old people 65 or over, Japan increase very much from 9% to 29%. Italy was 13% to 23%, China 5% to 13% and Vietnam 6% to 8%. Nigeria was same 3%.

In conclusion, Japan has many old people and Nigeria has many childrens in 2020.`,
        explanation: 'Around Band 5: both age groups are covered with accurate figures and there is a simple concluding comparison. The report relies on lists of "X% to Y%", and errors such as "was go down", "Japan increase" and "childrens" are noticeable.',
      },
      {
        band: 6.5,
        text: `The table shows the proportion of young and elderly people in five countries in 1980 and 2020.

Overall, the percentage of children fell in every country, while the percentage of older people rose in all of them except Nigeria. Japan and Italy had the oldest populations, and Nigeria had the youngest.

In 1980, Nigeria and Vietnam had the highest proportions of under-15s, at 45% and 42%. By 2020, Vietnam's figure had fallen to 23%, but Nigeria's had only decreased slightly to 43%. China also saw a large drop, from 35% to 18%. The figures for Japan and Italy were lower, declining to 12% and 13%.

Regarding people aged 65 or over, Japan experienced the biggest increase, from 9% to 29%. Italy's share grew from 13% to 23%, and China's from 5% to 13%. In contrast, Vietnam only rose from 6% to 8%, and Nigeria stayed at 3%.`,
        explanation: 'A Band 6.5 report: the overview is clear and accurate and the figures are organised by age group. It is let down slightly by mechanical phrasing and an imprecise expression ("Vietnam only rose"), and it does not link the two age groups together.',
      },
      {
        band: 8,
        text: `The table compares the shares of children (under 15) and older people (65 and over) in the populations of five countries in 1980 and 2020.

Overall, populations aged in every country except Nigeria, where the age structure barely changed. The shift was most pronounced in Japan, which by 2020 had more than twice as many elderly residents as children.

In 1980, children outnumbered older people everywhere, making up 45% of Nigerians and 42% of Vietnamese. Over the next four decades, this proportion roughly halved in Japan (from 24% to 12%), China (35% to 18%) and, to a slightly lesser extent, Vietnam (42% to 23%), while Italy's fell from 22% to 13%. Nigeria's figure, by contrast, slipped only two points to 43%.

The elderly population moved in the opposite direction. Japan's share more than tripled to 29%, overtaking Italy, whose figure rose from 13% to 23%. China's climbed from 5% to 13%, whereas Vietnam saw only a slight rise, to 8%, and Nigeria remained at just 3%.`,
        explanation: 'A strong Band 8 response: the overview synthesises both columns into one idea, ageing, and the body supports it with well-chosen ratios ("roughly halved", "more than tripled"). Cohesion is smooth and the grammar is accurate and varied.',
      },
    ],
  },
];

export default items;
