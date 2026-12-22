import type { IeltsWritingQuestion } from '../../ieltsWriting';

const items: IeltsWritingQuestion[] = [
  {
    id: 'w1-bar-a01',
    task: 1,
    category: 'bar-chart',
    prompt: 'The bar chart below shows the value of one country’s exports in five product categories in 2010 and 2022. Summarise the information by selecting and reporting the main features, and make comparisons where relevant.',
    dataDescription: 'Export values are given in billions of US dollars. Electronics rose from 30 in 2010 to 110 in 2022, machinery from 25 to 45, textiles and clothing from 40 to 55, agricultural products from 20 to 35, while crude oil fell from 50 to 20.',
    chartData: {
      kind: 'bar',
      categories: ['Electronics', 'Machinery', 'Textiles', 'Agriculture', 'Crude oil'],
      unit: 'bn USD',
      series: [
        { name: '2010', values: [30, 25, 40, 20, 50] },
        { name: '2022', values: [110, 45, 55, 35, 20] },
      ],
    },
    minWords: 150,
    timeMinutes: 20,
    sampleAnswers: [
      {
        band: 5,
        text: `The bar chart show the value of exports of one country in 2010 and 2022. There are five products, and the money is in billion dollars.

In 2010, crude oil was the most export, it was 50 billion. Textiles was second with 40 billion. Electronics was 30 billion, machinery 25 billion and agriculture 20 billion, which is the lowest.

In 2022, electronics increased very much to 110 billion. It is the biggest product now. Textiles also increased to 55 billion and machinery increased to 45 billion. Agriculture go up to 35 billion. But crude oil decreased to 20 billion, so it become the lowest one.

In conclusion, most of the products were increase in this period, only crude oil was decrease. Electronics is the most important export in 2022.`,
        explanation: `Around Band 5: all the figures are reported correctly and there is a simple concluding overview, so the task is basically covered. However, the report mostly lists numbers with little comparison, and errors such as "the chart show", "the most export" and "were increase" are frequent.`,
      },
      {
        band: 6.5,
        text: `The bar chart compares how much money one country earned from exporting five types of products in 2010 and 2022.

Overall, the value of exports rose in four of the five categories, with electronics showing by far the largest growth. Crude oil was the only category that declined.

In 2010, crude oil was the most valuable export at 50 billion US dollars, followed by textiles at 40 billion. Electronics stood at 30 billion, while machinery and agricultural products were lower, at 25 billion and 20 billion respectively.

By 2022, the situation had changed significantly. Electronics had increased to 110 billion dollars, which was double the figure for textiles, the second-largest category at 55 billion. Machinery also grew, reaching 45 billion, and agricultural exports went up to 35 billion. In contrast, crude oil dropped sharply from 50 billion to 20 billion, making it the smallest export.`,
        explanation: `A solid Band 6.5: there is a clear overview, the two years are organised into separate paragraphs, and some real comparison appears ("double the figure for textiles"). Language is accurate but fairly predictable, with repeated "increased", "went up" and year-by-year listing that limit it from going higher.`,
      },
      {
        band: 8,
        text: `The chart illustrates how the earnings from five categories of export changed in one country between 2010 and 2022.

Overall, the export economy expanded in every area except crude oil. The most striking development was the rise of electronics, which moved from a mid-ranking position to complete dominance.

In 2010, crude oil led the field at 50 billion US dollars, ahead of textiles at 40 billion. Electronics came third, at 30 billion, with machinery and agriculture trailing on 25 billion and 20 billion respectively.

Twelve years later, electronics exports had surged to 110 billion dollars, nearly four times their earlier value and twice that of textiles, which had grown more modestly to 55 billion. Machinery and agricultural goods also made solid gains, climbing by 20 billion and 15 billion respectively.

Crude oil, however, followed the opposite path. Its value slumped by 30 billion to just 20 billion, leaving what had been the country’s biggest source of export income at the bottom of the table.`,
        explanation: `Band 8: the overview identifies both the general expansion and the change in ranking, and figures are selected and processed ("nearly four times", "climbing by 20 billion") instead of simply copied. Vocabulary for change is varied and precise, and complex sentences are handled with very few lapses.`,
      },
    ],
  },
  {
    id: 'w1-bar-a02',
    task: 1,
    category: 'bar-chart',
    prompt: 'The bar chart below shows the percentage of male and female students enrolled in five subject areas at a university in one year. Summarise the information by selecting and reporting the main features, and make comparisons where relevant.',
    dataDescription: 'The figures show the gender split within each subject. Engineering: 78% male and 22% female. Computer science: 70% male, 30% female. Business: 48% male, 52% female. Law: 40% male, 60% female. Education: 18% male, 82% female.',
    chartData: {
      kind: 'bar',
      categories: ['Engineering', 'Computer science', 'Business', 'Law', 'Education'],
      unit: '%',
      series: [
        { name: 'Male', values: [78, 70, 48, 40, 18] },
        { name: 'Female', values: [22, 30, 52, 60, 82] },
      ],
    },
    minWords: 150,
    timeMinutes: 20,
    sampleAnswers: [
      {
        band: 4.5,
        text: `The chart is about male and female students in university. It has five subject.

Engineering have 78% male and 22% female. Computer science have 70% male and 30% female. In business, male is 48% and female is 52%. In law, male is 40% and female 60%. In education, male is 18% and female is 82%.

We can see man like engineering and computer more than woman. Because these subject are difficult and need technology. Woman like education because they like children and want to be teacher.

So the men and women choose very different subject in this university.`,
        explanation: `Around Band 4.5: the data is copied subject by subject with almost no grouping or comparison, and the response is well under 150 words. It also adds personal opinions about why students choose subjects, which Task 1 does not ask for, alongside basic agreement and plural errors.`,
      },
      {
        band: 6,
        text: `The bar chart shows the percentage of male and female students in five subjects at one university in a particular year.

Overall, male students were the majority in engineering and computer science, while female students were more than male students in the other three subjects, especially in education.

Engineering had the highest percentage of men, with 78%, compared with only 22% of women. Computer science was similar, as 70% of its students were male and 30% were female.

On the other hand, education was the most popular with women in percentage, because 82% of students were female and just 18% were male. Law also had more women than men, at 60% and 40%.

Business was the most balanced subject. The percentage of female students was 52% and the percentage of male students was 48%, so there was only a small difference between them.`,
        explanation: `A Band 6 response: it has an overview and groups the subjects sensibly by which gender dominates, with all key figures accurate. Phrasing is somewhat clumsy ("were more than male students", "the most popular with women in percentage") and sentence patterns are repeated.`,
      },
      {
        band: 7.5,
        text: `The chart compares the gender balance of students across five subject areas at a university in a single year.

Overall, there was a clear divide between technical subjects, which were largely male, and the remaining fields, where women formed the majority. Business was the only discipline in which the two sexes were represented almost equally.

Men made up 78% of engineering students, outnumbering women by more than three to one. The pattern in computer science was only slightly less pronounced, with males accounting for 70% of enrolments.

The opposite was true of education, where 82% of students were female. This made it the most unbalanced subject of all, with a gap of 64 percentage points. Law also attracted more women than men, although the difference was far narrower, at 60% compared with 40%.

Finally, business came closest to parity, as women held only a slight edge, at 52% against 48% for men.`,
        explanation: `Band 7.5: the information is logically grouped, the overview captures the technical versus non-technical divide, and comparisons such as "more than three to one" and "a gap of 64 percentage points" add value. The range is good and errors are minimal, though the structure is straightforward rather than especially sophisticated.`,
      },
    ],
  },
  {
    id: 'w1-bar-a03',
    task: 1,
    category: 'bar-chart',
    prompt: 'The bar chart below shows the main ways in which people travelled to work in one city in 2000 and 2020. Summarise the information by selecting and reporting the main features, and make comparisons where relevant.',
    dataDescription: 'The figures are percentages of commuters. Car use fell from 45% in 2000 to 30% in 2020. Bus travel fell from 25% to 18%. Metro use rose from 10% to 28%. Cycling increased from 5% to 14%, and walking slipped from 15% to 10%.',
    chartData: {
      kind: 'bar',
      categories: ['Car', 'Bus', 'Metro', 'Bicycle', 'Walking'],
      unit: '%',
      series: [
        { name: '2000', values: [45, 25, 10, 5, 15] },
        { name: '2020', values: [30, 18, 28, 14, 10] },
      ],
    },
    minWords: 150,
    timeMinutes: 20,
    sampleAnswers: [
      {
        band: 5,
        text: `The bar chart shows how people go to work in a city in 2000 and 2020. There are car, bus, metro, bicycle and walking.

In 2000, many people used car, it was 45%. Bus was 25% and walking was 15%. Metro was only 10% and bicycle was 5%, it is the smallest.

In 2020, car was still the biggest but it decreased to 30%. Metro increased a lot from 10% to 28%. Bicycle also increased to 14%. Bus decreased to 18% and walking decreased to 10%.

Overall, people used less car and bus in 2020, and they used more metro and bicycle. I think this is good for the city because there is less pollution.`,
        explanation: `Around Band 5: the main changes are reported and there is an overview at the end, but the report is slightly short and compares little. The closing opinion about pollution is irrelevant, and errors such as "used car" and "less car" recur.`,
      },
      {
        band: 6.5,
        text: `The bar chart gives information about the methods of transport that people in one city used to get to work in 2000 and 2020.

Overall, the car remained the most common choice in both years, although it became less popular. The metro and bicycle were used more in 2020, whereas the other methods declined.

In 2000, nearly half of commuters, 45%, travelled by car. The bus was the second most popular option at 25%, followed by walking at 15%. Only 10% of people took the metro and just 5% cycled.

In 2020, the proportion of car users had fallen to 30%. In contrast, the metro had grown dramatically to 28%, almost the same level as the car. Cycling also increased, to 14%. Meanwhile, bus use decreased to 18% and the figure for walking dropped to 10%.`,
        explanation: `A Band 6.5 answer: the overview is clear, both years are covered fully and there is a useful comparison between metro and car. Vocabulary is adequate but limited, and the body still reads as two lists of figures.`,
      },
      {
        band: 8,
        text: `The chart compares the principal means by which residents of a city commuted in 2000 and 2020.

Overall, there was a marked shift away from road-based motor transport towards rail and cycling. Although the car kept its position as the most widely used option, its lead had all but disappeared by the end of the period.

At the start, cars dominated, carrying 45% of commuters, far more than the 25% who relied on buses. Walking accounted for 15%, while the metro and bicycles played minor roles, at 10% and 5% respectively.

Twenty years later, the picture was considerably more balanced. The share of metro passengers had almost tripled to 28%, just two points behind car users, whose proportion had shrunk to 30%. Cycling saw an equally impressive rise in relative terms, climbing to 14%.

By contrast, both buses and walking lost ground, falling to 18% and 10% respectively, which pushed walking from third place to last.`,
        explanation: `Band 8: a perceptive overview frames the data as a shift in transport type and notes the closing gap. Key features are prioritised and ranked, with flexible language ("all but disappeared", "almost tripled", "lost ground") used accurately.`,
      },
    ],
  },
  {
    id: 'w1-bar-a04',
    task: 1,
    category: 'bar-chart',
    prompt: 'The bar chart below shows electricity consumption by four sectors of a country’s economy in 2000, 2010 and 2020. Summarise the information by selecting and reporting the main features, and make comparisons where relevant.',
    dataDescription: 'Consumption is measured in terawatt-hours (TWh). Industry used 120 in 2000, 180 in 2010 and 210 in 2020. Commercial services used 60, 90 and 130. Agriculture used 20, 25 and 30. Transport used 10, 20 and 50.',
    chartData: {
      kind: 'bar',
      categories: ['Industry', 'Services', 'Agriculture', 'Transport'],
      unit: 'TWh',
      series: [
        { name: '2000', values: [120, 60, 20, 10] },
        { name: '2010', values: [180, 90, 25, 20] },
        { name: '2020', values: [210, 130, 30, 50] },
      ],
    },
    minWords: 150,
    timeMinutes: 20,
    sampleAnswers: [
      {
        band: 4.5,
        text: `This chart is show electricity use of four sector in 2000, 2010 and 2020. The unit is TWh.

Industry use the most electricity. In 2000 it is 120, in 2010 it is 180 and in 2020 it is 210. Services is second, it is 60 and 90 and 130.

Agriculture is small, 20, 25 and 30. Transport is 10 in 2000, 20 in 2010 and 50 in 2020.

All of sector increase the electricity. Industry is always the biggest one in three year. Transport is smallest at first but in 2020 it is more than agriculture.`,
        explanation: `Around Band 4.5: the figures are accurate and one useful observation about transport overtaking agriculture is made. The answer is short, mostly a list of numbers, with persistent tense and form errors ("is show", "in three year") as the past is described in the present.`,
      },
      {
        band: 6,
        text: `The bar chart shows the amount of electricity which was used by four sectors in one country in the years 2000, 2010 and 2020.

Overall, the electricity consumption increased in all four sectors during this period. Industry was the largest consumer in every year.

In 2000, industry consumed 120 TWh of electricity, which was two times more than services at 60 TWh. Agriculture and transport used much less, only 20 TWh and 10 TWh.

In 2010, the figure for industry rose to 180 TWh and services also went up to 90 TWh. There was a small increase in agriculture to 25 TWh, and transport doubled to 20 TWh.

In 2020, industry reached 210 TWh and services reached 130 TWh. Transport increased a lot to 50 TWh and it was higher than agriculture, which was 30 TWh.`,
        explanation: `A Band 6 report: it has a clear overview, accurate data and a couple of comparisons. The year-by-year organisation makes trends harder to see, and language such as "two times more than" and repeated "reached" and "went up" is limited.`,
      },
      {
        band: 7.5,
        text: `The chart illustrates how much electricity four sectors of a national economy consumed at ten-year intervals between 2000 and 2020.

Overall, demand grew steadily in every sector. Industry remained the heaviest user throughout, while transport recorded the fastest rate of increase.

Industrial consumption stood at 120 TWh in 2000, double that of commercial services. It then jumped to 180 TWh in 2010 before rising more gently to 210 TWh. Services followed a different pattern, with growth accelerating in the second decade: having reached 90 TWh in 2010, usage climbed to 130 TWh ten years later.

The other two sectors consumed far less. Agriculture edged up from 20 to 30 TWh in small, regular steps. Transport, on the other hand, started as the smallest consumer at just 10 TWh, doubled by 2010 and then surged to 50 TWh, comfortably overtaking agriculture. This represents a fivefold increase over the whole period.`,
        explanation: `Band 7.5: the answer is organised by sector so that trends are visible, and it notes changes of pace such as slowing industrial growth and accelerating service demand. Comparisons are well chosen and grammar is varied and accurate, with only modest stylistic ambition.`,
      },
    ],
  },
  {
    id: 'w1-bar-a05',
    task: 1,
    category: 'bar-chart',
    prompt: 'The bar chart below shows the average annual government spending per student at three levels of education in four countries in one year. Summarise the information by selecting and reporting the main features, and make comparisons where relevant.',
    dataDescription: 'Spending is in thousands of US dollars per student. Norway: primary 13, secondary 15, university 22. Japan: primary 9, secondary 11, university 19. Chile: primary 5, secondary 5, university 8. Vietnam: primary 2, secondary 3, university 4.',
    chartData: {
      kind: 'bar',
      categories: ['Norway', 'Japan', 'Chile', 'Vietnam'],
      unit: 'thousand USD',
      series: [
        { name: 'Primary', values: [13, 9, 5, 2] },
        { name: 'Secondary', values: [15, 11, 5, 3] },
        { name: 'University', values: [22, 19, 8, 4] },
      ],
    },
    minWords: 150,
    timeMinutes: 20,
    sampleAnswers: [
      {
        band: 5,
        text: `The bar chart shows the money that government spend for each student in primary, secondary and university in four countries. The number is thousand dollars.

Norway spent the most money. It spent 13 thousand for primary, 15 thousand for secondary and 22 thousand for university. Japan is second, with 9, 11 and 19 thousand.

Chile spent less than Japan. Primary and secondary are same, 5 thousand, and university is 8 thousand. Vietnam spent the least, only 2 thousand for primary, 3 thousand for secondary and 4 thousand for university.

In general, university is the most expensive level in all countries, and rich countries spend more money than other countries.`,
        explanation: `Around Band 5: the countries are ordered logically and the general statement about universities is relevant. Comparison within the body is thin, the answer is a little short, and mistakes such as "government spend for" and "are same" show limited control.`,
      },
      {
        band: 6.5,
        text: `The bar chart compares how much the governments of Norway, Japan, Chile and Vietnam spent on each student at primary, secondary and university level in one year.

Overall, Norway had the highest spending at all three levels, while Vietnam had the lowest. In every country, a university student received more money than a younger student.

In Norway, spending was 13,000 dollars for each primary pupil, rising to 15,000 at secondary level and 22,000 at university. Japan spent a bit less, with figures of 9,000, 11,000 and 19,000 dollars respectively.

The other two countries spent much less. Chile allocated 5,000 dollars per student in both primary and secondary schools and 8,000 dollars at university. In Vietnam, the amounts were only 2,000, 3,000 and 4,000 dollars, so even a Vietnamese university student received less than a primary pupil in Chile.`,
        explanation: `A Band 6.5 answer: it groups the two high spenders against the two low spenders and ends with a genuinely useful cross-country comparison. The overview and accuracy are good, but phrases like "a bit less" and "much less" are informal or repetitive.`,
      },
      {
        band: 8,
        text: `The chart compares annual public expenditure per student in Norway, Japan, Chile and Vietnam across primary, secondary and tertiary education.

Overall, the four countries differed enormously in how much they invested, with Norway the most generous at every level. All of them, however, directed the largest sum to university students.

Norway spent 13,000 dollars on each primary pupil, 15,000 on each secondary student and 22,000 at university. Japan came a clear second, trailing by 4,000 dollars at both school levels but by only 3,000 in higher education. Its university figure, 19,000, was more than double what it devoted to a primary pupil.

Expenditure in the other two nations was far more modest. Chile allotted identical amounts of 5,000 dollars to primary and secondary students, increasing this to 8,000 for undergraduates. Vietnam’s outlay ranged from just 2,000 to 4,000 dollars, meaning that its spending on a university student was less than half of Japan’s on a primary-age child and under a fifth of Norway’s on an undergraduate.`,
        explanation: `Band 8: the overview separates the two key patterns, and the figures are analysed through gaps and proportions rather than listed. Formal vocabulary ("public expenditure", "allotted", "outlay") is varied and used precisely, though the final sentence is a little dense.`,
      },
    ],
  },
  {
    id: 'w1-bar-a06',
    task: 1,
    category: 'bar-chart',
    prompt: 'The bar chart below shows the amount of goods transported by four different methods in one country in 1995, 2007 and 2019. Summarise the information by selecting and reporting the main features, and make comparisons where relevant.',
    dataDescription: 'The figures are in millions of tonnes. Road freight rose from 80 in 1995 to 110 in 2007 and 150 in 2019. Rail fell from 60 to 45 and then recovered to 55. Water transport stayed at 40 in 1995 and 2007 and rose to 45 in 2019. Pipelines grew from 10 to 20 to 30.',
    chartData: {
      kind: 'bar',
      categories: ['Road', 'Rail', 'Water', 'Pipeline'],
      unit: 'm tonnes',
      series: [
        { name: '1995', values: [80, 60, 40, 10] },
        { name: '2007', values: [110, 45, 40, 20] },
        { name: '2019', values: [150, 55, 45, 30] },
      ],
    },
    minWords: 150,
    timeMinutes: 20,
    sampleAnswers: [
      {
        band: 5,
        text: `The bar chart show how many goods were transported by road, rail, water and pipeline in 1995, 2007 and 2019. It is in million tonnes.

Road was the most used in all years. It was 80 in 1995, then increased to 110 in 2007 and 150 in 2019.

Rail was second. It was 60 in 1995, but it decreased to 45 in 2007. After that it increased to 55 in 2019.

Water was 40 in 1995 and 2007, and 45 in 2019. It did not change much. Pipeline was the least, it was 10, 20 and 30.

Overall, road increased the most and other transports changed only a little.`,
        explanation: `Around Band 5: each transport method is covered accurately and there is a brief overview. The writing is short and mechanical, compares the methods very little, and has errors such as "the bar chart show" and "other transports".`,
      },
      {
        band: 6,
        text: `The bar chart illustrates the quantity of goods that were carried by four types of transport in a country in three different years.

Overall, road was the main way to transport goods in all three years and it grew the most. Rail was the only method which had a decrease.

Road freight was 80 million tonnes in 1995. It went up to 110 million tonnes in 2007, and then continued to increase to 150 million tonnes in 2019.

The amount of goods carried by rail was 60 million tonnes in 1995, but it dropped to 45 million tonnes in 2007. However, it rose again to 55 million tonnes in 2019.

Water transport was quite stable, with 40 million tonnes in both 1995 and 2007, and a slight rise to 45 million tonnes in 2019. Pipelines carried the smallest amount, but the figure increased steadily from 10 to 20 and finally 30 million tonnes.`,
        explanation: `A Band 6 report: the overview is present and each method is traced clearly over time with accurate figures. However, it treats the four methods one after another with few direct comparisons, and structures such as "had a decrease" are slightly awkward.`,
      },
      {
        band: 7.5,
        text: `The chart shows the tonnage of freight moved by road, rail, water and pipeline in a particular country in 1995, 2007 and 2019.

Overall, road haulage was by far the most important method and widened its lead over time. All four carried more in 2019 than in 2007, although rail had yet to recover its earlier level.

In 1995, 80 million tonnes travelled by road, only 20 million more than by rail. By 2019, however, road freight had risen to 150 million tonnes, almost three times the rail figure of 55 million. Rail had in fact slumped to 45 million tonnes in 2007 before partially bouncing back.

The remaining two methods played smaller roles. Water transport was remarkably stable, holding at 40 million tonnes before inching up to 45 million. Pipelines carried the least in every year, yet their volume grew consistently, tripling from 10 million to 30 million tonnes and narrowing the gap with water.`,
        explanation: `Band 7.5: the response selects the key story of road pulling away from rail and supports it with a well-judged comparison of the gap in 1995 and 2019. Vocabulary of change is natural and grammar is accurate, with a clear overview that covers more than one feature.`,
      },
    ],
  },
];

export default items;
