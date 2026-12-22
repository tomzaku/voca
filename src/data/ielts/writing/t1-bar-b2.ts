import type { IeltsWritingQuestion } from '../../ieltsWriting';

const items: IeltsWritingQuestion[] = [
  {
    id: 'w1-bar-b06',
    task: 1,
    category: 'bar-chart',
    prompt: 'The bar chart below shows the average number of hours that people in five age groups slept on weekdays and at weekends in one country. Summarise the information by selecting and reporting the main features, and make comparisons where relevant.',
    dataDescription: 'Teenagers aged 13-17 slept 6.5 hours on weekdays and 9.5 hours at weekends. Those aged 18-29 slept 6.8 and 8.6 hours, those aged 30-49 slept 6.4 and 7.8 hours, and those aged 50-64 slept 6.7 and 7.4 hours. People aged 65 and over slept 7.6 hours on weekdays and 7.7 hours at weekends.',
    chartData: {
      kind: 'bar',
      categories: ['13-17', '18-29', '30-49', '50-64', '65+'],
      unit: 'hours per night',
      series: [
        { name: 'Weekdays', values: [6.5, 6.8, 6.4, 6.7, 7.6] },
        { name: 'Weekends', values: [9.5, 8.6, 7.8, 7.4, 7.7] },
      ],
    },
    minWords: 150,
    timeMinutes: 20,
    sampleAnswers: [
      {
        band: 5,
        text: `The bar chart is about how long people sleep in weekday and weekend. There are five age group.

For the 13-17, they sleep 6.5 hours in weekday but 9.5 hours in weekend. It is very different. For the 18-29, they sleep 6.8 hours and 8.6 hours. For the 30-49, they sleep 6.4 hours and 7.8 hours.

People 50-64 sleep 6.7 hours in weekday and 7.4 hours in weekend. The old people 65+ sleep 7.6 and 7.7 hours, it is almost same.

To sum up, every age group sleep more in weekend than weekday. The young people sleep the most in weekend because they are tired from study.`,
        explanation: 'Around Band 5: all ten figures are correct and there is a simple summary, but the body repeats one sentence pattern for each age group. Preposition and agreement errors ("in weekday", "five age group", "every age group sleep") recur, and the reason given at the end is not in the chart.',
      },
      {
        band: 6.5,
        text: `The bar chart compares the average hours of sleep of five age groups on weekdays and at weekends in a particular country.

Overall, people in all age groups slept longer at weekends than on weekdays. The difference was largest for teenagers and became smaller as people got older.

On weekdays, those aged 65 and over slept the most, with 7.6 hours. The other four groups had quite similar figures, ranging from 6.4 hours for the 30-49 group to 6.8 hours for the 18-29 group. Teenagers slept only 6.5 hours.

At weekends, the pattern was different. Teenagers slept the longest, at 9.5 hours, which was 3 hours more than on weekdays. The figure for people aged 18-29 was 8.6 hours, while the 30-49 and 50-64 groups slept 7.8 and 7.4 hours respectively. For the oldest group, there was almost no change, as they slept 7.7 hours. This was less than the figure for the three youngest groups at weekends.`,
        explanation: 'A strong Band 6.5: the overview captures both the weekend increase and how the gap shrinks with age, and the figures are grouped by weekday and weekend. The expression is clear but plain ("had quite similar figures", "the pattern was different"), with little variety in comparative structures.',
      },
      {
        band: 8,
        text: `The chart shows how long members of five age groups in one country typically slept on weekdays compared with weekends.

Overall, everyone slept at least slightly longer at weekends, but the size of this increase diminished steadily with age, from a considerable gap among teenagers to a negligible one among retirement-age people.

During the working week, sleep duration was remarkably uniform among those under 65, falling within a narrow band of 6.4 to 6.8 hours, with the 30-49 group getting the least. Only people aged 65 and over averaged more than seven hours, at 7.6.

Weekends told a very different story. Teenagers slept for 9.5 hours, a full three hours longer than on school days, and 18- to 29-year-olds added 1.8 hours, reaching 8.6. The increase was more modest for the 30-49 and 50-64 groups, whose figures were 7.8 and 7.4 hours. By contrast, the oldest group slept for 7.7 hours, barely any more than on weekdays, which meant that they ranked first on weekdays but only third at weekends.`,
        explanation: 'A Band 8 response: the overview identifies the underlying trend rather than individual numbers, and the body highlights how uniform weekday sleep was before contrasting it with weekends. Language such as "diminished steadily" and "a negligible one" is precise, and the final ranking comparison shows careful analysis.',
      },
    ],
  },
  {
    id: 'w1-bar-b07',
    task: 1,
    category: 'bar-chart',
    prompt: 'The bar chart below shows the average amount of water used per person per day in four cities in 2000 and in 2020. Summarise the information by selecting and reporting the main features, and make comparisons where relevant.',
    dataDescription: 'The chart covers four cities, labelled W, X, Y and Z. In 2000, daily water use per person was 320 litres in City W, 210 litres in City X, 150 litres in City Y and 90 litres in City Z. In 2020, it was 240 litres in City W, 180 litres in City X, 155 litres in City Y and 135 litres in City Z.',
    chartData: {
      kind: 'bar',
      categories: ['City W', 'City X', 'City Y', 'City Z'],
      unit: 'litres per person per day',
      series: [
        { name: '2000', values: [320, 210, 150, 90] },
        { name: '2020', values: [240, 180, 155, 135] },
      ],
    },
    minWords: 150,
    timeMinutes: 20,
    sampleAnswers: [
      {
        band: 5,
        text: `The chart shows water that one person use in one day in four city, in 2000 and 2020.

In 2000, City W used the most water, it was 320 litres. City X was 210 litres. City Y was 150 litres and City Z used the least with 90 litres.

In 2020, City W was still the most but it decrease to 240 litres. City X also decrease to 180 litres. City Y was a little bit increase to 155 litres. City Z increased a lot to 135 litres.

In conclusion, some city save water and some city use more water. City W need to save more water because it use too much.`,
        explanation: 'Around Band 5: the data is accurate and both rises and falls are noticed, but there are few actual comparisons and no real overview of the narrowing gap. Errors with verbs and plurals ("one person use", "was a little bit increase", "some city") are frequent, and the final recommendation is inappropriate for Task 1.',
      },
      {
        band: 6,
        text: `The bar chart gives information about the daily water consumption per person in four different cities in 2000 and 2020.

Overall, water use fell in City W and City X, but it rose in City Y and City Z. City W consumed the most water in both years.

In 2000, a person in City W used 320 litres of water every day. This was much more than in City X, where the amount was 210 litres. The figures for City Y and City Z were lower, at 150 litres and 90 litres.

In 2020, the consumption in City W decreased by 80 litres to 240 litres. In City X, it also decreased, from 210 to 180 litres. On the other hand, the figure for City Y increased slightly by 5 litres to 155 litres. City Z had the biggest increase, as its water use went up from 90 litres to 135 litres. However, it was still the city with the lowest water consumption in 2020.`,
        explanation: 'Band 6: the overview correctly splits the cities into two groups and the figures are clear, with some calculation of differences. The language is repetitive ("decreased", "increased", "the figure") and the response does not draw out that the cities became more alike.',
      },
      {
        band: 7.5,
        text: `The chart compares how much water the average resident of four cities used each day in 2000 and in 2020.

Overall, consumption declined in the two thirstiest cities but grew in the other two, so the gap between the cities narrowed considerably. Nevertheless, their ranking remained unchanged.

In 2000, City W was by far the heaviest user, at 320 litres per person per day. This was over 100 litres more than in City X (210 litres) and more than three times the figure for City Z, where just 90 litres were used. City Y, at 150 litres, lay in between.

Twenty years later, usage in City W had dropped by a quarter to 240 litres, and City X recorded a smaller reduction of 30 litres, to 180. In contrast, consumption in City Z climbed by half, reaching 135 litres, while City Y saw only a marginal rise to 155 litres. As a result, the difference between the highest and lowest figures shrank from 230 litres to 105.`,
        explanation: 'A Band 7.5 answer: the overview makes two significant points, convergence and unchanged ranking, and the body uses proportional language ("by a quarter", "by half", "more than three times"). It is accurate and well organised, with vocabulary that is good though not especially sophisticated.',
      },
    ],
  },
  {
    id: 'w1-bar-b08',
    task: 1,
    category: 'bar-chart',
    prompt: 'The bar chart below shows the main reasons why overseas visitors travelled to a particular country in 2008 and 2018. Summarise the information by selecting and reporting the main features, and make comparisons where relevant.',
    dataDescription: 'In 2008, holidays accounted for 40% of overseas visits, business for 30%, visiting friends and relatives for 22%, study for 5% and other reasons for 3%. In 2018, the figures were holidays 48%, business 18%, visiting friends and relatives 21%, study 11% and other reasons 2%.',
    chartData: {
      kind: 'bar',
      categories: ['Holiday', 'Business', 'Friends / family', 'Study', 'Other'],
      unit: '% of visits',
      series: [
        { name: '2008', values: [40, 30, 22, 5, 3] },
        { name: '2018', values: [48, 18, 21, 11, 2] },
      ],
    },
    minWords: 150,
    timeMinutes: 20,
    sampleAnswers: [
      {
        band: 4.5,
        text: `The chart is show why people from other country visit a country in 2008 and 2018.

Holiday is the most popular reason. It have 40% in 2008 and 48% in 2018. Business have 30% and after that 18%. It is reduce a lot.

Visit friends and family is 22% and 21%. Study is 5% and 11%. Other is very small, only 3% and 2%.

So people go to this country for holiday more than business. Holiday and study go up, but business and family and other go down. I think this country is good place for travel.`,
        explanation: 'Around Band 4.5-5: the figures are right and the writer does group what went up and down at the end. However, it is far too short, uses the same simple sentences with basic errors ("is show", "It have", "It is reduce"), and finishes with a personal opinion.',
      },
      {
        band: 6.5,
        text: `The bar chart shows the reasons why people from overseas visited a certain country in 2008 and 2018.

Overall, holidays were the main reason for visiting in both years. The proportion of visitors coming for holidays and study increased, while the figure for business fell.

In 2008, 40% of visits were for holidays, and this rose to 48% ten years later. Business was the second most common reason in 2008, at 30%, but it dropped significantly to 18% in 2018. As a result, visiting friends and relatives became the second most popular reason, although its figure actually decreased slightly from 22% to 21%.

The percentage of people who came to study was much lower, but it more than doubled from 5% to 11%. Other reasons were the least common, accounting for only 3% of visits in 2008 and 2% in 2018. Therefore, holidays remained clearly the most important reason throughout the period.`,
        explanation: 'A good Band 6.5-7: the overview is relevant and the writer notices that friends and family moved up in rank despite a slight fall. Cohesion and accuracy are sound, but the vocabulary for change and proportion is limited, and the response is only just over the minimum length.',
      },
      {
        band: 8,
        text: `The chart compares the purposes for which international visitors travelled to a particular country in two years a decade apart, 2008 and 2018.

Overall, leisure tourism was the dominant motive and became even more so, whereas business travel lost much of its importance. Study, though still a minor reason, grew considerably.

Holidaymakers made up 40% of visits in 2008, and by 2018 their share had risen to 48%, not far short of half of the total. Business trips followed the opposite path: having accounted for 30% of arrivals at the start, they shrank to just 18%.

This decline pushed visits to friends and relatives into second place, even though their proportion was essentially stable, at 22% and 21% respectively. Meanwhile, the share of people arriving to study more than doubled, from 5% to 11%. Miscellaneous reasons remained insignificant, slipping from 3% to 2%.

In effect, by 2018 holidays alone outnumbered business and family visits combined, which had not been the case ten years earlier.`,
        explanation: 'A Band 8 response with a well-judged overview and logical paragraphing built around the direction of change. It paraphrases skilfully ("leisure tourism", "purposes", "motive"), and the closing comparison (48% against 39%, compared with 40% against 52% earlier) is an accurate, insightful use of the data.',
      },
    ],
  },
  {
    id: 'w1-bar-b09',
    task: 1,
    category: 'bar-chart',
    prompt: 'The bar chart below shows the percentage of consumers in three age groups who said that each of four factors was important when choosing food. Summarise the information by selecting and reporting the main features, and make comparisons where relevant.',
    dataDescription: 'Among consumers aged 18-34, price was considered important by 72%, taste by 68%, health by 41% and environmental impact by 46%. Among those aged 35-54, the figures were price 61%, taste 70%, health 58% and environmental impact 34%. Among those aged 55 and over, they were price 44%, taste 66%, health 76% and environmental impact 25%.',
    chartData: {
      kind: 'bar',
      categories: ['Price', 'Taste', 'Health', 'Environment'],
      unit: '% of consumers',
      series: [
        { name: '18-34', values: [72, 68, 41, 46] },
        { name: '35-54', values: [61, 70, 58, 34] },
        { name: '55+', values: [44, 66, 76, 25] },
      ],
    },
    minWords: 150,
    timeMinutes: 20,
    sampleAnswers: [
      {
        band: 5,
        text: `The bar chart show what is important for people when they choose food. It has three age group and four factor: price, taste, health and environment.

For young people 18-34, price is the most important with 72%. Taste is 68%, environment is 46% and health is 41%.

For people 35-54, taste is the most with 70%. Price is 61%, health is 58% and environment is 34%.

For people over 55, health is the most important, it is 76%. Taste is 66%, price is 44% and environment just 25%.

In summary, different age have different opinion about food. Young people care money and old people care health.`,
        explanation: 'Around Band 5: each age group is described accurately and the final sentence shows some grasp of the main contrast. The paragraphs are lists in one repeated form with hardly any comparison between groups, and errors such as "The bar chart show", "different age have" and "care money" are common.',
      },
      {
        band: 6.5,
        text: `The bar chart illustrates how important price, taste, health and environmental impact are to consumers of three different age groups when they choose food.

Overall, the importance of price and the environment decreases with age, while health becomes much more important. Taste is similarly important for all three groups.

Price was the top factor for 18 to 34-year-olds, at 72%. This figure fell to 61% for the middle group and only 44% for people aged 55 and over. Similarly, 46% of the youngest group thought the environment was important, compared with 34% and 25% of the other two groups.

The opposite pattern can be seen for health. Only 41% of young consumers considered it important, but this increased to 58% for those aged 35-54 and 76% for the oldest group. Finally, the figures for taste were very close, ranging from 66% to 70%. This means that taste was an important factor for about two thirds of consumers or more in every group.`,
        explanation: 'A strong Band 6.5-7: the overview is excellent and the body is organised by factor, which allows direct comparison between ages. The range of structures is somewhat limited and there are small tense shifts between present and past, which keep it from Band 7.5.',
      },
      {
        band: 8,
        text: `The chart shows the proportions of consumers in three age brackets who regarded price, taste, health and environmental impact as important considerations when selecting food.

Overall, priorities shift markedly with age: concern about health rises sharply, while sensitivity to price and to environmental issues declines. Taste is the only factor on which the generations largely agree.

Health shows the widest divergence. It was cited by 76% of those aged 55 and over, making it their foremost consideration, but by just 41% of 18- to 34-year-olds, for whom it ranked last. The middle group fell roughly halfway between, at 58%.

Price, on the other hand, mattered most to the youngest consumers (72%) and considerably less to the oldest (44%), and a similar downward pattern is evident for the environment, with figures dropping from 46% to 34% and then 25%.

Taste, finally, remained consistently significant, with between 66% and 70% of each group mentioning it, and it was the leading factor for people aged 35 to 54.`,
        explanation: 'A Band 8 answer: it leads with the factor showing the greatest contrast instead of following the order on the chart, and the overview is clear and complete. Paraphrase is varied ("age brackets", "cited by", "foremost consideration") and ranking within groups is integrated smoothly.',
      },
    ],
  },
  {
    id: 'w1-bar-b10',
    task: 1,
    category: 'bar-chart',
    prompt: 'The bar chart below shows the percentage of people living in urban areas in five regions of the world in 1970 and in 2020. Summarise the information by selecting and reporting the main features, and make comparisons where relevant.',
    dataDescription: 'The figures are approximate. In 1970, the urban share of the population was 74% in North America, 57% in Latin America, 63% in Europe, 23% in Africa and 24% in Asia. In 2020, it was 83% in North America, 81% in Latin America, 75% in Europe, 44% in Africa and 51% in Asia.',
    chartData: {
      kind: 'bar',
      categories: ['North America', 'Latin America', 'Europe', 'Africa', 'Asia'],
      unit: '% urban',
      series: [
        { name: '1970', values: [74, 57, 63, 23, 24] },
        { name: '2020', values: [83, 81, 75, 44, 51] },
      ],
    },
    minWords: 150,
    timeMinutes: 20,
    sampleAnswers: [
      {
        band: 5,
        text: `The chart show the percentage of people who live in city in five region in 1970 and 2020.

In 1970, North America was the highest with 74%. Europe was 63% and Latin America was 57%. Africa and Asia were very low, only 23% and 24%.

In 2020, all region have more people in city. North America is 83%, Latin America is 81% and Europe is 75%. Asia is 51% and Africa is 44%.

Asia increased very much, more than two times. Latin America also increased very much. North America increased a little.

In conclusion, many people move to the city to find job and have a better life.`,
        explanation: 'Around Band 5: the figures are accurate and there is an attempt to compare the sizes of the increases. However, the conclusion offers a reason not shown in the chart instead of summarising it, and errors ("The chart show", "in city", "five region") together with repeated "increased very much" limit the score.',
      },
      {
        band: 6,
        text: `The bar chart compares the proportion of the population living in urban areas in five regions in 1970 and 2020.

Overall, urbanisation increased in all of the regions during this period. North America had the highest percentage in both years, while Africa and Asia had lower figures than the other regions.

In 1970, 74% of people in North America lived in urban areas. The figure for Europe was 63%, and for Latin America it was 57%. In Africa and Asia, less than a quarter of the population lived in cities, with 23% and 24%.

By 2020, the percentage in North America had risen to 83%. Latin America increased a lot to 81%, which was higher than Europe at 75%. Asia also had a big increase, from 24% to 51%, so about half of the people lived in urban areas. Africa rose to 44%, which was the lowest figure. This means that it was still less than half of the population there.`,
        explanation: 'Band 6: the report has a clear overview, accurate data and some useful comparison, such as Latin America passing Europe. Expressions like "increased a lot" and "had a big increase" are informal, and "Latin America increased" confuses the region with its percentage.',
      },
      {
        band: 7.5,
        text: `The chart illustrates the extent of urbanisation in five world regions in 1970 and fifty years later, in 2020.

Overall, a greater share of people lived in towns and cities in every region by the end of the period. The fastest progress was made in places other than North America and Europe, although Africa and Asia still lagged well behind the rest.

In 1970, North America was the most urbanised region, at 74%, followed by Europe (63%) and Latin America (57%). In Africa and Asia, by comparison, fewer than one in four people were urban dwellers.

Over the next half-century, Asia's figure more than doubled, from 24% to 51%, and Africa's nearly did so, reaching 44%. Latin America experienced a similarly impressive rise of 24 points to 81%, which took it past Europe, at 75%, and almost level with North America. North America remained in first place with 83%, although its increase of 9 points was the smallest of any region (Europe’s was 12).`,
        explanation: 'A Band 7.5 report: the overview contrasts the pace of change with the final standing, and the body uses accurate fractions and multiples such as “more than doubled”. The closing sentence packs several comparisons together and reads a little heavily, which is the kind of thing that holds it just below Band 8.',
      },
    ],
  },
];

export default items;
