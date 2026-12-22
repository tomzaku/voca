import type { IeltsWritingQuestion } from '../../ieltsWriting';

const items: IeltsWritingQuestion[] = [
  {
    id: 'w1-table-b06',
    task: 1,
    category: 'table',
    prompt: 'The table below shows the number of doctors, nurses and hospital beds per 1,000 people, together with average life expectancy, in four countries in 2021. Summarise the information by selecting and reporting the main features, and make comparisons where relevant.',
    dataDescription: 'Per 1,000 people in 2021. Germany: 4.5 doctors, 12.0 nurses, 7.8 hospital beds, life expectancy 81 years. South Korea: 2.6 doctors, 8.8 nurses, 12.8 beds, 84 years. United Kingdom: 3.2 doctors, 8.7 nurses, 2.4 beds, 81 years. Mexico: 2.5 doctors, 2.9 nurses, 1.0 beds, 70 years.',
    chartData: {
      kind: 'table',
      columns: ['Country', 'Doctors', 'Nurses', 'Hospital beds', 'Life expectancy (years)'],
      rows: [
        ['Germany', 4.5, 12.0, 7.8, 81],
        ['South Korea', 2.6, 8.8, 12.8, 84],
        ['United Kingdom', 3.2, 8.7, 2.4, 81],
        ['Mexico', 2.5, 2.9, 1.0, 70],
      ],
    },
    minWords: 150,
    timeMinutes: 20,
    sampleAnswers: [
      {
        band: 4.5,
        text: `The table show the doctor, nurse, bed and life in four country in 2021.

Germany have 4.5 doctors, 12 nurses and 7.8 beds. People live 81 years. South Korea have 2.6 doctors, 8.8 nurses and 12.8 beds, and people live 84 years. United Kingdom have 3.2 doctors, 8.7 nurses and 2.4 beds, live 81 years. Mexico have 2.5 doctors, 2.9 nurses and 1 bed, live 70 years.

Germany is the most doctor and nurse. Korea is the most bed. Mexico is the lowest all thing, so the people there die more early.`,
        explanation: 'Around Band 4.5: the figures are transferred row by row and the leaders in some columns are identified. There is no real overview, the unit "per 1,000 people" is never mentioned, and errors ("The table show", "is the most doctor", "lowest all thing") are frequent.',
      },
      {
        band: 6.5,
        text: `The table compares medical resources per 1,000 people and life expectancy in Germany, South Korea, the United Kingdom and Mexico in 2021.

Overall, Mexico had the lowest figures in all categories, while Germany had the most medical staff and South Korea had the most hospital beds and the longest life expectancy.

Germany had 4.5 doctors and 12 nurses per 1,000 people, which was the highest of the four countries. The UK had the second highest number of doctors at 3.2, followed by South Korea with 2.6 and Mexico with 2.5. The figures for nurses in South Korea and the UK were almost the same, at 8.8 and 8.7, but Mexico had only 2.9.

South Korea had 12.8 beds, much more than Germany with 7.8. The UK had 2.4 beds and Mexico only 1. People in South Korea lived to 84 years on average, compared with 81 in Germany and the UK and 70 in Mexico.`,
        explanation: 'A Band 6.5 response: it has a sound overview, covers every column accurately and compares countries within each. It does not comment on how resources relate to life expectancy, and the language relies heavily on "had".',
      },
      {
        band: 7.5,
        text: `The table compares four countries in terms of healthcare resources, measured per 1,000 inhabitants, and average life expectancy in 2021.

Overall, Mexico lagged behind the other three nations on every measure. Among the others, however, having more of a particular resource did not consistently correspond to longer lives.

Germany was the best staffed, with 4.5 doctors and 12 nurses per 1,000 people. The UK came second for doctors (3.2), but its figure for nurses (8.7) was virtually identical to South Korea's (8.8). Mexico, with 2.5 doctors, was close to South Korea on this measure, yet it had only 2.9 nurses, less than a quarter of the German figure.

The contrast in hospital beds was even starker. South Korea provided 12.8, far more than Germany's 7.8 and over five times the UK's 2.4, while Mexico had just one. South Koreans also lived longest, to 84 on average. Despite their very different resources, Germany and the UK shared a life expectancy of 81, well above Mexico's 70.`,
        explanation: 'A Band 7.5 answer: the overview makes an insightful point without over-interpreting the data, and figures are selected to support clear comparisons. Range is good ("lagged behind", "even starker", "over five times"), with only minor room for tighter phrasing.',
      },
    ],
  },
  {
    id: 'w1-table-b07',
    task: 1,
    category: 'table',
    prompt: 'The table below shows the average annual concentration of fine particle pollution (PM2.5), in micrograms per cubic metre, in five cities in 2010, 2015 and 2020. Summarise the information by selecting and reporting the main features, and make comparisons where relevant.',
    dataDescription: 'Annual average PM2.5 (micrograms per cubic metre) in 2010, 2015 and 2020: Beijing 104, 81, 38; Delhi 108, 122, 84; Hanoi 45, 50, 47; London 16, 13, 10; Santiago 30, 27, 23.',
    chartData: {
      kind: 'table',
      columns: ['City', '2010', '2015', '2020'],
      rows: [
        ['Beijing', 104, 81, 38],
        ['Delhi', 108, 122, 84],
        ['Hanoi', 45, 50, 47],
        ['London', 16, 13, 10],
        ['Santiago', 30, 27, 23],
      ],
    },
    minWords: 150,
    timeMinutes: 20,
    sampleAnswers: [
      {
        band: 5,
        text: `The table show air pollution PM2.5 in five cities from 2010 to 2020.

In 2010, Delhi was highest with 108 and Beijing was 104. Hanoi was 45, Santiago 30 and London 16. In 2015, Beijing go down to 81 but Delhi go up to 122. Hanoi also up to 50. London and Santiago down to 13 and 27.

In 2020, Beijing decrease very much to 38. Delhi is 84, Hanoi 47, London 10 and Santiago 23.

It can be seen that London is the most clean city and Delhi is the most dirty city. Most city have less pollution in 2020 than 2010.`,
        explanation: 'Around Band 5: the data is accurate and the final paragraph gives a basic overview. It mostly lists figures by year, and verb errors ("go down", "Hanoi also up") together with "the most clean" and "Most city" keep it low.',
      },
      {
        band: 6,
        text: `The table illustrates the level of PM2.5 pollution in five cities in 2010, 2015 and 2020.

Overall, pollution decreased in most cities over the ten years. Delhi and Beijing had very high levels, while London had the lowest level in all three years.

In 2010, Delhi had 108 micrograms per cubic metre and Beijing had a similar figure of 104. Beijing's level then fell to 81 in 2015 and to 38 in 2020. However, Delhi's level increased to 122 in 2015 before it decreased to 84.

Hanoi was in the middle. Its figure was 45 in 2010, rose to 50 in 2015 and then went down to 47. Santiago's pollution fell steadily from 30 to 27 and then 23. London also had a steady fall, from 16 to 13 and finally 10.`,
        explanation: 'A Band 6 report: it includes an overview, groups the cities sensibly and describes each trend correctly. The answer only just reaches the required length, and the sentence structures are fairly uniform with limited comparison between cities.',
      },
      {
        band: 8,
        text: `The table compares average annual concentrations of fine particulate matter (PM2.5), in micrograms per cubic metre, in five cities at five-year intervals from 2010 to 2020.

Overall, air quality improved in every city except Hanoi, which ended slightly worse than it began. Beijing achieved by far the greatest reduction, while London remained the cleanest city throughout.

In 2010, Delhi and Beijing were in a category of their own, at 108 and 104 respectively, more than double the figure for Hanoi (45). Their paths then diverged. Beijing's level fell to 81 in 2015 and plunged to 38 five years later, dropping below Hanoi. Delhi, by contrast, worsened to a peak of 122 before declining to 84, which left it comfortably the most polluted city in 2020.

Changes elsewhere were far more modest. Hanoi's figure rose to 50 and then eased to 47. Santiago and London recorded steady declines, from 30 to 23 and from 16 to 10 respectively.`,
        explanation: 'A strong Band 8 response: it spots the notable features, including Beijing falling below Hanoi and Hanoi being the only city to end higher. Vocabulary such as "in a category of their own", "diverged" and "plunged" is precise, and the paragraphing is logical.',
      },
    ],
  },
  {
    id: 'w1-table-b08',
    task: 1,
    category: 'table',
    prompt: 'The table below shows the number of visitors (in thousands) to four attractions in a European city in 2010 and 2019, and the price of an adult ticket in 2019. Summarise the information by selecting and reporting the main features, and make comparisons where relevant.',
    dataDescription: 'Visitors in thousands in 2010 and 2019, and adult ticket price in 2019: Old Castle 850 and 1,400, 18 euros; City Aquarium 620 and 580, 24 euros; Art Gallery 900 and 1,100, free; Botanical Garden 300 and 750, 6 euros.',
    chartData: {
      kind: 'table',
      columns: ['Attraction', 'Visitors 2010 (thousands)', 'Visitors 2019 (thousands)', 'Adult ticket 2019 (euros)'],
      rows: [
        ['Old Castle', 850, 1400, 18],
        ['City Aquarium', 620, 580, 24],
        ['Art Gallery', 900, 1100, 0],
        ['Botanical Garden', 300, 750, 6],
      ],
    },
    minWords: 150,
    timeMinutes: 20,
    sampleAnswers: [
      {
        band: 5,
        text: `The table shows visitors of four attractions in a city in Europe in 2010 and 2019 and the ticket price.

Old Castle had 850 thousand visitors in 2010 and it increased to 1400 thousand in 2019. The ticket is 18 euros. City Aquarium had 620 thousand and decrease to 580 thousand, the ticket is 24 euros. Art Gallery had 900 thousand and 1100 thousand, it is free. Botanical Garden was 300 thousand and then 750 thousand, the price is 6 euros.

We can see Old Castle is the most popular in 2019. Aquarium is the most expensive and it is the only one which visitors go down.`,
        explanation: 'Around Band 5: all the information is present and two useful observations appear at the end. It goes through the attractions one at a time with little comparison, has errors such as "and decrease" and run-on sentences, and is short for the task.',
      },
      {
        band: 6.5,
        text: `The table gives information about visitor numbers at four attractions in a European city in 2010 and 2019, as well as the cost of an adult ticket in 2019.

Overall, three of the four attractions became more popular, with the Old Castle receiving the most visitors in 2019. The City Aquarium, which was the most expensive, was the only one to lose visitors.

In 2010, the Art Gallery was the most visited place with 900,000 people, followed by the Old Castle with 850,000. By 2019, the castle's figure had risen to 1.4 million, while the gallery's had increased to 1.1 million.

The Botanical Garden had only 300,000 visitors in 2010, but this number more than doubled to 750,000. It overtook the Aquarium, where numbers fell from 620,000 to 580,000. Regarding prices, the gallery was free, the garden cost 6 euros, the castle 18 euros and the aquarium 24 euros.`,
        explanation: 'A Band 6.5 report: there is a clear overview, correct conversion of the thousands and a helpful note that the garden overtook the aquarium. The prices are listed at the end without being connected to the visitor trends, which limits its analytical quality.',
      },
      {
        band: 7.5,
        text: `The table compares attendance at four attractions in a European city in 2010 and 2019, alongside their adult admission charges in the later year.

Overall, visitor numbers grew at every site apart from the City Aquarium, which also charged the most. The ranking of the top two attractions was reversed, and the Botanical Garden grew fastest in proportional terms.

The Art Gallery led in 2010 with 900,000 visitors, just ahead of the Old Castle on 850,000. Nine years later, however, the castle had surged to 1.4 million, well beyond the gallery's 1.1 million, even though the latter was free to enter and a castle ticket cost 18 euros.

The Botanical Garden, though the least visited in 2010 at 300,000, saw its numbers soar to 750,000, two and a half times the earlier figure; its ticket was a modest 6 euros in 2019. In contrast, the aquarium, priced at 24 euros, slipped from 620,000 to 580,000, leaving it in last place.`,
        explanation: 'A Band 7.5 answer: it integrates price with popularity instead of treating it as a separate list, and highlights the reversal at the top. Language such as "surged", "in proportional terms" and "two and a half times" is accurate and natural.',
      },
    ],
  },
  {
    id: 'w1-table-b09',
    task: 1,
    category: 'table',
    prompt: 'The table below shows the percentage of consumers in one country who bought five types of goods online in 2013, 2018 and 2023. Summarise the information by selecting and reporting the main features, and make comparisons where relevant.',
    dataDescription: 'Percentage of consumers buying online in 2013, 2018 and 2023: clothing 32%, 51%, 68%; books 45%, 52%, 55%; electronics 28%, 40%, 59%; groceries 6%, 15%, 47%; furniture 9%, 18%, 29%.',
    chartData: {
      kind: 'table',
      columns: ['Goods', '2013 (%)', '2018 (%)', '2023 (%)'],
      rows: [
        ['Clothing', 32, 51, 68],
        ['Books', 45, 52, 55],
        ['Electronics', 28, 40, 59],
        ['Groceries', 6, 15, 47],
        ['Furniture', 9, 18, 29],
      ],
    },
    minWords: 150,
    timeMinutes: 20,
    sampleAnswers: [
      {
        band: 4.5,
        text: `The table show percent of people buy things on internet in 2013, 2018 and 2023.

In 2013 books is the most with 45%. Clothes is 32%, electronic is 28%, furniture 9% and grocery 6%.

In 2018 books 52% and clothes 51%. Electronic is 40%, furniture 18% and grocery 15%.

In 2023 clothes is 68%, electronic 59%, books 55%, grocery 47% and furniture 29%.

All things are increase. People like online shopping because it is convenient and fast, they do not need go to the shop.`,
        explanation: 'Around Band 4.5: the numbers are copied correctly but with minimal comparison and only a three-word overview ("All things are increase"). The answer is well under length, ends with an unrequested opinion and has repeated basic errors ("books is", "need go").',
      },
      {
        band: 6,
        text: `The table shows the percentage of consumers who bought five kinds of products online in 2013, 2018 and 2023.

Overall, online shopping became more popular for all the goods. Books were the most popular item at first, but clothing was the most popular in the end.

In 2013, 45% of consumers bought books online, compared with 32% for clothing and 28% for electronics. Only 9% bought furniture and 6% bought groceries.

In 2018, the figure for clothing increased to 51%, which was nearly the same as books at 52%. Electronics also rose to 40%, while furniture and groceries were 18% and 15%.

In 2023, clothing reached 68%, followed by electronics at 59% and books at 55%. Groceries grew very quickly to 47%, and furniture was the lowest at 29%.`,
        explanation: 'A Band 6 report: the overview captures the change of leader and the data is accurate and logically ordered by year. The year-by-year structure limits comparison of how fast each category grew, and vocabulary is repetitive ("popular", "increased").',
      },
      {
        band: 8,
        text: `The table illustrates how the proportion of consumers purchasing five categories of goods online changed in one country over a ten-year period from 2013.

Overall, internet shopping became more widespread for every product type. Clothing displaced books as the most commonly bought item, and groceries experienced the most remarkable growth.

Books were initially the clear favourite, bought online by 45% of consumers, but their figure crept up to only 55% by 2023. Clothing, on the other hand, more than doubled from 32% to 68%, having almost drawn level with books in 2018. Electronics followed a similar, if slightly slower, trajectory, rising from 28% to 59% and also overtaking books.

Groceries and furniture remained the least popular online purchases for most of the period. Nevertheless, the share buying groceries leapt from 6% to 47%, with the bulk of this increase occurring after 2018. Furniture, despite roughly tripling from 9%, finished well behind everything else at 29%.`,
        explanation: 'A strong Band 8 response: it organises the data by trajectory, identifies both overtakings and notes when the grocery surge happened. Phrases like "crept up", "drawn level with" and "the bulk of this increase" show a wide and accurate range.',
      },
    ],
  },
  {
    id: 'w1-table-b10',
    task: 1,
    category: 'table',
    prompt: 'The table below shows the distribution of households by number of occupants in one country in 1971, 1991, 2011 and 2021. Summarise the information by selecting and reporting the main features, and make comparisons where relevant.',
    dataDescription: 'Percentage of households in 1971, 1991, 2011 and 2021: one person 12%, 18%, 27%, 31%; two people 22%, 28%, 33%, 34%; three or four people 38%, 39%, 30%, 27%; five or more people 28%, 15%, 10%, 8%. Each year totals 100%.',
    chartData: {
      kind: 'table',
      columns: ['Household size', '1971 (%)', '1991 (%)', '2011 (%)', '2021 (%)'],
      rows: [
        ['One person', 12, 18, 27, 31],
        ['Two people', 22, 28, 33, 34],
        ['Three or four', 38, 39, 30, 27],
        ['Five or more', 28, 15, 10, 8],
      ],
    },
    minWords: 150,
    timeMinutes: 20,
    sampleAnswers: [
      {
        band: 5,
        text: `The table give information about the number of people living in one house from 1971 to 2021.

One person household was 12% in 1971, then 18%, 27% and 31% in 2021. It is increasing. Two people household also increase from 22% to 28%, 33% and 34%.

Three or four people was 38% in 1971 and 39% in 1991, after that it decrease to 30% and 27%. Five or more people was 28% but it drop to 15%, 10% and 8%.

Overall, the small family become more and the big family become less. In 1971 three or four people is the most but in 2021 two people is the most.`,
        explanation: 'Around Band 5: the trends are all identified and the overview is correct, which is its main strength. Grammar errors are persistent ("The table give", "it drop", "become more"), and the figures are recited in sequence with very simple linking.',
      },
      {
        band: 6.5,
        text: `The table shows the proportion of households of different sizes in one country in four years between 1971 and 2021.

Overall, the percentage of small households increased, while the percentage of large households decreased. In 2021, two-person households were the most common type.

In 1971, households with three or four people made up the largest share, at 38%. This figure stayed almost the same in 1991, at 39%, but then fell to 30% in 2011 and 27% in 2021. Homes with five or more people dropped sharply from 28% to 15% in the first twenty years, and continued to fall to 8%.

On the other hand, one-person households rose from 12% in 1971 to 18% in 1991, 27% in 2011 and 31% in 2021. Two-person households also grew, from 22% to 34%, although the increase was very small in the last ten years.`,
        explanation: 'A Band 6.5 response: it has a clear overview, groups large and small households and describes the trends accurately. Vocabulary for change is rather basic, and there is limited comparison across groups within the same year.',
      },
      {
        band: 7.5,
        text: `The table illustrates how households in one country were divided according to the number of occupants in 1971, 1991, 2011 and 2021.

Overall, there was a marked shift towards smaller households over the fifty years. Whereas larger homes predominated in 1971, by 2021 almost two-thirds of households contained only one or two people.

At the start of the period, households of three or four were the most common (38%), followed by those of five or more (28%). The latter group shrank dramatically, almost halving to 15% by 1991 and eventually accounting for just 8%. The share of three- or four-person households, however, held steady until 1991 before declining to 27%.

The opposite was true of smaller households. The proportion of people living alone climbed from 12% to 31%, by far the largest rise of any category. Two-person households also grew, from 22% to 34%, becoming the most widespread type, although their figure had largely levelled off after 2011.`,
        explanation: 'A Band 7.5 answer: the overview adds value by combining categories ("almost two-thirds"), and the details are well grouped. Trend language ("shrank dramatically", "held steady", "levelled off") is varied and accurate, with only occasional simple phrasing.',
      },
    ],
  },
];

export default items;
