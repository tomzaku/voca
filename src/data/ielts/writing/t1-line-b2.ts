import type { IeltsWritingQuestion } from '../../ieltsWriting';

const items: IeltsWritingQuestion[] = [
  {
    id: 'w1-line-b06',
    task: 1,
    category: 'line-graph',
    prompt: 'The line graph below shows the percentage of adults in three age groups who were classified as obese in one country between 1995 and 2020. Summarise the information by selecting and reporting the main features, and make comparisons where relevant.',
    dataDescription: 'For those aged 18–34, the obesity rate rises from 8% in 1995 to 10% in 2000, 13% in 2005, 16% in 2010, 18% in 2015 and 21% in 2020. For those aged 35–54, it rises from 16% to 19%, 23%, 27%, 29% and 30%. For those aged 55 and over, it rises from 20% to 22%, 25%, 26%, 25% and 24%. The middle group overtakes the oldest group by 2010.',
    chartData: {
      kind: 'line',
      xLabels: ['1995', '2000', '2005', '2010', '2015', '2020'],
      unit: '%',
      series: [
        { name: '18–34', values: [8, 10, 13, 16, 18, 21] },
        { name: '35–54', values: [16, 19, 23, 27, 29, 30] },
        { name: '55 and over', values: [20, 22, 25, 26, 25, 24] },
      ],
    },
    minWords: 150,
    timeMinutes: 20,
    sampleAnswers: [
      {
        band: 4.5,
        text: `The graph show the obese of adults in three age group between 1995 and 2020.

The young people from 18 to 34 is 8% in 1995. It is increase to 13% in 2005 and 21% in 2020. They are the lowest.

The people from 35 to 54 have 16% in 1995. They increase many to 27% in 2010 and 30% in 2020.

The old people 55 and over is the highest in 1995 with 20%. In 2010 it is 26% and after it decrease to 24%.

In general, obese is a big problem and it increase in the country. People should do more exercise and eat healthy food.`,
        explanation: 'About Band 4.5: the three groups are reported with some accurate figures, but comparison is minimal and the ending gives advice instead of summarising the data. "Obese" is used as a noun, and errors such as "It is increase" and "increase many" recur.',
      },
      {
        band: 6.5,
        text: `The line graph shows the proportion of obese adults in three different age groups in one country from 1995 to 2020.

Overall, obesity became more common in all age groups. People aged 18 to 34 always had the lowest rate, while the 35–54 group had the highest rate at the end of the period.

In 1995, 20% of people aged 55 and over were obese, compared with 16% of those aged 35 to 54 and only 8% of the youngest group. The figure for the oldest group increased to a peak of 26% in 2010, but then it fell slightly to 24% in 2020.

The rate for the 35–54 group rose quickly, overtaking the oldest group by 2010, when it was 27%. It then continued to grow, reaching 30% in 2020. Similarly, the percentage of young obese adults climbed steadily from 8% to 21% over the twenty-five years.`,
        explanation: 'A Band 6.5 answer: the overview is clear, the overtaking is noticed and the figures are accurate. Range is adequate but limited, with repeated use of "rate", "group" and "figure" and fairly simple sentence building.',
      },
      {
        band: 7.5,
        text: `The line graph compares obesity rates among young, middle-aged and older adults in one country over the period from 1995 to 2020.

Overall, obesity became more prevalent in every age group, but the trend among the over-55s reversed in later years. As a result, those aged 35 to 54 replaced them as the group most affected.

At the start of the period, the oldest adults had the highest rate, at 20%, followed by the 35–54 group (16%) and the 18–34 group (8%). Obesity in the middle group then climbed sharply, overtaking that of the oldest by 2010. Although growth slowed after this point, the figure still reached 30% in 2020. The over-55s, by contrast, peaked at 26% in 2010 before dipping to 24%.

The youngest adults remained the least likely to be obese throughout. Nevertheless, their rate rose without a break to 21%, an increase of more than two and a half times, which left them only three points behind the oldest group.`,
        explanation: 'A Band 7.5 response: it identifies the two most significant features in the overview and compares the groups throughout. Vocabulary is flexible ("prevalent", "dipping", "without a break") and errors are absent, though the sentence patterns are not especially ambitious.',
      },
    ],
  },
  {
    id: 'w1-line-b07',
    task: 1,
    category: 'line-graph',
    prompt: 'The line graph below shows the estimated numbers of three species of bird in a protected wetland between 1990 and 2020. Summarise the information by selecting and reporting the main features, and make comparisons where relevant.',
    dataDescription: 'Herons number about 800 in 1990, 750 in 1995, 600 in 2000, 500 in 2005, 450 in 2010, 500 in 2015 and 550 in 2020. Storks number 300 in 1990, then 250, 180, 150, 200, 320 and 450. Kingfishers number 500 in 1990, then 520, 490, 510, 500, 480 and 510, showing little overall change.',
    chartData: {
      kind: 'line',
      xLabels: ['1990', '1995', '2000', '2005', '2010', '2015', '2020'],
      unit: 'birds',
      series: [
        { name: 'Herons', values: [800, 750, 600, 500, 450, 500, 550] },
        { name: 'Storks', values: [300, 250, 180, 150, 200, 320, 450] },
        { name: 'Kingfishers', values: [500, 520, 490, 510, 500, 480, 510] },
      ],
    },
    minWords: 150,
    timeMinutes: 20,
    sampleAnswers: [
      {
        band: 5,
        text: `The line graph shows the number of three kind of birds in a wetland from 1990 to 2020.

Herons had the biggest number in 1990, it was 800 birds. Then it decreased to 600 in 2000 and 450 in 2010. After that it increased to 550 in 2020.

Storks were 300 in 1990. It was decreasing until 2005 with 150 birds. Then it went up very fast to 450 in 2020.

Kingfishers did not change so much. It was about 500 birds in all the years.

To sum up, herons is down, storks is up and kingfishers is same. The protect of the wetland is good for storks.`,
        explanation: 'Around Band 5: the main trend of each bird is reported correctly, but there is little comparison and the final summary oversimplifies the data with an unsupported comment about protection. Errors include "three kind", "herons is down" and "The protect of the wetland".',
      },
      {
        band: 6,
        text: `The graph gives information about the population of herons, storks and kingfishers in a protected wetland from 1990 to 2020.

Overall, the numbers of herons and storks fell at first and then recovered, whereas the number of kingfishers stayed stable.

In 1990, there were around 800 herons, which was much more than kingfishers (500) and storks (300). The heron population then went down continuously to its lowest point of 450 in 2010. After that, it rose again and reached 550 in 2020.

The number of storks also decreased, to only 150 in 2005. However, it increased strongly after that, especially between 2010 and 2020, and finished at 450.

Kingfishers did not change much during the thirty years. Their number was between 480 and 520, and in 2020 it was 510.`,
        explanation: 'A Band 6 report: it has a good basic overview and accurate figures, organised one species per paragraph. Language is correct but limited ("went down", "did not change much"), and there are few comparisons between the birds after the opening year.',
      },
      {
        band: 8,
        text: `The line graph presents estimates of the populations of three bird species living in a protected wetland over a thirty-year period from 1990.

Overall, herons and storks both went through a marked decline followed by a recovery, while kingfisher numbers were remarkably stable. Of the three, only storks finished well above their starting level.

Herons were by far the most numerous birds in 1990, at roughly 800, but their population shrank steadily to a low of 450 in 2010, at which point they had been overtaken by kingfishers. A modest revival then restored them to first place, with 550 birds in 2020, although this was still some 250 fewer than at the outset.

Storks, always the least common species, halved from 300 to 150 between 1990 and 2005. Their subsequent comeback was striking: numbers tripled to 450 over the next fifteen years. Kingfishers, meanwhile, fluctuated only slightly, never straying more than 20 either side of 500.`,
        explanation: 'A Band 8 answer: the overview synthesises all three trends and picks out what distinguishes storks. Figures are turned into comparisons ("halved", "tripled", "some 250 fewer"), and the grammar is varied and accurate.',
      },
    ],
  },
  {
    id: 'w1-line-b08',
    task: 1,
    category: 'line-graph',
    prompt: 'The line graph below shows the number of nights that tourists spent in three types of accommodation in a coastal region in one year. Summarise the information by selecting and reporting the main features, and make comparisons where relevant.',
    dataDescription: 'Figures are given in thousands for January, March, May, July, September and November. Hotels record 120, 150, 210, 340, 220 and 130 thousand nights. Campsites record 5, 15, 90, 380, 110 and 10 thousand. Homestays record 40, 55, 70, 130, 80 and 45 thousand. All three peak in July, when campsites overtake hotels.',
    chartData: {
      kind: 'line',
      xLabels: ['Jan', 'Mar', 'May', 'Jul', 'Sep', 'Nov'],
      unit: 'thousand nights',
      series: [
        { name: 'Hotels', values: [120, 150, 210, 340, 220, 130] },
        { name: 'Campsites', values: [5, 15, 90, 380, 110, 10] },
        { name: 'Homestays', values: [40, 55, 70, 130, 80, 45] },
      ],
    },
    minWords: 150,
    timeMinutes: 20,
    sampleAnswers: [
      {
        band: 4.5,
        text: `The graph show the night of tourists in hotel, campsite and homestay in one year.

In January hotels is 120 thousand, campsites is 5 thousand and homestays is 40 thousand. In March they are a little more. In May hotels is 210, campsites 90 and homestays 70.

In July all is the highest. Campsites is 380 thousand, it is more than hotels with 340 thousand. Homestays is 130 thousand.

After July they go down. In November hotels is 130, campsites is 10 and homestays is 45.

I think summer is the best time for travel so many tourist go there.`,
        explanation: 'About Band 4.5: the July peak and many figures are reported correctly, but the answer is short, has no real overview and ends with a personal opinion. The pattern "hotels is / campsites is" repeats throughout, and "the night of tourists" does not express "nights spent by tourists".',
      },
      {
        band: 6.5,
        text: `The line graph illustrates how many nights tourists stayed in hotels, campsites and homestays in a coastal area during one year.

Overall, all three types of accommodation were busiest in July and quietest in winter. Hotels were the most popular choice in every month shown except July.

In January, hotels recorded 120,000 nights, compared with 40,000 for homestays and only 5,000 for campsites. These figures increased gradually in March and May, when hotels reached 210,000 and campsites rose to 90,000.

In July, there was a huge increase in camping, with 380,000 nights, which was higher than hotels at 340,000. Homestays also reached their highest point of 130,000. After this, all the figures fell. By November, hotel stays had decreased to 130,000, homestays to 45,000 and campsites to just 10,000, which was similar to the beginning of the year.`,
        explanation: 'A Band 6.5 answer: the seasonal pattern and the July exception are clearly stated, and figures are well chosen. Cohesion is mostly time-based and some expressions ("huge increase", "rose", "fell") are basic, which keeps it from Band 7.',
      },
      {
        band: 7.5,
        text: `The line graph shows the number of nights spent by tourists in three kinds of accommodation in a coastal region, at two-month intervals over one year.

Overall, demand was highly seasonal, peaking in July for all three types. The effect was most extreme for campsites, which were almost empty in winter yet briefly became the most used option in midsummer.

Hotels were comfortably the leading choice in January, with 120,000 nights, three times the figure for homestays (40,000), while campsites registered a mere 5,000. Numbers then built up through the spring, most noticeably for camping, which reached 90,000 in May and thereby moved ahead of homestays.

July saw campsite stays rocket to 380,000, surpassing hotels at 340,000, and homestays climbed to 130,000. This surge was short-lived. By September camping had fallen to 110,000, and by November all three figures had returned to roughly their early-year levels, with hotels again well in front at 130,000.`,
        explanation: 'A Band 7.5 report: the overview goes beyond naming the peak to explain how differently campsites behaved. Data are selected purposefully and expressed with good range ("comfortably the leading choice", "short-lived"), with accurate grammar.',
      },
    ],
  },
  {
    id: 'w1-line-b09',
    task: 1,
    category: 'line-graph',
    prompt: 'The line graph below shows the average amount of three types of drink consumed per person per year in one country between 1998 and 2018. Summarise the information by selecting and reporting the main features, and make comparisons where relevant.',
    dataDescription: 'Soft drink consumption per person is 90 litres in 1998, 105 in 2003, 100 in 2008, 85 in 2013 and 70 in 2018. Bottled water consumption rises from 20 litres to 35, 60, 85 and 110. Milk consumption declines from 75 litres to 70, 66, 61 and 58.',
    chartData: {
      kind: 'line',
      xLabels: ['1998', '2003', '2008', '2013', '2018'],
      unit: 'litres per person',
      series: [
        { name: 'Soft drinks', values: [90, 105, 100, 85, 70] },
        { name: 'Bottled water', values: [20, 35, 60, 85, 110] },
        { name: 'Milk', values: [75, 70, 66, 61, 58] },
      ],
    },
    minWords: 150,
    timeMinutes: 20,
    sampleAnswers: [
      {
        band: 5,
        text: `The graph shows how much soft drinks, bottled water and milk one person drink in a year from 1998 to 2018.

In 1998, soft drinks was the most with 90 litres. Milk was 75 litres and bottled water was only 20 litres.

Soft drinks increased to 105 litres in 2003, but then it decreased to 100, 85 and 70 litres in 2018.

Bottled water increased all the time. It was 35 in 2003, 60 in 2008, 85 in 2013 and 110 in 2018. This is the biggest increase.

Milk decreased slowly from 75 to 58 litres.

In conclusion, people drink more water and less soft drinks and milk.`,
        explanation: 'Around Band 5: the data are accurate and the conclusion gives a simple overview, but the body is a list of numbers with almost no comparison between drinks. Grammar slips ("one person drink", "soft drinks was the most", "less soft drinks") and very repetitive vocabulary limit the score.',
      },
      {
        band: 6,
        text: `The line graph compares the average consumption of soft drinks, bottled water and milk per person in one country between 1998 and 2018.

Overall, bottled water became much more popular, while people consumed less of the other two drinks by the end of the period.

In 1998, each person drank about 90 litres of soft drinks, which was higher than milk at 75 litres and much higher than bottled water at 20 litres. Soft drinks then rose to a peak of 105 litres in 2003. After that, they declined to 70 litres in 2018.

Bottled water consumption increased continuously, reaching 60 litres in 2008 and 110 litres in 2018, so it became the most consumed drink. In comparison, milk consumption went down gradually every five years, from 75 litres to 58 litres, and it was the least popular drink at the end.`,
        explanation: 'A Band 6 to 6.5 answer: there is a clear overview, correct data and several relevant comparisons. It misses when bottled water overtook the others, and phrases such as "higher than milk" and "Soft drinks then rose" are slightly imprecise.',
      },
      {
        band: 7.5,
        text: `The line graph illustrates changes in the average annual consumption of soft drinks, bottled water and milk per person in one country over twenty years from 1998.

Overall, there was a clear shift towards bottled water, which went from being the least popular of the three drinks to by far the most popular. Both soft drinks and milk lost ground.

In 1998, soft drinks led the way at 90 litres per head, followed by milk at 75 litres, whereas the figure for bottled water was a mere 20 litres. Consumption of soft drinks initially grew, peaking at 105 litres in 2003, but then fell at an increasing rate to finish at 70 litres.

Bottled water, in contrast, rose relentlessly. It overtook milk some time before 2013 and drew level with soft drinks in that year, at 85 litres, before climbing further to 110. Milk, meanwhile, declined slowly but steadily, ending the period at 58 litres, just over half the figure for water.`,
        explanation: 'A Band 7.5 response: the overview captures the reversal in ranking, and the crossing points are reported accurately. Vocabulary such as "lost ground", "per head" and "relentlessly" shows good range, and the structure is easy to follow.',
      },
    ],
  },
  {
    id: 'w1-line-b10',
    task: 1,
    category: 'line-graph',
    prompt: 'The line graph below shows the urban and rural populations of one country between 1960 and 2020, together with its total population. Summarise the information by selecting and reporting the main features, and make comparisons where relevant.',
    dataDescription: 'The total population grows from 30 million in 1960 to 39 million in 1975, 54 million in 1990, 68 million in 2005 and 80 million in 2020. The rural population rises from 24 million to 29 million and 34 million, stays at 34 million in 2005, then falls to 30 million in 2020. The urban population rises from 6 million to 10 million, 20 million, 34 million and 50 million. Urban and rural figures are equal in 2005.',
    chartData: {
      kind: 'line',
      xLabels: ['1960', '1975', '1990', '2005', '2020'],
      unit: 'million people',
      series: [
        { name: 'Total', values: [30, 39, 54, 68, 80] },
        { name: 'Rural', values: [24, 29, 34, 34, 30] },
        { name: 'Urban', values: [6, 10, 20, 34, 50] },
      ],
    },
    minWords: 150,
    timeMinutes: 20,
    sampleAnswers: [
      {
        band: 4.5,
        text: `The line graph show the population of urban, rural and total in one country from 1960 to 2020.

The total population was 30 million in 1960. It go up to 39 million, 54 million, 68 million and 80 million in 2020.

The rural population was 24 million in 1960 and it increase to 34 million in 1990. It is same in 2005 and then drop to 30 million.

The urban population was very small, only 6 million. But it grow very quick and become 50 million in 2020.

Overall, the population of this country is more bigger and many people live in city now.`,
        explanation: 'About Band 4.5: the figures are right and there is a brief overview, but the three lines are described separately with no comparison, and the point where urban and rural are equal is missed. Tense and form errors ("It go up", "more bigger", "grow very quick") are frequent, and the response is under length.',
      },
      {
        band: 6.5,
        text: `The line graph shows how the total, urban and rural populations of a country changed from 1960 to 2020.

Overall, the total population increased significantly. At first, most people lived in rural areas, but by the end of the period the majority lived in cities.

In 1960, there were 30 million people in the country. Of these, 24 million lived in the countryside and only 6 million in urban areas. The total then rose steadily, reaching 54 million in 1990 and 80 million in 2020.

The rural population increased to 34 million in 1990 and remained at this level until 2005, before falling to 30 million in 2020. By contrast, the urban population grew continuously. It was 20 million in 1990 and became equal to the rural population in 2005, at 34 million. After that, it continued to rise to 50 million.`,
        explanation: 'A Band 6.5 report: it has a strong overview, accurate data and identifies the point where the two groups were equal. The language is clear and mostly correct but fairly plain, with limited variety in how change and comparison are expressed.',
      },
      {
        band: 8,
        text: `The line graph charts the growth of one country's population, divided into urban and rural dwellers, between 1960 and 2020.

Overall, while the total number of inhabitants rose substantially, a fundamental change occurred in where they lived: a predominantly rural society became a predominantly urban one.

The population stood at 30 million in 1960, four fifths of whom (24 million) lived in the countryside. By 2020 the total had climbed to 80 million, having increased by between 9 and 15 million in each fifteen-year interval.

Rural numbers initially grew, reaching 34 million in 1990, then stagnated until 2005 before shrinking to 30 million. The urban population, by comparison, expanded at a far faster rate, from just 6 million to 20 million over the first thirty years. It caught up with the rural figure in 2005, when each accounted for half of the total, and went on to reach 50 million, more than eight times its original size.`,
        explanation: 'A Band 8 response: the overview interprets the data as a shift from a rural to an urban society without going beyond what the graph shows. It uses proportions and multiples accurately ("four fifths", "more than eight times"), with sophisticated and error-free sentences.',
      },
    ],
  },
];

export default items;
