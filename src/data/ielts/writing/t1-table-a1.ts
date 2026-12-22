import type { IeltsWritingQuestion } from '../../ieltsWriting';

const items: IeltsWritingQuestion[] = [
  {
    id: 'w1-table-a01',
    task: 1,
    category: 'table',
    prompt: 'The table below shows the value of four categories of goods exported by one country in 2000, 2010 and 2020. Summarise the information by selecting and reporting the main features, and make comparisons where relevant.',
    dataDescription: 'Export values in billions of US dollars for 2000, 2010 and 2020 respectively. Agricultural products: 12, 18, 24. Textiles and clothing: 20, 25, 22. Electronics: 5, 30, 75. Crude oil: 28, 35, 15. Total exports for these four categories were 65, 108 and 136 billion. Electronics rose fifteen-fold to become the largest category, while crude oil fell from first place to last.',
    chartData: {
      kind: 'table',
      columns: ['Goods (US$ billion)', '2000', '2010', '2020'],
      rows: [
        ['Agricultural products', 12, 18, 24],
        ['Textiles and clothing', 20, 25, 22],
        ['Electronics', 5, 30, 75],
        ['Crude oil', 28, 35, 15],
      ],
    },
    minWords: 150,
    timeMinutes: 20,
    sampleAnswers: [
      {
        band: 4.5,
        text: `The table show the money of export goods in one country in 2000, 2010 and 2020. There are four goods.

In 2000, crude oil is the most, it is 28 billion. Textiles is 20 billion, agricultural is 12 and electronics only 5 billion. 

In 2010, all goods is increase. Crude oil is 35, electronics 30, textiles 25 and agricultural 18.

In 2020, electronics is very very high, 75 billion. Agricultural also go up to 24. But textiles go down to 22 and crude oil go down to 15.

In conclusion, electronics increase the most and oil is decrease in the last year.`,
        explanation: 'Around Band 4.5: the figures are accurate, but they are listed year by year with almost no comparison, and there is no clear overview of the whole period. Basic errors are frequent ("The table show", "all goods is increase", "oil is decrease") and the vocabulary for change is limited to "go up" and "go down". It is also shorter than 150 words.',
      },
      {
        band: 6.5,
        text: `The table illustrates how much money one country earned from exporting four types of goods in 2000, 2010 and 2020.

Overall, the total value of these exports increased over the twenty years. Electronics grew the most, while crude oil was lower at the end of the period than at the beginning.

In 2000, crude oil was the most valuable export at 28 billion dollars, followed by textiles and clothing at 20 billion. Agricultural products were worth 12 billion, and electronics only 5 billion.

By 2010, all four categories had risen. Crude oil was still first with 35 billion, but electronics had increased sharply to 30 billion. Textiles reached 25 billion and agricultural products 18 billion.

In 2020, electronics exports rose to 75 billion dollars, which was much higher than any other category. Agricultural products also continued to rise, reaching 24 billion. In contrast, textiles fell slightly to 22 billion and crude oil dropped to 15 billion, becoming the smallest of the four.`,
        explanation: 'Around Band 6.5: there is a clear overview, all data is covered accurately and the changes are described correctly ("had risen", "dropped to"). However, the body is organised mechanically by year, so the reader has to piece together each category\'s trend, and comparisons are mostly simple ones such as "much higher than any other category".',
      },
      {
        band: 8,
        text: `The table compares the value of a country's exports in four categories at ten-year intervals between 2000 and 2020.

Overall, combined earnings from these goods more than doubled, but the composition changed dramatically: electronics went from a marginal export to by far the most lucrative one, whereas crude oil slipped from first place to last.

Electronics brought in just 5 billion dollars in 2000, the lowest figure in the table. This rose six-fold to 30 billion in 2010 and then climbed to 75 billion, fifteen times the original amount and more than the other three categories combined in 2020.

Crude oil followed a very different path. Having led the field at 28 billion, it peaked at 35 billion in 2010 before plunging to 15 billion a decade later.

The remaining two categories changed more modestly. Agricultural exports grew steadily, doubling from 12 to 24 billion, while textiles and clothing rose from 20 to 25 billion only to fall back to 22 billion. As a result, farm goods had overtaken textiles by the end of the period.`,
        explanation: 'Around Band 8: the overview captures the key story, and grouping by trend rather than by year allows direct comparisons such as "more than the other three categories combined". Language for change is varied and precise ("slipped from first place to last", "only to fall back"), with well-controlled complex structures and accurate figures throughout.',
      },
    ],
  },
  {
    id: 'w1-table-a02',
    task: 1,
    category: 'table',
    prompt: 'The table below shows the number of students enrolled in five subject areas at a university in 2005 and 2022, and the percentage of them who were female in 2022. Summarise the information by selecting and reporting the main features, and make comparisons where relevant.',
    dataDescription: 'Enrolments in 2005 and 2022, followed by the female share in 2022. Business: 2,400, 3,100, 54%. Engineering: 1,800, 2,200, 24%. Computer science: 900, 2,700, 21%. Education: 1,500, 1,000, 78%. Nursing: 700, 1,400, 86%. Computer science tripled, nursing doubled, and education was the only subject to decline.',
    chartData: {
      kind: 'table',
      columns: ['Subject', 'Students 2005', 'Students 2022', 'Female in 2022 (%)'],
      rows: [
        ['Business', 2400, 3100, 54],
        ['Engineering', 1800, 2200, 24],
        ['Computer science', 900, 2700, 21],
        ['Education', 1500, 1000, 78],
        ['Nursing', 700, 1400, 86],
      ],
    },
    minWords: 150,
    timeMinutes: 20,
    sampleAnswers: [
      {
        band: 5,
        text: `The table give information about students in five subjects in a university in 2005 and 2022, and how many percent are female.

Overall, most subjects have more students in 2022. Business is the biggest subject in both years.

In 2005, business had 2400 students, engineering had 1800 and education had 1500. Computer science had 900 and nursing had 700 students.

In 2022, business increase to 3100 and engineering to 2200. Computer science increase very much to 2700. Nursing also increase to 1400. However, education is decrease to 1000.

About female, nursing has the most female with 86 percent and education 78 percent. Business is 54 percent. Engineering and computer science have small female, 24 and 21 percent.`,
        explanation: 'Around Band 5: the main trends are identified and there is a simple overview, but most sentences just transfer numbers from the table with little comparison. Errors such as "education is decrease" and "have small female" recur, and the vocabulary depends heavily on repeating "increase" and "female".',
      },
      {
        band: 6,
        text: `The table shows the number of students studying five subjects at a university in 2005 and 2022, as well as the percentage of female students in 2022.

Overall, the number of students went up in four of the five subjects. Also, women were the majority in nursing and education but the minority in engineering and computer science.

Business was the most popular subject, with 2,400 students in 2005 and 3,100 in 2022. Engineering also increased, from 1,800 to 2,200 students. There was a big increase in computer science, which rose from 900 to 2,700 students. Nursing doubled from 700 to 1,400. On the other hand, education decreased from 1,500 to 1,000 students.

Regarding gender in 2022, nursing had the highest percentage of female students at 86%, followed by education at 78%. In business, the numbers of men and women were quite similar, with 54% female. However, only 24% of engineering students and 21% of computer science students were female.`,
        explanation: 'Around Band 6: the overview is relevant and every figure is reported correctly, with some useful comparison ("the highest percentage", "quite similar"). The language is clear but repetitive ("increased", "students", "female"), and the two halves of the data are never linked, for example that the fastest-growing subject was the least female.',
      },
      {
        band: 8,
        text: `The table details enrolments in five disciplines at one university in 2005 and 2022, together with the proportion of women in each in the later year.

Overall, every subject except education attracted more students, with computer science expanding fastest. There was also a marked gender divide, with women heavily concentrated in nursing and education and scarce in the two technical fields.

Business remained the largest discipline throughout, growing from 2,400 to 3,100 students. Computer science, however, tripled from 900 to 2,700, leapfrogging both engineering and education to take second place. Nursing, the smallest subject in 2005, doubled to 1,400, while engineering saw a more restrained rise of 400 to reach 2,200. Education alone moved in the opposite direction, shrinking by a third to 1,000 and ending as the least popular option.

In 2022, women made up 86% of nursing students and 78% of those in education. Business was close to evenly balanced, at 54% female. By contrast, barely a quarter of engineers were women (24%), and the figure for computer science was lower still, at 21%, despite its rapid growth.`,
        explanation: 'Around Band 8: the response selects key features skilfully and connects the two sets of data ("despite its rapid growth"). Vocabulary is flexible and accurate ("leapfrogging", "a more restrained rise", "close to evenly balanced"), and the paragraphing gives a very clear progression.',
      },
    ],
  },
  {
    id: 'w1-table-a03',
    task: 1,
    category: 'table',
    prompt: 'The table below shows the number of passenger journeys made on four forms of public transport in a city in four different years. Summarise the information by selecting and reporting the main features, and make comparisons where relevant.',
    dataDescription: 'Annual passenger journeys in millions for 1990, 2000, 2010 and 2020. Bus: 210, 180, 160, 130. Metro: 90, 140, 220, 260. Tram: 40, 35, 45, 60. Ferry: 8, 9, 8, 7. The bus was the most used in 1990 and 2000, the metro overtook it by 2010, trams grew after 2000 and ferry use stayed very low.',
    chartData: {
      kind: 'table',
      columns: ['Transport (million journeys)', '1990', '2000', '2010', '2020'],
      rows: [
        ['Bus', 210, 180, 160, 130],
        ['Metro', 90, 140, 220, 260],
        ['Tram', 40, 35, 45, 60],
        ['Ferry', 8, 9, 8, 7],
      ],
    },
    minWords: 150,
    timeMinutes: 20,
    sampleAnswers: [
      {
        band: 5,
        text: `The table is about how many journeys people take by bus, metro, tram and ferry in a city from 1990 to 2020.

We can see bus was popular in the past but now metro is more popular.

For bus, in 1990 it had 210 million, then 180 million in 2000, 160 million in 2010 and 130 million in 2020. It go down all the time.

For metro, it was 90 million in 1990, 140 million in 2000, 220 million in 2010 and 260 million in 2020. It go up very fast.

Tram was 40, 35, 45 and 60 million. Ferry was 8, 9, 8 and 7 million, it is the lowest and not change much.`,
        explanation: 'Around Band 5: the main contrast between bus and metro is noticed and the figures are right, but the body mostly copies the table row by row. Grammar errors ("It go down", "not change much") and very simple linking limit the score, and the response is under length.',
      },
      {
        band: 6.5,
        text: `The table gives information about the number of journeys on four types of public transport in a city in 1990, 2000, 2010 and 2020.

Overall, the metro and trams became more popular over the period, while bus use declined. Ferries were the least used form of transport in all four years.

In 1990, the bus was clearly the most common choice, with 210 million journeys, compared with 90 million on the metro. However, bus journeys fell steadily to 180 million in 2000, 160 million in 2010 and 130 million in 2020. The metro showed the opposite trend. It increased to 140 million in 2000 and overtook the bus by 2010, when it reached 220 million. In 2020, it rose again to 260 million.

Tram journeys dropped slightly from 40 million to 35 million in the first decade, but then went up to 45 million and finally 60 million. Ferry journeys remained small and stable, at between 7 and 9 million.`,
        explanation: 'Around Band 6.5: the overview is clear, the information is logically grouped and the crossover between bus and metro is correctly reported. The sentences are mostly accurate but fairly plain, and comparisons of size (such as metro journeys being double bus journeys by 2020) are not drawn out.',
      },
      {
        band: 7.5,
        text: `The table shows how many passenger journeys were made by bus, metro, tram and ferry in one city in four years between 1990 and 2020.

Overall, the metro replaced the bus as the city's main form of public transport. Trams also gained ground, whereas ferries played only a minor role throughout.

In 1990, buses carried 210 million journeys, more than twice the metro's 90 million. Over the following three decades, however, the two moved in opposite directions. Bus journeys fell consistently, reaching 130 million in 2020, while metro journeys climbed to 140 million in 2000 and 220 million in 2010, by which point the metro had become the leading mode. By 2020, at 260 million, it was used exactly twice as much as the bus.

The other two services were far less popular. After a slight dip from 40 to 35 million in the 1990s, tram use recovered and grew to 60 million, half as much again as in 1990. Ferry journeys, by comparison, barely changed, fluctuating between 7 and 9 million.`,
        explanation: 'Around Band 7.5: there is a strong overview and purposeful comparison ("more than twice", "exactly twice as much"), with accurate complex sentences. A higher band would require a little more flexibility in vocabulary and slightly more sophisticated handling of the smaller categories.',
      },
    ],
  },
  {
    id: 'w1-table-a04',
    task: 1,
    category: 'table',
    prompt: 'The table below shows the percentage of electricity generated from five different sources in four countries in 2021. Summarise the information by selecting and reporting the main features, and make comparisons where relevant.',
    dataDescription: 'Shares of electricity from coal, natural gas, nuclear, hydropower, and wind and solar respectively. Country A: 60, 15, 5, 12, 8. Country B: 5, 20, 68, 4, 3. Country C: 2, 1, 0, 92, 5. Country D: 10, 42, 16, 6, 26. Each row totals 100%. Country A relies mainly on coal, B on nuclear and C on hydropower, while D has the most balanced mix.',
    chartData: {
      kind: 'table',
      columns: ['Country (%)', 'Coal', 'Natural gas', 'Nuclear', 'Hydropower', 'Wind and solar'],
      rows: [
        ['Country A', 60, 15, 5, 12, 8],
        ['Country B', 5, 20, 68, 4, 3],
        ['Country C', 2, 1, 0, 92, 5],
        ['Country D', 10, 42, 16, 6, 26],
      ],
    },
    minWords: 150,
    timeMinutes: 20,
    sampleAnswers: [
      {
        band: 4.5,
        text: `The table show percentage of electricity from coal, gas, nuclear, water and wind and solar in four country in 2021.

Country A use coal the most, 60%. Gas is 15%, nuclear 5%, water 12% and wind 8%.

Country B use nuclear the most, it is 68%. Gas is 20% and others is small.

Country C use water very much, 92%. They not use nuclear.

Country D use gas 42%, wind and solar 26%, nuclear 16%, coal 10% and water 6%.

So every country use different energy for make electricity.`,
        explanation: 'Around Band 4.5: the largest source in each country is identified, but there are no comparisons between countries and the final sentence is too vague to work as an overview. Errors such as "four country", "They not use" and "for make electricity" are frequent, and the answer is well under 150 words.',
      },
      {
        band: 6.5,
        text: `The table compares the sources of electricity in four countries, A, B, C and D, in 2021.

Overall, countries A, B and C each depended mainly on one source, which was coal, nuclear power and hydropower respectively. Country D, however, used a more varied mixture.

In Country A, coal produced 60% of electricity, while natural gas and hydropower provided 15% and 12%. Wind and solar made up 8%, and nuclear only 5%.

Country B generated 68% of its electricity from nuclear power and 20% from gas. The other sources were very small, each at 5% or less.

Country C relied heavily on hydropower, which accounted for 92%. It did not use any nuclear energy, and coal and gas were only 2% and 1%.

In Country D, natural gas was the biggest source at 42%, followed by wind and solar at 26%. This was much higher than in the other three countries. Nuclear, coal and hydropower contributed 16%, 10% and 6%.`,
        explanation: 'Around Band 6.5: the overview identifies the central pattern and the figures are reported accurately. Going through one country per paragraph is clear but limits cross-country comparison, which appears only once ("much higher than in the other three countries").',
      },
      {
        band: 8,
        text: `The table breaks down electricity generation by source in four countries in 2021.

Overall, three of the countries leaned heavily on a single, and in each case different, source, whereas Country D spread its generation far more evenly and made the greatest use of wind and solar power.

The most extreme case was Country C, where hydropower supplied 92% of all electricity, leaving just 8% for every other source combined and nothing at all for nuclear. Country B showed a similar, if less pronounced, dependence on nuclear energy, which provided 68%, with natural gas a distant second at 20%. In Country A the dominant fuel was coal, at 60%; no other nation derived more than 10% of its power from it.

Country D presented a contrasting picture. Although gas was its largest source, at 42%, this fell short of half. Wind and solar contributed a further 26%, more than three times the figure for Country A, which ranked second on this measure with 8%. Nuclear (16%), coal (10%) and hydropower (6%) made up the remainder.`,
        explanation: 'Around Band 8: information is organised around the idea of dependence versus diversity, which produces meaningful comparisons across rows and columns. Phrasing such as "if less pronounced" and "a distant second" shows natural, precise control, and all data is accurate.',
      },
    ],
  },
  {
    id: 'w1-table-a05',
    task: 1,
    category: 'table',
    prompt: 'The table below shows the number of international students from five countries who were studying in a particular English-speaking nation in 2010, 2015 and 2020. Summarise the information by selecting and reporting the main features, and make comparisons where relevant.',
    dataDescription: 'International students in thousands for 2010, 2015 and 2020. China: 95, 150, 190. India: 60, 45, 120. Vietnam: 12, 25, 40. South Korea: 45, 38, 30. Brazil: 10, 22, 18. China was the largest source throughout, India fell and then surged, Vietnam rose more than three-fold, and South Korea declined steadily.',
    chartData: {
      kind: 'table',
      columns: ['Home country (thousands)', '2010', '2015', '2020'],
      rows: [
        ['China', 95, 150, 190],
        ['India', 60, 45, 120],
        ['Vietnam', 12, 25, 40],
        ['South Korea', 45, 38, 30],
        ['Brazil', 10, 22, 18],
      ],
    },
    minWords: 150,
    timeMinutes: 20,
    sampleAnswers: [
      {
        band: 5,
        text: `The table shows international students from China, India, Vietnam, South Korea and Brazil who study in a English-speaking country in 2010, 2015 and 2020.

Overall, China had the most students in all years.

In 2010, China had 95 thousands students. India had 60 thousands and South Korea had 45 thousands. Vietnam and Brazil was small, only 12 and 10 thousands.

In 2015, China rose to 150 thousands. Vietnam and Brazil also rose to 25 and 22 thousands. But India and South Korea fall to 45 and 38 thousands.

In 2020, China is 190 thousands and India is very high, 120 thousands. Vietnam is 40 thousands. South Korea is 30 and Brazil is 18, they are decrease.`,
        explanation: 'Around Band 5: the data is accurate and China\'s lead is noted, but the overview is only one short point and the rest is a year-by-year list. Errors such as "95 thousands students", "a English-speaking" and "they are decrease" are noticeable, and tense use is inconsistent.',
      },
      {
        band: 6.5,
        text: `The table illustrates the number of students from five countries studying in an English-speaking nation in 2010, 2015 and 2020.

Overall, China sent the most students in each year. The numbers from China and Vietnam increased continuously, while the number from South Korea decreased.

Chinese students numbered 95,000 in 2010, and this figure grew to 150,000 in 2015 and 190,000 in 2020. India was in second place in all three years. Its figure went down from 60,000 to 45,000, but then increased dramatically to 120,000.

Vietnam had only 12,000 students in 2010, but the number roughly doubled to 25,000 five years later and reached 40,000 by 2020. In contrast, South Korea's total fell from 45,000 to 38,000 and then to 30,000. As for Brazil, the number rose from 10,000 to 22,000 before dropping to 18,000, which made it the smallest group at the end of the period.`,
        explanation: 'Around Band 6.5: there is a clear overview and a sensible grouping by country, with accurate figures and some good phrases ("increased dramatically", "roughly doubled"). Comparisons between countries are limited to rank, and the sentence patterns stay fairly similar throughout.',
      },
      {
        band: 8,
        text: `The table compares how many students from five countries were enrolled in one English-speaking nation at five-year intervals from 2010 to 2020.

Overall, China was comfortably the largest source of students throughout. Most groups were bigger at the end of the decade than at the start, with South Korea the sole exception.

China's figure doubled from 95,000 to 190,000, a steady climb that kept it well ahead of the others. India, in second place in every year, followed a less predictable course: after shrinking by a quarter to 45,000 in 2015, its contingent almost tripled to 120,000.

Among the smaller groups, Vietnam recorded the most impressive growth, rising from 12,000 to 40,000, more than a three-fold increase, and overtaking South Korea in the process. South Korea, which had sent 45,000 students in 2010, saw numbers slide to 30,000. Brazil's figure more than doubled to 22,000 in 2015 but then eased back to 18,000, leaving it at the bottom of the table.`,
        explanation: 'Around Band 8: the writer selects the most telling contrasts, including relative growth and the change in ranking between Vietnam and South Korea. Vocabulary is varied ("contingent", "slide", "eased back") and complex structures are used accurately without becoming heavy.',
      },
    ],
  },
  {
    id: 'w1-table-a06',
    task: 1,
    category: 'table',
    prompt: 'The table below shows the amount of goods moved by four modes of freight transport in one country in 1980, 2000 and 2020. Summarise the information by selecting and reporting the main features, and make comparisons where relevant.',
    dataDescription: 'Freight in billion tonne-kilometres for 1980, 2000 and 2020. Road: 90, 160, 210. Rail: 120, 80, 100. Water: 60, 65, 55. Pipeline: 10, 15, 15. Totals were 280, 320 and 380. Road replaced rail as the main mode, rail fell and then partly recovered, water declined slightly after 2000 and pipeline stayed smallest.',
    chartData: {
      kind: 'table',
      columns: ['Mode (billion tonne-km)', '1980', '2000', '2020'],
      rows: [
        ['Road', 90, 160, 210],
        ['Rail', 120, 80, 100],
        ['Water', 60, 65, 55],
        ['Pipeline', 10, 15, 15],
      ],
    },
    minWords: 150,
    timeMinutes: 20,
    sampleAnswers: [
      {
        band: 4.5,
        text: `The table show goods transport by road, rail, water and pipeline in 1980, 2000 and 2020.

In 1980 rail is the biggest with 120. Road is 90, water is 60 and pipeline is 10.

In 2000 road is up to 160 and it is the biggest. Rail is down to 80. Water is 65 and pipeline 15.

In 2020 road is 210, rail is 100, water is 55 and pipeline is 15 same as before.

In conclusion, road is grow very much and pipeline is always the small one. People like to use truck because it is fast and convenient for send things.`,
        explanation: 'Around Band 4.5: the figures are copied correctly but with no unit, hardly any comparison and no real overview. The last sentence gives an opinion that is not in the data, errors like "road is grow" are basic, and the response is short of 150 words.',
      },
      {
        band: 6,
        text: `The table shows the amount of goods carried by four kinds of transport in a country in 1980, 2000 and 2020. The unit is billion tonne-kilometres.

Overall, road transport increased a lot and became the most important way to move goods. Pipelines carried the smallest amount in all three years.

In 1980, rail was the main mode with 120 billion tonne-kilometres, and road was second with 90 billion. Water transport carried 60 billion and pipelines only 10 billion.

In 2000, the figure for road rose to 160 billion, but the figure for rail fell to 80 billion. Water transport increased a little to 65 billion, and pipelines went up to 15 billion.

In 2020, road transport continued to increase and reached 210 billion. Rail also increased again to 100 billion. However, water transport decreased to 55 billion, while pipelines stayed the same at 15 billion.`,
        explanation: 'Around Band 6: the report is well ordered with a relevant overview and accurate data. It relies on repeated structures ("the figure for...", "increased") and lists each year in turn, so the comparisons are limited.',
      },
      {
        band: 8,
        text: `The table charts the volume of freight carried by road, rail, water and pipeline in one country in 1980, 2000 and 2020, measured in billion tonne-kilometres.

Overall, the total rose from 280 to 380 billion tonne-kilometres, driven chiefly by road haulage, which displaced rail as the principal means of moving goods. The other modes changed comparatively little.

Road transport accounted for 90 billion tonne-kilometres in 1980, well behind rail at 120 billion. Twenty years later the positions had reversed emphatically: road had surged to 160 billion, exactly double the figure for rail, which had dropped to 80 billion. Although rail recovered to 100 billion by 2020, it still remained below its original level and less than half of the 210 billion carried by road.

Water transport was consistently in third place, edging up from 60 to 65 billion before falling to 55 billion. Pipelines made the smallest contribution throughout, rising modestly from 10 to 15 billion in the first two decades and then holding steady.`,
        explanation: 'Around Band 8: it adds up totals to support a clear overview and highlights the reversal between road and rail with precise comparisons. Expressions such as "displaced", "reversed emphatically" and "edging up" are used naturally, and the grammar is essentially error-free.',
      },
    ],
  },
];

export default items;
