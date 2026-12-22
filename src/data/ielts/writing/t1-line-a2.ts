import type { IeltsWritingQuestion } from '../../ieltsWriting';

const items: IeltsWritingQuestion[] = [
  {
    id: 'w1-line-a07',
    task: 1,
    category: 'line-graph',
    prompt: 'The line graph below shows the number of passengers using three airports in one country between 2012 and 2024. Summarise the information by selecting and reporting the main features, and make comparisons where relevant.',
    dataDescription: 'Annual passengers (millions) in 2012, 2015, 2018, 2021 and 2024. Northern airport: 18, 22, 27, 9, 26. Central airport: 5, 8, 13, 6, 17. Southern airport: 25, 29, 36, 14, 33.',
    chartData: {
      kind: 'line',
      xLabels: ['2012', '2015', '2018', '2021', '2024'],
      unit: 'million passengers',
      series: [
        { name: 'Northern', values: [18, 22, 27, 9, 26] },
        { name: 'Central', values: [5, 8, 13, 6, 17] },
        { name: 'Southern', values: [25, 29, 36, 14, 33] },
      ],
    },
    minWords: 150,
    timeMinutes: 20,
    sampleAnswers: [
      {
        band: 5,
        text: `The line graph shows the passengers of three airports, Northern, Central and Southern, between 2012 and 2024.

In 2012, Southern airport had 25 million passengers, Northern had 18 million and Central had 5 million. All airports increased in 2015, they were 29, 22 and 8 million. In 2018 they continue to increase to 36, 27 and 13 million.

But in 2021 all of them was dropped very much. Southern was only 14 million, Northern was 9 million and Central was 6 million. In 2024 they recovered again. Southern was 33 million, Northern 26 million and Central 17 million.

Overall, Southern airport is the most busy airport and Central airport is the least busy one. Their number of passenger went up and down during the period.`,
        explanation: 'Band 5: the figures are accurate and there is a simple overview at the end, but the body just lists three numbers per year with almost no comparison. Grammar slips such as "all of them was dropped", "most busy" and "number of passenger" recur, and the report is short.',
      },
      {
        band: 6.5,
        text: `The line graph illustrates passenger numbers at three airports in a country from 2012 to 2024.

Overall, all three airports became busier until 2018, fell sharply in 2021 and then recovered. The Southern airport had the most passengers throughout, while the Central airport had the fewest.

In 2012, the Southern airport handled 25 million passengers, compared with 18 million at the Northern airport and only 5 million at the Central airport. By 2018, these figures had increased to 36 million, 27 million and 13 million respectively.

In 2021, there was a dramatic fall at all three. The number at the Southern airport dropped to 14 million, the Northern airport to 9 million and the Central airport to 6 million.

By 2024, traffic had grown again. The Southern and Northern airports reached 33 million and 26 million, which was still a little lower than in 2018. However, the Central airport rose to 17 million, its highest level.`,
        explanation: 'A Band 6.5 answer: it has a clear overview, well-organised paragraphs and a worthwhile final comparison with 2018. Vocabulary for change is adequate but limited, and there are minor imprecisions such as "The number ... dropped to 14 million, the Northern airport to 9 million", where the grammar of the list does not quite match.',
      },
      {
        band: 8,
        text: `The graph shows annual passenger traffic at the Northern, Central and Southern airports of one country over a twelve-year period from 2012.

Overall, the three airports experienced steady growth, a collapse in 2021 and a strong rebound. Their ranking never changed, but only the smallest of them finished above its previous peak.

Between 2012 and 2018, the Southern airport, the busiest of the three, saw its traffic rise from 25 to 36 million, and the Northern airport followed a parallel course from 18 to 27 million. The Central airport started from a far lower base of 5 million, yet more than doubled to 13 million.

The year 2021 brought a severe downturn, with the two larger hubs losing well over half their passengers, to stand at 14 and 9 million respectively. Central's fall, to 6 million, was proportionately milder. By 2024 the Southern (33 million) and Northern (26 million) airports remained just short of their 2018 levels, whereas the Central airport had climbed to 17 million, comfortably a new record.`,
        explanation: 'This is Band 8 work: the overview highlights the stable ranking and the one exception to the incomplete recovery. It compares proportional as well as absolute change ("more than doubled", "proportionately milder") with fluent, accurate sentences.',
      },
    ],
  },
  {
    id: 'w1-line-a08',
    task: 1,
    category: 'line-graph',
    prompt: 'The line graph below shows the value of goods imported and exported by one country between 1998 and 2023. Summarise the information by selecting and reporting the main features, and make comparisons where relevant.',
    dataDescription: 'Value of traded goods (billion US dollars) in 1998, 2003, 2008, 2013, 2018 and 2023. Imports: 60, 75, 120, 140, 180, 210. Exports: 40, 55, 90, 140, 200, 260.',
    chartData: {
      kind: 'line',
      xLabels: ['1998', '2003', '2008', '2013', '2018', '2023'],
      unit: 'billion US$',
      series: [
        { name: 'Imports', values: [60, 75, 120, 140, 180, 210] },
        { name: 'Exports', values: [40, 55, 90, 140, 200, 260] },
      ],
    },
    minWords: 150,
    timeMinutes: 20,
    sampleAnswers: [
      {
        band: 4.5,
        text: `The graph is show the import and export goods of one country from 1998 to 2023. The unit is billion US dollar.

In 1998, the import was 60 billion and the export was 40 billion. So import more than export. In 2003, import was 75 and export was 55. In 2008, import increase to 120 and export increase to 90.

In 2013, both are same, 140 billion dollars. After this year, export is higher than import. In 2018, export was 200 and import was 180. In 2023, export was 260 billion and import was only 210 billion.

To sum up, both import and export are increasing in 25 years, and export increase more fast than import. It is good for the economy of this country.`,
        explanation: 'Band 4.5-5: the key crossover is noticed and the figures are right, but sentences are short, formulaic and close to a list. Errors such as "is show", "import more than export" and "more fast" are frequent, and the last sentence is an unsupported opinion.',
      },
      {
        band: 6,
        text: `The line graph shows the value of imports and exports of goods in one country between 1998 and 2023.

Overall, both imports and exports increased over the period. At first the country imported more than it exported, but this changed after 2013.

In 1998, imports were worth 60 billion dollars, while exports were 40 billion dollars. Five years later, they had risen to 75 billion and 55 billion respectively. In 2008, imports reached 120 billion and exports reached 90 billion.

In 2013, the two figures were equal at 140 billion dollars. After that, exports grew faster than imports. In 2018, exports were 200 billion dollars, which was 20 billion more than imports. By 2023, exports had increased to 260 billion dollars and imports to 210 billion dollars, so the difference was 50 billion dollars.`,
        explanation: 'A Band 6 response: the overview identifies both the growth and the reversal, and the gap is calculated at the end. It follows a strict year-by-year order and repeats "imports", "exports" and "billion dollars" heavily, with a narrow range of structures.',
      },
      {
        band: 7.5,
        text: `The line graph compares the value of a country's merchandise imports and exports over 25 years, from 1998 to 2023.

Overall, trade in both directions grew enormously, but exports rose considerably faster, turning an initial trade deficit into a sizeable surplus.

In 1998, the country bought 60 billion US dollars' worth of goods from abroad and sold only 40 billion. This shortfall of 20 billion persisted in 2003, when the figures were 75 and 55 billion, and widened to 30 billion in 2008, as imports climbed to 120 billion and exports to 90 billion.

The turning point came in 2013, when the two were level at 140 billion. From then on, exports pulled ahead, reaching 200 billion in 2018 against 180 billion for imports. By the end of the period, they had hit 260 billion, more than six times their 1998 value, while imports, at 210 billion, had grown only three and a half times, leaving a surplus of 50 billion dollars.`,
        explanation: 'Band 7.5: it interprets the two lines as a shift from deficit to surplus and supports this with well-chosen calculations. Topic vocabulary ("merchandise", "shortfall", "pulled ahead") is used accurately, though the middle paragraph packs figures rather densely.',
      },
    ],
  },
  {
    id: 'w1-line-a09',
    task: 1,
    category: 'line-graph',
    prompt: 'The line graph below shows the national demand for electricity at different times of a typical day in summer and in winter in one country. Summarise the information by selecting and reporting the main features, and make comparisons where relevant.',
    dataDescription: 'Electricity demand (gigawatts) at 00:00, 04:00, 08:00, 12:00, 16:00 and 20:00. Summer day: 24, 20, 30, 38, 40, 34. Winter day: 30, 26, 44, 40, 42, 50.',
    chartData: {
      kind: 'line',
      xLabels: ['00:00', '04:00', '08:00', '12:00', '16:00', '20:00'],
      unit: 'GW',
      series: [
        { name: 'Summer day', values: [24, 20, 30, 38, 40, 34] },
        { name: 'Winter day', values: [30, 26, 44, 40, 42, 50] },
      ],
    },
    minWords: 150,
    timeMinutes: 20,
    sampleAnswers: [
      {
        band: 5,
        text: `The line graph shows how much electricity is needed in summer day and winter day in a country. It is measured in gigawatts.

In winter, people use more electricity than summer at all the times. At midnight, winter is 30 and summer is 24. At 4 am both are lowest, winter 26 and summer 20. Then they are increasing.

At 8 am winter go up very fast to 44, but summer is only 30. At 12 pm summer is 38 and winter is 40, they are close. At 4 pm summer is 40, the highest of summer, and winter is 42.

At 8 pm, summer decrease to 34 but winter increase to 50, which is the highest point of the graph.

Overall, winter need more electricity than summer.`,
        explanation: 'About Band 5: the main difference between the seasons is stated and the peaks are mentioned, but the description proceeds mechanically from time to time. Errors such as "in summer day", "winter go up" and "winter need" and the habit of using "winter" and "summer" as if they were numbers weaken it.',
      },
      {
        band: 6.5,
        text: `The line graph compares the demand for electricity during a typical summer day and a typical winter day in one country.

Overall, more electricity is needed in winter than in summer at every time shown. Demand is lowest in the early morning in both seasons, but the highest points occur at different times.

At midnight, demand is 24 gigawatts in summer and 30 gigawatts in winter. It then falls to its lowest level at 4 a.m., at 20 and 26 gigawatts respectively.

After that, winter demand increases rapidly to 44 gigawatts at 8 a.m., while summer demand rises more slowly to 30 gigawatts. At midday and 4 p.m., the two figures are very similar, at around 40 gigawatts.

In the evening, the two seasons show opposite trends. The summer figure drops to 34 gigawatts at 8 p.m., whereas the winter figure reaches its peak of 50 gigawatts.`,
        explanation: 'A Band 6.5 report: the overview is accurate, the present tense suits a "typical day", and the evening contrast is clearly identified. It is competent rather than sophisticated, with repeated use of "demand", "figure" and "gigawatts" and fairly simple comparisons.',
      },
      {
        band: 8,
        text: `The graph plots national electricity demand over the course of a typical day in summer and in winter.

Overall, consumption is consistently higher in winter. The two curves share an overnight low, but whereas summer demand builds to a single afternoon peak, winter demand surges both in the morning and, above all, in the evening.

Demand starts at 24 gigawatts (GW) on a summer night and 30 GW on a winter one, dipping by 4 GW in each case to its minimum at 4 a.m. The morning increase is far steeper in winter, when the figure leaps to 44 GW by 8 a.m., some 14 GW above the summer level.

The gap then narrows to just 2 GW at midday and in mid-afternoon, with summer demand reaching its maximum of 40 GW at 4 p.m. and winter demand standing at 42 GW. By 8 p.m., however, the two have diverged sharply: summer consumption has eased to 34 GW, while winter consumption has climbed to 50 GW, the highest value on the graph.`,
        explanation: 'This earns Band 8 because the overview describes the shape of each curve rather than only which is higher. The changing size of the gap is used to organise the comparisons, and phrases like "builds to a single afternoon peak" and "diverged sharply" are precise and natural.',
      },
    ],
  },
  {
    id: 'w1-line-a10',
    task: 1,
    category: 'line-graph',
    prompt: 'The line graph below shows the share of new cars sold in one country according to the type of engine between 2014 and 2024. Summarise the information by selecting and reporting the main features, and make comparisons where relevant.',
    dataDescription: 'Share of new car sales (%) in 2014, 2016, 2018, 2020, 2022 and 2024. Petrol: 55, 54, 58, 50, 40, 30. Diesel: 42, 41, 32, 24, 14, 8. Hybrid: 2, 4, 8, 18, 28, 36. Electric: 1, 1, 2, 8, 18, 26.',
    chartData: {
      kind: 'line',
      xLabels: ['2014', '2016', '2018', '2020', '2022', '2024'],
      unit: '% of new cars',
      series: [
        { name: 'Petrol', values: [55, 54, 58, 50, 40, 30] },
        { name: 'Diesel', values: [42, 41, 32, 24, 14, 8] },
        { name: 'Hybrid', values: [2, 4, 8, 18, 28, 36] },
        { name: 'Electric', values: [1, 1, 2, 8, 18, 26] },
      ],
    },
    minWords: 150,
    timeMinutes: 20,
    sampleAnswers: [
      {
        band: 4.5,
        text: `The graph show the new cars in a country by the engine type from 2014 to 2024.

Petrol car was the most in 2014, it is 55%. In 2018 it go up to 58% but after that go down to 30% in 2024. Diesel car was 42% in 2014 and it decrease all time, in 2024 only 8%.

Hybrid and electric car was very small in 2014, 2% and 1%. But they are growing. In 2020 hybrid is 18% and electric is 8%. In 2024 hybrid is 36% and electric is 26%.

In summary, old type of car is less popular and new type is more popular, because people care about the price of petrol and want to save money.`,
        explanation: 'About Band 4.5: the contrast between older and newer engine types gives a rough overview, but the report is under length and compares very little. Mixed tenses and errors such as "it go up" and "car was" are common, and the reason given at the end is speculation that the graph does not support.',
      },
      {
        band: 6.5,
        text: `The line graph shows the percentage of new cars sold with four different types of engine in one country from 2014 to 2024.

Overall, the shares of petrol and diesel cars fell, while hybrid and electric cars became much more popular. By 2024, hybrids were the best-selling type.

In 2014, petrol cars made up 55% of sales and diesel cars 42%, whereas hybrid and electric cars accounted for only 2% and 1%. The figure for petrol rose slightly to 58% in 2018, but it then declined steadily to 30% in 2024. Diesel dropped continuously, and it was just 8% at the end of the period.

On the other hand, sales of hybrid cars increased from 8% in 2018 to 18% in 2020 and 36% in 2024. Electric cars followed a similar pattern, growing from 2% in 2018 to 26% in 2024, which was more than three times the figure for diesel.`,
        explanation: 'A Band 6.5 answer: the grouping into falling and rising types is effective and the figures are accurate. Some wording is imprecise ("sales of hybrid cars increased" when the graph shows share), and the range of structures and trend vocabulary is modest.',
      },
      {
        band: 8,
        text: `The line graph illustrates how the new-car market in one country was divided between four engine types from 2014 to 2024.

Overall, the decade saw a decisive shift away from conventional fuels. Petrol and especially diesel lost ground, while hybrid and electric models, almost non-existent at the outset, came to represent the majority of sales.

In 2014, petrol and diesel cars together accounted for 97% of purchases, at 55% and 42% respectively. Diesel then went into an unbroken decline, which gathered pace after 2016, and ended at a mere 8%. Petrol proved more resilient, even edging up to a high of 58% in 2018, before falling to 30%.

The newer technologies moved in the opposite direction. Hybrids climbed from 2% to 36%, overtaking petrol to claim first place by 2024. Electric cars, stuck at 1 to 2% until 2018, expanded rapidly thereafter to reach 26%. Combined, these two types made up 62% of the market in the final year.`,
        explanation: 'Band 8: the overview states the structural change, and the combined figures at the start and end demonstrate it convincingly. "Went into an unbroken decline", "proved more resilient" and "stuck at" show flexible, accurate language, and there is no unnecessary listing of data.',
      },
    ],
  },
  {
    id: 'w1-line-a11',
    task: 1,
    category: 'line-graph',
    prompt: 'The line graph below shows the amount of cargo handled by three seaports between 2009 and 2021. Summarise the information by selecting and reporting the main features, and make comparisons where relevant.',
    dataDescription: 'Cargo handled (million tonnes) in 2009, 2012, 2015, 2018 and 2021. Port P: 120, 135, 130, 128, 125. Port Q: 40, 60, 95, 140, 180. Port R: 80, 90, 70, 55, 45.',
    chartData: {
      kind: 'line',
      xLabels: ['2009', '2012', '2015', '2018', '2021'],
      unit: 'million tonnes',
      series: [
        { name: 'Port P', values: [120, 135, 130, 128, 125] },
        { name: 'Port Q', values: [40, 60, 95, 140, 180] },
        { name: 'Port R', values: [80, 90, 70, 55, 45] },
      ],
    },
    minWords: 150,
    timeMinutes: 20,
    sampleAnswers: [
      {
        band: 5,
        text: `The line graph shows cargo of three ports, P, Q and R, from 2009 to 2021. It is in million tonnes.

At the beginning, Port P was the biggest with 120 million tonnes. Port R was second with 80 and Port Q was the last with 40. Port P went up to 135 in 2012 and after that it was slowly decrease to 130, 128 and 125 in 2021.

Port Q was increased very strongly. In 2012 it was 60, in 2015 it was 95, in 2018 it was 140 and in 2021 it reached to 180 million tonnes. It became number one.

Port R increased to 90 in 2012 but then it fell down to 70, 55 and 45.

Overall, Port Q grows the most, Port R reduces and Port P is quite stable.`,
        explanation: 'Band 5: the three trends are correctly summarised at the end and the data are accurate. However, comparisons are minimal and errors such as "was slowly decrease", "was increased" and "reached to" show weak control of verb forms.',
      },
      {
        band: 6,
        text: `The line graph gives information about the amount of cargo that went through three seaports between 2009 and 2021.

Overall, Port Q had a large increase, Port R had a decrease, and Port P did not change very much.

In 2009, Port P handled 120 million tonnes of cargo, which was more than Port R with 80 million tonnes and Port Q with 40 million tonnes. In 2012, all three ports went up, to 135, 90 and 60 million tonnes.

After 2012, Port Q continued to rise. It reached 95 million tonnes in 2015, when it was higher than Port R, and then 140 million tonnes in 2018, when it was also higher than Port P. At the end of the period, it was 180 million tonnes.

However, Port P fell slightly to 125 million tonnes in 2021. Port R also fell, from 90 million tonnes in 2012 to 45 million tonnes in 2021, which is half.`,
        explanation: 'About Band 6: the overview is clear and the two overtaking points are identified, which helps the comparison. The language is repetitive and basic ("went up", "was higher than", "fell"), and endings such as "which is half" are a little unfinished.',
      },
      {
        band: 7.5,
        text: `The line graph compares the volume of cargo passing through three seaports, labelled P, Q and R, from 2009 to 2021.

Overall, Port Q grew rapidly from the smallest of the three to by far the largest. Port P's throughput was broadly stable, whereas Port R's business shrank considerably.

In 2009, Port P led with 120 million tonnes, three times as much as Port Q (40 million), while Port R handled 80 million. All three recorded gains over the next three years, to 135, 60 and 90 million tonnes respectively.

From 2012, their fortunes diverged. Port Q's traffic increased relentlessly, surpassing Port R by 2015 and Port P by 2018, and it finished at 180 million tonnes, four and a half times its initial figure. In contrast, Port R's volume halved to 45 million tonnes, leaving it firmly in last place. Port P, meanwhile, slipped only marginally, ending at 125 million tonnes, just 5 million above where it had started but 55 million behind Port Q.`,
        explanation: 'Band 7.5: the overview is clear, the period is divided sensibly at the point where the trends diverge, and comparisons are frequent and accurate. "Throughput", "relentlessly" and "fortunes diverged" add range, although the final sentence tries to fit in one comparison too many.',
      },
    ],
  },
];

export default items;
