import type { IeltsWritingQuestion } from '../../ieltsWriting';

const items: IeltsWritingQuestion[] = [
  {
    id: 'w1-pie-a01',
    task: 1,
    category: 'pie-chart',
    prompt: 'The two pie charts below show the value of a country’s exports by type of product in 2000 and in 2020. Summarise the information by selecting and reporting the main features, and make comparisons where relevant.',
    dataDescription: 'In 2000, agricultural goods made up 40% of export value, textiles 25%, minerals 20%, machinery 10% and electronics 5%. In 2020, electronics had risen to 35% and was the largest category, machinery had doubled to 20%, textiles had slipped to 18%, agricultural goods had fallen to 17% and minerals had halved to 10%.',
    chartData: {
      kind: 'pie',
      charts: [
        { title: '2000', slices: [{ name: 'Agricultural goods', value: 40 }, { name: 'Textiles', value: 25 }, { name: 'Minerals', value: 20 }, { name: 'Machinery', value: 10 }, { name: 'Electronics', value: 5 }] },
        { title: '2020', slices: [{ name: 'Agricultural goods', value: 17 }, { name: 'Textiles', value: 18 }, { name: 'Minerals', value: 10 }, { name: 'Machinery', value: 20 }, { name: 'Electronics', value: 35 }] },
      ],
    },
    minWords: 150,
    timeMinutes: 20,
    sampleAnswers: [
      {
        band: 5,
        text: `The two pie charts show about the export of one country in 2000 and 2020. There are five kind of product.

In 2000, the agricultural goods is the most export, it has 40%. The second is textiles with 25% and minerals is 20%. Machinery and electronics is small, only 10% and 5%.

In 2020, it is very different. Electronics increase very much from 5% to 35% and it is the number one. Machinery also increase to 20%. But agricultural goods decrease to 17%. Textiles is 18% and minerals is 10%. So these three products are not so important like in 2000. The minerals is the smallest one now.

In conclusion, the country export more electronics and machinery than before, and export less agricultural goods, textiles and minerals. I think this country become more modern in 20 years.`,
        explanation: 'Around Band 5: all the figures are reported correctly and there is a simple summary at the end. Errors are frequent and repeated ("show about", "five kind", "electronics increase"), linking is basic, and the final sentence adds a personal opinion, which does not belong in a Task 1 report.',
      },
      {
        band: 6.5,
        text: `The pie charts compare the share of different products in a country’s export earnings in 2000 and 2020.

Overall, there was a clear move away from agricultural goods, textiles and minerals towards machinery and electronics. Agricultural goods were the largest category in 2000, but electronics held this position in 2020.

In 2000, agricultural products accounted for 40% of exports, which was much higher than any other category. Textiles made up a quarter, while minerals represented 20%. Machinery and electronics were less important, at 10% and 5% respectively.

By 2020, electronics had increased dramatically to 35%. Machinery also grew, doubling to 20%. In contrast, the figure for agricultural goods fell sharply to 17%. Textiles also declined, to 18%, and minerals dropped by half to only 10%.

As a result, the ranking of the categories was quite different at the end of the period. Electronics moved from last place to first, and machinery became the second largest export, while minerals became the smallest one.`,
        explanation: 'A Band 6.5 response: there is a clear overview, the data are accurate and past tenses are controlled. The body simply goes through one year and then the other, so the comparisons are left for the reader to make, and the verbs of change ("increased", "grew", "fell", "declined") are safe rather than varied.',
      },
      {
        band: 8,
        text: `The charts illustrate how the composition of one country’s exports, measured by value, changed over the two decades from 2000 to 2020.

Overall, the export base shifted markedly from raw materials and traditional goods towards manufactured, technology-based products. Electronics, the smallest category at the outset, had become the largest by the end of the period.

The most striking change concerns electronics, whose share jumped sevenfold, from just 5% to 35%. Machinery followed a similar, if less spectacular, path, doubling from 10% to 20%. Together, these two sectors therefore grew from under a sixth of exports to more than half.

This expansion came at the expense of the other three categories. Agricultural goods, which had dominated in 2000 with 40%, shrank to 17%, losing more than half of their share. Minerals likewise halved, from 20% to a mere 10%, making them the least significant export in 2020. Textiles proved the most resilient of the declining sectors, slipping by a more modest seven points to 18% and thereby narrowly overtaking agriculture.

By 2020, the country was consequently far less reliant on any single product than it had been on farm goods twenty years earlier.`,
        explanation: 'Band 8: the overview identifies the underlying shift, and the body is organised by rising and falling sectors, which makes comparison natural. Calculated observations ("jumped sevenfold", "under a sixth ... to more than half") and precise phrasing ("at the expense of", "the most resilient") show flexibility, with consistently accurate grammar.',
      },
    ],
  },
  {
    id: 'w1-pie-a02',
    task: 1,
    category: 'pie-chart',
    prompt: 'The three pie charts below show how a university divided its annual spending in 2000, 2010 and 2020. Summarise the information by selecting and reporting the main features, and make comparisons where relevant.',
    dataDescription: 'Teaching staff salaries took 50% of spending in 2000, 45% in 2010 and 40% in 2020. Support staff salaries took 15%, 18% and 15%. Books and library resources took 20%, 12% and 5%. IT equipment took 5%, 13% and 25%. Buildings and maintenance took 10%, 12% and 15%.',
    chartData: {
      kind: 'pie',
      charts: [
        { title: '2000', slices: [{ name: 'Teaching staff', value: 50 }, { name: 'Support staff', value: 15 }, { name: 'Books and library', value: 20 }, { name: 'IT equipment', value: 5 }, { name: 'Buildings', value: 10 }] },
        { title: '2010', slices: [{ name: 'Teaching staff', value: 45 }, { name: 'Support staff', value: 18 }, { name: 'Books and library', value: 12 }, { name: 'IT equipment', value: 13 }, { name: 'Buildings', value: 12 }] },
        { title: '2020', slices: [{ name: 'Teaching staff', value: 40 }, { name: 'Support staff', value: 15 }, { name: 'Books and library', value: 5 }, { name: 'IT equipment', value: 25 }, { name: 'Buildings', value: 15 }] },
      ],
    },
    minWords: 150,
    timeMinutes: 20,
    sampleAnswers: [
      {
        band: 4.5,
        text: `The pie charts show the university spend money in 2000, 2010 and 2020.

Teaching staff is always the most. It is 50% in 2000, 45% in 2010 and 40% in 2020. So it go down.

Books is 20% in 2000 but in 2020 only 5%. IT equipment is 5% in 2000 and 25% in 2020. It is increase so much because now student use computer for study and not need many book.

Support staff is 15%, 18%, 15%. Buildings is 10%, 12%, 15%.

In general the university use more money for IT and less for book and teacher.`,
        explanation: 'Roughly Band 4.5: the figures are correct and the main trends are noticed, but the response is short of 150 words and two categories are just listed without comment. There are basic verb errors ("it go down", "It is increase") and an unsupported explanation about students that is not in the data.',
      },
      {
        band: 6,
        text: `The three pie charts give information about the way a university spent its budget in the years 2000, 2010 and 2020.

Overall, teaching staff salaries were the biggest cost in all three years. The spending on IT equipment increased a lot, while the spending on books decreased a lot.

In 2000, half of the money was used for teaching staff. This figure went down to 45% in 2010 and 40% in 2020. Support staff had 15% in 2000, then it rose to 18% in 2010 and returned to 15% in 2020.

For books and library, the percentage was 20% in 2000, 12% in 2010 and only 5% in 2020. On the other hand, IT equipment was only 5% at first, but it increased to 13% and then 25%. The money for buildings also increased gradually from 10% to 12% and finally 15%.

In conclusion, the university changed its budget over these twenty years, giving less money to salaries of teachers and to books, and more money to computers and buildings.`,
        explanation: 'Band 6: the information is complete, logically paragraphed and supported by a relevant overview. Vocabulary is limited and repetitive ("spending", "increased", "a lot"), and each category is reported mechanically year by year with only one real contrast drawn between them.',
      },
      {
        band: 7.5,
        text: `The pie charts show how a university allocated its yearly expenditure across five areas at ten-year intervals between 2000 and 2020.

Overall, although teaching salaries remained the largest item throughout, their share declined steadily. The most notable development was a reversal in the relative importance of library resources and IT equipment.

In 2000, teaching staff absorbed exactly half of the budget. This proportion fell by five points in each subsequent decade, reaching 40% in 2020. Support staff costs, by contrast, were comparatively stable, rising from 15% to 18% in 2010 before returning to their original level.

Books and library resources were the second-largest expense at the start, at 20%, but this figure dropped to 12% and then to just 5%. IT equipment moved in precisely the opposite direction: starting at only 5%, it climbed to 13% and then nearly doubled to 25%, making it second only to teaching salaries. Meanwhile, the share devoted to buildings and maintenance grew modestly but consistently, from 10% to 15%.

By the final year, therefore, spending was noticeably more oriented towards technology and facilities than it had been twenty years before.`,
        explanation: 'Band 7.5-8: the overview picks out both the steady decline and the books-to-IT reversal, and the categories are grouped by how they behaved. Phrases such as "absorbed", "moved in precisely the opposite direction" and "second only to" are used accurately; a slightly more developed cross-year comparison would push it higher.',
      },
    ],
  },
  {
    id: 'w1-pie-a03',
    task: 1,
    category: 'pie-chart',
    prompt: 'The two pie charts below show how people in a particular city travelled to work in 1998 and in 2018. Summarise the information by selecting and reporting the main features, and make comparisons where relevant.',
    dataDescription: 'In 1998, 48% of commuters travelled by car, 27% by bus, 5% by train, 8% by bicycle and 12% on foot. In 2018, car use had fallen to 34%, bus use to 18%, while train travel had risen to 26%, cycling to 15% and walking had slipped to 7%.',
    chartData: {
      kind: 'pie',
      charts: [
        { title: '1998', slices: [{ name: 'Car', value: 48 }, { name: 'Bus', value: 27 }, { name: 'Train', value: 5 }, { name: 'Bicycle', value: 8 }, { name: 'On foot', value: 12 }] },
        { title: '2018', slices: [{ name: 'Car', value: 34 }, { name: 'Bus', value: 18 }, { name: 'Train', value: 26 }, { name: 'Bicycle', value: 15 }, { name: 'On foot', value: 7 }] },
      ],
    },
    minWords: 150,
    timeMinutes: 20,
    sampleAnswers: [
      {
        band: 5,
        text: `These pie charts describe the transport that people use for going to work in a city in 1998 and 2018.

In 1998, almost half of people went by car (48%). Bus was 27%, it was the second. Walking was 12%, bicycle was 8% and train was the lowest with only 5%.

In 2018, car was still the highest but it reduced to 34%. The train was increased a lot to 26% and became second. Bus decreased to 18%. Bicycle got up to 15% and walking decreased to 7%.

To sum up, people used less car and bus and walking, but they used more train and bicycle. The train has the biggest change between two years. In 1998 very few people go by train, but in 2018 it is about one in four people. I can see that the bicycle also is popular more than before.`,
        explanation: 'Band 5-5.5: the data are accurate and the last paragraph gives a basic overview. Language errors are noticeable ("was increased", "got up to", "used less car and bus and walking"), sentence patterns are very similar, and the length is slightly under 150 words with little comparison.',
      },
      {
        band: 6.5,
        text: `The two charts compare the methods of transport used by commuters in one city in 1998 and twenty years later.

Overall, the car remained the most common way of getting to work in both years, although it became less popular. Train and bicycle use increased, whereas fewer people took the bus or walked.

In 1998, 48% of workers drove to work, which was far more than any other method. Buses were used by 27%, and 12% of people walked. Only 8% cycled and 5% travelled by train.

In 2018, the proportion of car users decreased to 34%. The biggest increase was in train travel, which rose to 26% and overtook the bus, which fell to 18%. The percentage of cyclists almost doubled to 15%, while the figure for walking dropped to 7%, making it the least popular option.

Therefore, by 2018 the choice of transport was more balanced than it had been in 1998, when the car and the bus together were used by three quarters of commuters.`,
        explanation: 'Band 6.5-7: a clear overview, accurate selection of features and some good comparative language ("far more than", "overtook"). The structure is still a year-by-year account, and a couple of relative clauses are chained awkwardly in the final paragraph.',
      },
      {
        band: 8,
        text: `The pie charts set out the modes of transport that commuters in a certain city relied on in 1998 and 2018.

Overall, while the car retained its position as the leading choice, its dominance weakened considerably. The period also saw a surge in rail travel and a healthy rise in cycling, largely mirrored by declines in bus use and walking.

In 1998, private cars accounted for just under half of all journeys to work, at 48%, with buses a distant second at 27%. Rail, by comparison, was marginal, carrying only one commuter in twenty.

Two decades later, the balance looked quite different. Car use had fallen by 14 points to 34%, and the bus had lost a third of its share, dropping to 18%. Train travel, however, had grown more than fivefold to 26%, pushing it into second place. Cycling also made notable headway, rising from 8% to 15%, whereas the proportion of people walking shrank from 12% to 7%, leaving it as the least common option.`,
        explanation: 'Band 8: the overview is concise and pairs the gains with the losses. Figures are reshaped rather than copied ("one commuter in twenty", "lost a third of its share", "more than fivefold"), and tense choices including the past perfect are accurate and purposeful.',
      },
    ],
  },
  {
    id: 'w1-pie-a04',
    task: 1,
    category: 'pie-chart',
    prompt: 'The two pie charts below show how electricity was used in a large office building in summer and in winter. Summarise the information by selecting and reporting the main features, and make comparisons where relevant.',
    dataDescription: 'In summer, air conditioning used 45% of the building’s electricity, lighting 20%, computers and office equipment 25%, lifts 7% and heating 3%. In winter, heating used 40%, lighting 27%, computers and office equipment 23%, lifts 6% and air conditioning 4%.',
    chartData: {
      kind: 'pie',
      charts: [
        { title: 'Summer', slices: [{ name: 'Air conditioning', value: 45 }, { name: 'Heating', value: 3 }, { name: 'Lighting', value: 20 }, { name: 'Office equipment', value: 25 }, { name: 'Lifts', value: 7 }] },
        { title: 'Winter', slices: [{ name: 'Air conditioning', value: 4 }, { name: 'Heating', value: 40 }, { name: 'Lighting', value: 27 }, { name: 'Office equipment', value: 23 }, { name: 'Lifts', value: 6 }] },
      ],
    },
    minWords: 150,
    timeMinutes: 20,
    sampleAnswers: [
      {
        band: 4.5,
        text: `The charts show the electricity in a office building in summer and winter.

In summer, air conditioning use most electricity with 45%. Because summer is very hot. Office equipment is 25% and lighting is 20%. Lifts is 7% and heating is only 3%.

In winter, heating is the most, 40%. Lighting is 27%, more than summer because winter is dark early. Office equipment is 23%. Lifts is 6% and air conditioning just 4%.

So the air conditioning and heating is change very much between two season. Other things is almost same.`,
        explanation: 'Band 4.5-5: the key contrast between heating and cooling is noticed and the numbers are right. The answer is short, with sentence fragments ("Because summer is very hot"), agreement errors ("Other things is") and speculation about reasons that the charts do not give.',
      },
      {
        band: 6,
        text: `The two pie charts illustrate the use of electricity in a big office building during summer and winter.

It can be seen that the main use of electricity is different in each season. Air conditioning is the largest in summer, but heating is the largest in winter. The other uses do not change very much.

In summer, air conditioning consumes 45% of the total electricity. Office equipment such as computers takes 25%, followed by lighting with 20%. Lifts use 7% and heating uses only 3%.

In winter, the percentage of heating is 40%, which is much higher than in summer. Air conditioning, however, falls to 4%. Lighting increases from 20% to 27%. Office equipment is 23% and lifts are 6%, which are similar to the summer figures.

To sum up, the season has a big effect on heating and air conditioning, but not much effect on the other three uses.`,
        explanation: 'Band 6: the overview is relevant and the present tense is appropriately used for an undated chart. Range is limited ("is the largest", "uses", "takes"), and although some comparisons appear, several figures are still simply listed.',
      },
      {
        band: 7.5,
        text: `The pie charts compare the way electricity is consumed in a large office block in the summer and winter months.

Overall, temperature control is the biggest single demand in both seasons, with cooling dominating in summer and heating in winter. By comparison, consumption by equipment, lighting and lifts is relatively consistent.

Air conditioning accounts for 45% of electricity use in summer, but for a negligible 4% in winter. Heating shows the reverse pattern, rising from just 3% in the warmer season to 40% in the colder one. Interestingly, the combined share of these two systems is similar throughout, at 48% and 44% respectively.

Among the remaining categories, lighting varies most, climbing from a fifth of the total in summer to 27% in winter. Computers and other office equipment represent roughly a quarter in each case (25% and 23%), while lifts remain the smallest of the three, at 7% and 6%.

The data therefore suggest that the season has a considerable effect on which system draws the most power, but only a limited one on the building’s routine day-to-day consumption.`,
        explanation: 'Band 8: it goes beyond the obvious swap by noting that heating and cooling together stay near half in both seasons. Information is grouped logically, approximations are used naturally ("roughly a quarter") and the grammar is accurate and varied.',
      },
    ],
  },
  {
    id: 'w1-pie-a05',
    task: 1,
    category: 'pie-chart',
    prompt: 'The two pie charts below show the regions from which a country imported its goods in 1995 and in 2015. Summarise the information by selecting and reporting the main features, and make comparisons where relevant.',
    dataDescription: 'In 1995, Europe supplied 46% of the country’s imports, North America 28%, Asia 16%, South America 7% and Africa 3%. In 2015, Asia supplied 44%, Europe 27%, North America 17%, South America 7% and Africa 5%.',
    chartData: {
      kind: 'pie',
      charts: [
        { title: '1995', slices: [{ name: 'Europe', value: 46 }, { name: 'North America', value: 28 }, { name: 'Asia', value: 16 }, { name: 'South America', value: 7 }, { name: 'Africa', value: 3 }] },
        { title: '2015', slices: [{ name: 'Europe', value: 27 }, { name: 'North America', value: 17 }, { name: 'Asia', value: 44 }, { name: 'South America', value: 7 }, { name: 'Africa', value: 5 }] },
      ],
    },
    minWords: 150,
    timeMinutes: 20,
    sampleAnswers: [
      {
        band: 5,
        text: `The pie charts give the information about where a country bought goods from in 1995 and 2015.

As we can see in 1995, Europe was the biggest with 46%. North America was 28% and Asia was 16%. South America and Africa were very few, 7% and 3%.

However, in 2015 Asia became the biggest supplier, it was 44%. Europe went down to 27% and North America went down to 17%. South America did not change, still 7%. Africa was up a little to 5%. South America and Africa are always the smallest in both years. Asia has almost three times more than before, so this is a very big change in only twenty years.

Overall, Asia is more and more important for the import of this country, and Europe and North America are less important than the past.`,
        explanation: 'Band 5-5.5: the main features are present and the overview is reasonable. Word choice and grammar are often inaccurate ("very few" for small shares, comma-joined sentences, "than the past"), and the figures are listed with little linking or comparison.',
      },
      {
        band: 6.5,
        text: `The charts compare the sources of a country’s imports by region in 1995 and 2015.

Overall, Asia replaced Europe as the largest supplier over this period. While the shares of Europe and North America fell considerably, those of South America and Africa remained small.

In 1995, nearly half of all imports, 46%, came from Europe. North America was the second largest source at 28%, and Asia was third with 16%. Only 7% of goods came from South America and 3% from Africa.

Twenty years later, the figure for Asia had risen significantly to 44%. In contrast, Europe’s share dropped to 27% and North America’s to 17%. South America stayed at exactly the same level, whereas Africa saw a slight increase to 5%.

It is noticeable that the order of the three main suppliers changed completely. Asia moved from third position to first, while Europe and North America each moved down one place.`,
        explanation: 'Band 7 borderline, around 6.5: accurate, well organised and with a sound overview. Comparisons are correct but conventional ("in contrast", "slight increase"), and the report follows the order of the data without much synthesis.',
      },
      {
        band: 8,
        text: `The two charts trace a change in where one country sourced its imports between 1995 and 2015.

Overall, the country’s supply relationships were reoriented from the West towards Asia, which moved from a secondary partner to by far the most important one. South America and Africa remained minor suppliers throughout.

At the start of the period, Europe and North America together provided almost three quarters of all imported goods, at 46% and 28% respectively. Asia, on just 16%, lagged well behind both.

By 2015, Asia’s share had almost tripled to 44%, matching the combined total of the two former leaders, which had contracted to 27% and 17%. Each had thus lost roughly two fifths of its 1995 share.

Elsewhere, there was little movement. South America held steady at 7%, while Africa edged up from 3% to 5%, although it was still the smallest source in both years. Overall, then, the changes were concentrated almost entirely among the three largest trading regions.`,
        explanation: 'Band 8: the overview interprets the shift accurately and the body adds telling combined comparisons (almost three quarters; Asia equalling Europe plus North America). Lexis such as "sourced", "reoriented" and "contracted" is precise, and paragraphing is very clear.',
      },
    ],
  },
  {
    id: 'w1-pie-a06',
    task: 1,
    category: 'pie-chart',
    prompt: 'The two pie charts below show what graduates of one university were doing six months after finishing their degrees in 2008 and in 2018. Summarise the information by selecting and reporting the main features, and make comparisons where relevant.',
    dataDescription: 'In 2008, 55% of graduates were in full-time work, 12% in part-time work, 18% in further study, 10% were unemployed and 5% were running their own business. In 2018, full-time work accounted for 47%, part-time work 19%, further study 17%, unemployment 6% and own business 11%.',
    chartData: {
      kind: 'pie',
      charts: [
        { title: '2008', slices: [{ name: 'Full-time work', value: 55 }, { name: 'Part-time work', value: 12 }, { name: 'Further study', value: 18 }, { name: 'Unemployed', value: 10 }, { name: 'Own business', value: 5 }] },
        { title: '2018', slices: [{ name: 'Full-time work', value: 47 }, { name: 'Part-time work', value: 19 }, { name: 'Further study', value: 17 }, { name: 'Unemployed', value: 6 }, { name: 'Own business', value: 11 }] },
      ],
    },
    minWords: 150,
    timeMinutes: 20,
    sampleAnswers: [
      {
        band: 4.5,
        text: `The pie chart is about graduates after six month in 2008 and 2018.

Full-time work is the biggest part. In 2008 have 55% and in 2018 have 47%.

Part-time work was 12% and then 19%. Further study was 18% and 17%, nearly same. Unemployed people was 10% in 2008, but in 2018 it just 6%. It is good thing for graduate.

Own business increased from 5% to 11%.

Overall, full-time work and unemployed decrease, part-time and business increase.`,
        explanation: 'Band 4.5: the data are copied accurately and there is a very short overview, but the response is well under 150 words. Grammar problems are basic ("In 2008 have", "it just 6%"), and there is almost no comparison between categories.',
      },
      {
        band: 6,
        text: `The two pie charts show the situation of university graduates six months after they finished their courses in 2008 and 2018.

Overall, most graduates had a full-time job in both years. There were increases in part-time work and self-employment, but decreases in full-time work and unemployment.

In 2008, 55% of graduates worked full-time. The second largest group was further study with 18%, and 12% worked part-time. 10% of them did not have a job and 5% had their own business.

In 2018, the percentage of full-time workers reduced to 47%. Part-time workers increased to 19%, which was higher than further study at 17%. The unemployment rate went down to 6%, and the number of people who started a business went up to 11%.

To conclude, although a full-time job was still the most usual choice, graduates in 2018 were doing a wider variety of things than graduates ten years before.`,
        explanation: 'Band 6-6.5: all categories are covered with a clear overview. There are small lapses, such as starting a sentence with a numeral, "reduced to" and "number" used for a percentage, and the vocabulary for change is limited.',
      },
      {
        band: 7.5,
        text: `The pie charts compare the activities of one university’s graduates half a year after completing their degrees, in 2008 and ten years later.

Overall, full-time employment was by far the most common outcome in both years, despite becoming less prevalent. At the same time, unemployment fell, while more graduates turned to part-time work or set up businesses of their own.

In 2008, over half of graduates (55%) held full-time posts, but by 2018 this had slipped to 47%. Part-time employment moved in the opposite direction, rising from 12% to 19% and overtaking further study, which was virtually unchanged at around 18% and 17%.

The other notable changes concern the two smallest groups. The proportion of graduates without work dropped from one in ten to just 6%, whereas the share running their own company more than doubled, from 5% to 11%, leaving unemployment as the least common situation in 2018. Taken together, the figures point to a more varied range of outcomes for the later group of leavers.`,
        explanation: 'Band 7.5-8: there is a balanced overview and each comparison is meaningful, including the change in ranking between categories. Referencing and paraphrase are handled well ("half a year after", "one in ten"), with only minor repetition keeping it from the top bands.',
      },
    ],
  },
];

export default items;
