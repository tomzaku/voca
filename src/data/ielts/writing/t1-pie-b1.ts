import type { IeltsWritingQuestion } from '../../ieltsWriting';

const items: IeltsWritingQuestion[] = [
  {
    id: 'w1-pie-b01',
    task: 1,
    category: 'pie-chart',
    prompt: 'The two pie charts below show the main causes of death in one country in 1960 and in 2020. Summarise the information by selecting and reporting the main features, and make comparisons where relevant.',
    dataDescription: 'Two pie charts compare the causes of death in a country. In 1960: infectious diseases 38%, heart disease 22%, cancer 12%, accidents 10%, other causes 18%. In 2020: infectious diseases 7%, heart disease 34%, cancer 29%, accidents 6%, other causes 24%.',
    chartData: {
      kind: 'pie',
      charts: [
        {
          title: '1960',
          slices: [
            { name: 'Infectious diseases', value: 38 },
            { name: 'Heart disease', value: 22 },
            { name: 'Cancer', value: 12 },
            { name: 'Accidents', value: 10 },
            { name: 'Other', value: 18 },
          ],
        },
        {
          title: '2020',
          slices: [
            { name: 'Infectious diseases', value: 7 },
            { name: 'Heart disease', value: 34 },
            { name: 'Cancer', value: 29 },
            { name: 'Accidents', value: 6 },
            { name: 'Other', value: 24 },
          ],
        },
      ],
    },
    sampleAnswers: [
      {
        band: 5,
        text: `The two pie chart show the causes of death in a country in 1960 and 2020.

In 1960, infectious diseases is the biggest cause with 38%. Heart disease is 22% and cancer is 12%. Accidents is 10% and other causes is 18%.

In 2020, the infectious diseases was decrease very much, it only 7%. But heart disease increased to 34% and it become the biggest cause. Cancer also increased from 12% to 29%, this is a big increase. Accidents decreased from 10% to 6%. Other causes increased from 18% to 24%.

I think the reason is that people now have better medicine and vaccine, so they do not die by infection. But they eat many fast food and do not exercise, so heart disease is more.

In conclusion, the causes of death changed a lot between 1960 and 2020. Some causes go up and some causes go down.`,
        explanation: 'The figures are all reported, but frequent errors with agreement and tense ("diseases is", "was decrease", "it only 7%") hold the language at around Band 5. The paragraph guessing at medicine and fast food is not in the charts, which hurts Task Achievement, and the final overview says almost nothing.',
      },
      {
        band: 6.5,
        text: `The two pie charts compare the main causes of death in a particular country in 1960 and 2020.

Overall, infectious diseases became much less common as a cause of death, while heart disease and cancer became more important over the sixty years.

In 1960, infectious diseases were the leading cause, accounting for 38% of all deaths. Heart disease was in second place with 22%, followed by cancer at 12% and accidents at 10%. The remaining 18% of deaths were due to other causes.

By 2020, the situation was very different. The figure for infectious diseases had fallen sharply to only 7%. In contrast, heart disease rose to 34% and became the biggest cause of death. There was an even larger increase in cancer, which went up from 12% to 29%. Accidents declined slightly to 6%, whereas other causes grew from 18% to 24%.`,
        explanation: 'There is a clear overview, accurate data and sensible comparative language, which places this comfortably at Band 6 to 7. The body mostly lists one slice after another with fairly repetitive verbs, so it does not yet show the range or selectivity of a higher band.',
      },
      {
        band: 8,
        text: `The pie charts illustrate how the principal causes of death in one country differed between 1960 and 2020.

Overall, there was a marked shift away from infectious illness towards heart disease and cancer. By the end of the period, these two conditions together accounted for well over half of all deaths, compared with roughly a third at the start.

In 1960, infections were by far the greatest threat, responsible for 38% of fatalities. Heart disease came a distant second at 22%, while cancer and accidents made up just 12% and 10% respectively, with other causes accounting for the remaining 18%.

Sixty years later, the proportion of deaths from infectious diseases had plummeted to 7%, a fall of more than four-fifths. Heart disease had climbed to 34%, displacing infections as the leading cause, but the most dramatic rise was in cancer, whose share more than doubled to 29%. Accidents, by contrast, became slightly less significant, dropping to 6%, while the miscellaneous category expanded to 24%.`,
        explanation: 'The overview captures the key shift and supports it with a combined figure, and the details are grouped and compared rather than simply listed. Vocabulary such as "fatalities", "plummeted" and "displacing infections" is varied and precise, with well-controlled complex sentences.',
      },
    ],
    minWords: 150,
    timeMinutes: 20,
  },
  {
    id: 'w1-pie-b02',
    task: 1,
    category: 'pie-chart',
    prompt: 'The two pie charts below show how a city dealt with its rubbish in 2000 and in 2020. Summarise the information by selecting and reporting the main features, and make comparisons where relevant.',
    dataDescription: 'Two pie charts compare methods of waste disposal in a city. In 2000: landfill 64%, incineration 18%, recycling 12%, composting 6%. In 2020: landfill 21%, incineration 25%, recycling 39%, composting 15%.',
    chartData: {
      kind: 'pie',
      charts: [
        {
          title: '2000',
          slices: [
            { name: 'Landfill', value: 64 },
            { name: 'Incineration', value: 18 },
            { name: 'Recycling', value: 12 },
            { name: 'Composting', value: 6 },
          ],
        },
        {
          title: '2020',
          slices: [
            { name: 'Landfill', value: 21 },
            { name: 'Incineration', value: 25 },
            { name: 'Recycling', value: 39 },
            { name: 'Composting', value: 15 },
          ],
        },
      ],
    },
    sampleAnswers: [
      {
        band: 4.5,
        text: `The charts is about rubbish of city in 2000 and 2020. There are four way: landfill, incineration, recycling and composting.

First, in 2000 landfill have 64%. This is very high. Incineration 18%, recycling 12% and composting 6%.

Second, in 2020 landfill is 21%. Incineration is 25%. Recycling is 39%. Composting is 15%.

We can see landfill go down. Recycling go up. Composting go up too. Incineration go up a little.

Recycling is good for environment because it save many material. Landfill is bad because smell and pollution. So the city do a good job. Government should continue to encourage people recycle more in the future, then the city will be more clean and green for everyone who living there.`,
        explanation: 'This sits around Band 4.5: it is short of the word limit, and the figures are largely copied out in note-like sentences with basic errors ("The charts is", "go down", "who living there"). The last paragraph is personal opinion, which a Task 1 report should not contain.',
      },
      {
        band: 6,
        text: `The pie charts show the different methods that a city used to deal with its rubbish in 2000 and 2020.

Overall, the city sent much less waste to landfill in 2020 than in 2000, and it recycled and composted much more.

In 2000, landfill was the most popular method, with 64% of all rubbish being buried. Incineration was the second method at 18%. Only 12% of waste was recycled, and composting had the smallest figure, which was 6%.

In 2020, recycling became the biggest category. It increased from 12% to 39%. Composting also increased, from 6% to 15%. On the other hand, the percentage of landfill decreased a lot to 21%. Incineration also changed, but not as much as the others, because it rose from 18% to 25%.

To sum up, the city moved from burying its rubbish to more environmentally friendly methods during these twenty years.`,
        explanation: 'The answer is well organised with an overview and correct comparisons, meriting about Band 6. Sentence patterns and vocabulary are limited ("increased", "also", "a lot"), and the closing summary largely repeats the overview.',
      },
      {
        band: 7.5,
        text: `The two charts compare the ways in which a city disposed of its household and commercial rubbish in 2000 and two decades later.

Overall, the city's reliance on landfill fell dramatically, while recycling replaced it as the main method of disposal. Every other method also gained ground over the period.

In 2000, almost two-thirds of all waste (64%) ended up in landfill sites. Incineration was a distant second, handling 18%, and only small proportions were recycled (12%) or composted (6%).

By 2020, the picture had changed considerably. Landfill accounted for just 21%, roughly a third of its earlier share. Recycling, meanwhile, had more than tripled to 39%, and composting had grown two and a half times to reach 15%, so that over half of the city's rubbish was now being put to further use, compared with less than a fifth previously. The proportion burned rose more modestly, from 18% to 25%.`,
        explanation: 'A strong Band 7.5 report with a sharp overview and useful calculated comparisons ("more than tripled", "over half ... compared with less than a fifth"). Language is flexible and accurate; a little more variety in how the second paragraph is structured would push it higher.',
      },
    ],
    minWords: 150,
    timeMinutes: 20,
  },
  {
    id: 'w1-pie-b03',
    task: 1,
    category: 'pie-chart',
    prompt: 'The two pie charts below show the reasons why international visitors travelled to a particular island in 2005 and in 2019. Summarise the information by selecting and reporting the main features, and make comparisons where relevant.',
    dataDescription: 'Two pie charts compare the purpose of international visits to an island. In 2005: holidays 45%, visiting friends and relatives 27%, business 18%, study 4%, other 6%. In 2019: holidays 62%, visiting friends and relatives 16%, business 9%, study 8%, other 5%.',
    chartData: {
      kind: 'pie',
      charts: [
        {
          title: '2005',
          slices: [
            { name: 'Holiday', value: 45 },
            { name: 'Friends and relatives', value: 27 },
            { name: 'Business', value: 18 },
            { name: 'Study', value: 4 },
            { name: 'Other', value: 6 },
          ],
        },
        {
          title: '2019',
          slices: [
            { name: 'Holiday', value: 62 },
            { name: 'Friends and relatives', value: 16 },
            { name: 'Business', value: 9 },
            { name: 'Study', value: 8 },
            { name: 'Other', value: 5 },
          ],
        },
      ],
    },
    sampleAnswers: [
      {
        band: 5,
        text: `The pie charts show why the international visitors go to a island in 2005 and 2019.

In 2005, the most reason is holiday, it is 45%. Next is visiting friends and relatives with 27%. Business is 18%, study is 4% and other is 6%.

In 2019, holiday is still the most and it increase to 62%. Visiting friends and relatives decrease to 16%. Business also decrease to 9%, it is half of 2005. Study increase to 8%, this is double. Other is 5%, it is almost same.

As we can see, more people come to this island for holiday and study, but less people come for meet family and for work. Maybe because the island build many new hotels and beach resorts, so it attract more tourists.

Overall, holiday is the main reason in both years.`,
        explanation: 'Data is accurate and the two years are compared, but errors such as "a island", "the most reason" and missing third-person endings keep this near Band 5. The guess about new hotels is unsupported, and the overview at the end is very thin.',
      },
      {
        band: 6.5,
        text: `The two pie charts give information about the purposes of international visits to an island in 2005 and 2019.

Overall, holidays were the main reason for travelling in both years, and their share grew considerably. The proportions of people visiting family or coming for business fell.

In 2005, 45% of visitors came for a holiday. Visiting friends and relatives was the second most common reason at 27%, while business trips made up 18%. Only 4% came to study, and 6% travelled for other reasons.

In 2019, the figure for holidays increased to 62%, which was much higher than all the other categories. In contrast, visits to friends and relatives dropped to 16%, and business travel halved to 9%. Study was the only other purpose that rose, doubling to 8%. The figure for other reasons stayed almost the same at 5%.`,
        explanation: 'This is a clear Band 6.5 response with a relevant overview, correct figures and some good phrases such as "halved" and "doubling". It works through the categories in order without much grouping, and the range of structures is moderate.',
      },
      {
        band: 8,
        text: `The charts compare the motives of international arrivals to an island in 2005 and 2019.

Overall, leisure tourism not only remained the chief reason for visiting but became considerably more dominant. Study was the only other purpose whose share rose, though it stayed a minor one.

In 2005, holidaymakers made up 45% of all visitors, comfortably ahead of those seeing friends and relatives, who represented 27%. Business travellers constituted a further 18%, whereas students and people with other purposes accounted for only 4% and 6% respectively.

Fourteen years later, the holiday segment had expanded to 62%, meaning that it outweighed all the other categories combined by a wide margin. This growth came largely at the expense of the next two groups: the proportion visiting friends or family slid to 16%, and that of business visitors was halved to 9%. By contrast, the share of people arriving to study doubled to 8%, while miscellaneous reasons were virtually unchanged at 5%.`,
        explanation: 'A fluent Band 8 answer that selects the dominant trend and organises the detail around it. Lexis such as "motives", "holidaymakers" and "at the expense of" is precise and unforced, and the comparisons are accurate throughout.',
      },
    ],
    minWords: 150,
    timeMinutes: 20,
  },
  {
    id: 'w1-pie-b04',
    task: 1,
    category: 'pie-chart',
    prompt: 'The two pie charts below show how water was used in an average household in a certain city in summer and in winter. Summarise the information by selecting and reporting the main features, and make comparisons where relevant.',
    dataDescription: 'Two pie charts compare household water use by season. Summer: garden 34%, bathing and showering 28%, toilet 16%, laundry 14%, kitchen 8%. Winter: garden 5%, bathing and showering 39%, toilet 25%, laundry 18%, kitchen 13%.',
    chartData: {
      kind: 'pie',
      charts: [
        {
          title: 'Summer',
          slices: [
            { name: 'Garden', value: 34 },
            { name: 'Bath and shower', value: 28 },
            { name: 'Toilet', value: 16 },
            { name: 'Laundry', value: 14 },
            { name: 'Kitchen', value: 8 },
          ],
        },
        {
          title: 'Winter',
          slices: [
            { name: 'Garden', value: 5 },
            { name: 'Bath and shower', value: 39 },
            { name: 'Toilet', value: 25 },
            { name: 'Laundry', value: 18 },
            { name: 'Kitchen', value: 13 },
          ],
        },
      ],
    },
    sampleAnswers: [
      {
        band: 5,
        text: `The two pie charts show using of water in a household in summer and winter.

In summer, people use water for garden the most, it is 34%. Bathing and showering is 28%. Toilet is 16%, laundry is 14% and kitchen is 8%.

In winter, the garden is only 5% because in winter have many rain and the plants not need water. Bathing and showering is the highest with 39%. Toilet is 25%, laundry is 18% and kitchen is 13%. All of them are higher than summer.

So we can see that people use water different in two season. In summer the garden is important but in winter the bathroom is important. I think people should save water in the garden, for example they can use rain water.

In general, bathing use much water in both seasons.`,
        explanation: 'The main figures are correct, but awkward and faulty forms ("using of water", "have many rain", "use water different") place it around Band 5. Speculation about rain and advice on saving water are irrelevant to the task.',
      },
      {
        band: 6,
        text: `The pie charts show how an average household in a city used water in summer and in winter.

Overall, the garden used the most water in summer, but in winter bathing and showering was the largest part.

In summer, 34% of water was used in the garden. Bathing and showering came second with 28%. The toilet and laundry had similar figures, at 16% and 14% respectively, and the kitchen used the least water, only 8%.

In winter, there were big changes. The percentage for the garden went down to just 5%, which was the lowest. However, bathing and showering increased to 39%. The figure for the toilet also rose to 25%, and laundry went up to 18%. The kitchen used 13% of water, which was higher than in summer. It should be noted that these are percentages, so they do not tell us the amount of water used.`,
        explanation: 'A Band 6 answer: the information is logically ordered with an adequate overview and accurate data. Linking and vocabulary are functional but repetitive ("went up", "figure", "used"), with limited comparison between the two charts inside sentences.',
      },
      {
        band: 7.5,
        text: `The pie charts illustrate the way a typical household in one city divided its water consumption during summer and winter.

Overall, the most striking seasonal difference concerns the garden, which was the biggest consumer of water in summer but the smallest in winter. All indoor activities, consequently, took up a larger share in the colder season.

In summer, watering the garden absorbed 34% of the total, followed by bathing and showering at 28%. Toilets and laundry accounted for similar proportions, 16% and 14% respectively, while the kitchen represented a mere 8%.

In winter, by contrast, the garden's share shrank to only 5%. Bathing and showering became the leading use at 39%, and the toilet, at a quarter of all water, moved into second place. The figures for laundry and kitchen use also climbed, to 18% and 13% respectively. Since the charts show proportions rather than volumes, these rises do not necessarily mean that more water was used indoors.`,
        explanation: 'This Band 7.5 to 8 report identifies the decisive contrast and explains its effect on the other shares. It handles proportions carefully and uses varied verbs ("absorbed", "shrank", "climbed") with accurate grammar.',
      },
    ],
    minWords: 150,
    timeMinutes: 20,
  },
  {
    id: 'w1-pie-b05',
    task: 1,
    category: 'pie-chart',
    prompt: 'The three pie charts below show the age structure of the population of one country in 1980 and in 2020, together with a projection for 2050. Summarise the information by selecting and reporting the main features, and make comparisons where relevant.',
    dataDescription: 'Three pie charts show the share of the population in four age groups. 1980: 0-14 years 39%, 15-39 years 37%, 40-64 years 19%, 65 and over 5%. 2020: 0-14 years 23%, 15-39 years 38%, 40-64 years 30%, 65 and over 9%. 2050 (projected): 0-14 years 16%, 15-39 years 28%, 40-64 years 34%, 65 and over 22%.',
    chartData: {
      kind: 'pie',
      charts: [
        {
          title: '1980',
          slices: [
            { name: '0-14', value: 39 },
            { name: '15-39', value: 37 },
            { name: '40-64', value: 19 },
            { name: '65+', value: 5 },
          ],
        },
        {
          title: '2020',
          slices: [
            { name: '0-14', value: 23 },
            { name: '15-39', value: 38 },
            { name: '40-64', value: 30 },
            { name: '65+', value: 9 },
          ],
        },
        {
          title: '2050 (projected)',
          slices: [
            { name: '0-14', value: 16 },
            { name: '15-39', value: 28 },
            { name: '40-64', value: 34 },
            { name: '65+', value: 22 },
          ],
        },
      ],
    },
    sampleAnswers: [
      {
        band: 5,
        text: `There are three pie charts about the age of population in a country in 1980, 2020 and 2050.

In 1980, the children 0-14 years is 39%, this is the biggest group. People 15-39 years is 37% and 40-64 years is 19%. Old people is only 5%.

In 2020, the children decreased to 23%. 15-39 years is 38%, it is the biggest. 40-64 years increased to 30% and old people increased to 9%.

In 2050, the children will decrease to 16% and 15-39 will decrease to 28%. 40-64 will be 34%. Old people will increase very fast to 22%.

In conclusion, the country is becoming old. There are less children and more old people. This is a problem because government must pay many money for the old people and there are not enough workers.`,
        explanation: 'All three years are covered and the basic ageing trend is noticed, but errors like "Old people is", "less children" and "many money" are typical of Band 5. The comments about government spending go beyond the data, and there is little real comparison.',
      },
      {
        band: 6.5,
        text: `The three pie charts show the proportions of different age groups in a country in 1980 and 2020, and a prediction for 2050.

Overall, the population is getting older. The percentage of children falls in each chart, while the figures for the two oldest groups rise.

In 1980, children aged 0 to 14 formed the largest group at 39%, slightly more than people aged 15 to 39 at 37%. Those aged 40 to 64 made up 19%, and only 5% were 65 or older.

By 2020, the figure for children had dropped to 23%, and the 15 to 39 group became the largest at 38%. The 40 to 64 group increased to 30%, and the elderly rose to 9%.

In 2050, children are expected to account for only 16%, and young adults will fall to 28%. The 40 to 64 group will be the biggest at 34%, while people aged 65 and over will reach 22%.`,
        explanation: 'This has a clear overview, correct tense shifts for past and future, and complete data, which suits Band 6.5. It reports chart by chart rather than tracing each group across time, so the comparisons remain fairly mechanical.',
      },
      {
        band: 8,
        text: `The pie charts depict the age profile of a country's population in 1980 and 2020, along with a forecast for 2050.

Overall, the country is ageing markedly. Whereas young people dominated in 1980, the over-40s are expected to form the majority by 2050.

In 1980, those under 40 made up just over three-quarters of the population, with children aged 14 or below being the single largest group at 39% and 15 to 39-year-olds close behind at 37%. Only 19% were between 40 and 64, and a mere 5% were 65 or over.

The share of children then fell sharply to 23% in 2020 and is predicted to sink further to 16%. The 15 to 39 bracket was stable at first, edging up to 38%, but should contract to 28%. Conversely, the 40 to 64 group, which had already reached 30% by 2020, is set to become the largest at 34%. The most dramatic relative change concerns pensioners, whose proportion is forecast to climb from 9% to 22%, more than four times the 1980 level.`,
        explanation: 'A Band 8 response that synthesises the three charts by following each group over time and opens with an insightful overview. Forecast language ("is predicted to", "should contract", "is set to") is varied and accurate.',
      },
    ],
    minWords: 150,
    timeMinutes: 20,
  },
];

export default items;
