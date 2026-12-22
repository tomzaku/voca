import type { IeltsWritingQuestion } from '../../ieltsWriting';

const items: IeltsWritingQuestion[] = [
  {
    id: 'w1-bar-a07',
    task: 1,
    category: 'bar-chart',
    prompt: 'The bar chart below shows the value of goods imported and exported by five countries in one year. Summarise the information by selecting and reporting the main features, and make comparisons where relevant.',
    dataDescription: 'Values are in billions of US dollars. Germany: exports 1,600, imports 1,400. Japan: exports 750, imports 800. India: exports 450, imports 700. Brazil: exports 350, imports 300. Australia: exports 400, imports 300.',
    chartData: {
      kind: 'bar',
      categories: ['Germany', 'Japan', 'India', 'Brazil', 'Australia'],
      unit: 'bn USD',
      series: [
        { name: 'Exports', values: [1600, 750, 450, 350, 400] },
        { name: 'Imports', values: [1400, 800, 700, 300, 300] },
      ],
    },
    minWords: 150,
    timeMinutes: 20,
    sampleAnswers: [
      {
        band: 5,
        text: `The bar chart shows export and import of goods in five countries in one year, the unit is billion dollars.

Germany is the highest country. Its export is 1600 billion and import is 1400 billion. Japan is the second, export is 750 billion and import is 800 billion.

India export 450 billion but import 700 billion, so it import more than export. Brazil export 350 billion and import 300 billion. Australia export 400 billion and import 300 billion.

Overall, Germany has the biggest trade and Brazil has the smallest trade. Three countries export more than import, but Japan and India import more than export.`,
        explanation: `Around Band 5: the figures are complete and the final sentences identify which countries have a surplus or deficit. The body simply goes through the countries one by one, the length is short, and verb forms such as "India export" and "it import" are repeatedly wrong.`,
      },
      {
        band: 6.5,
        text: `The bar chart compares the value of goods that Germany, Japan, India, Brazil and Australia bought from and sold to other countries in one year.

Overall, Germany traded far more than the other four countries. Germany, Brazil and Australia exported more than they imported, while the opposite was true for Japan and India.

Germany's exports were worth 1,600 billion US dollars and its imports were 1,400 billion. Both figures were about twice as high as those of Japan, which exported 750 billion dollars of goods and imported 800 billion.

The other three countries had much lower figures. India's imports, at 700 billion dollars, were considerably higher than its exports of 450 billion. In contrast, Australia sold 400 billion dollars of goods and bought 300 billion, and Brazil had similar figures, with 350 billion for exports and 300 billion for imports.`,
        explanation: `A Band 6.5 answer: it has a two-part overview and groups countries by scale, with a helpful comparison between Germany and Japan. The language is accurate but plain, and words like "figures" and "billion dollars" are repeated heavily.`,
      },
      {
        band: 8,
        text: `The chart contrasts the value of merchandise exports and imports for five nations over a single year.

Overall, Germany was in a league of its own in terms of trade volume. It also shared with Australia and Brazil the distinction of running a surplus, whereas Japan and India spent more abroad than they earned.

German exports reached 1,600 billion US dollars against imports of 1,400 billion, leaving a positive balance of 200 billion, the largest of any country shown. Each of these totals was roughly double the corresponding figure for Japan, where imports of 800 billion slightly outstripped exports of 750 billion.

The widest shortfall was India’s. Its imports, at 700 billion dollars, exceeded its exports by 250 billion. The two smallest trading nations presented a healthier picture: Australia sold goods worth 400 billion and purchased 300 billion, while Brazil recorded a narrower surplus, exporting 350 billion and importing the same amount as Australia.`,
        explanation: `Band 8: the answer goes beyond the bars to discuss trade balances, calculating the key surpluses and deficits accurately. The overview is sharp, and the lexis ("in a league of its own", "outstripped", "shortfall") is varied and natural.`,
      },
    ],
  },
  {
    id: 'w1-bar-a08',
    task: 1,
    category: 'bar-chart',
    prompt: 'The bar chart below shows the average cost of producing one megawatt-hour of electricity from four sources in 2010 and 2020. Summarise the information by selecting and reporting the main features, and make comparisons where relevant.',
    dataDescription: 'Costs are in US dollars per megawatt-hour. Solar fell from 360 in 2010 to 60 in 2020. Onshore wind fell from 120 to 50. Coal stayed almost the same, at 110 in 2010 and 112 in 2020. Nuclear rose from 95 to 160.',
    chartData: {
      kind: 'bar',
      categories: ['Solar', 'Onshore wind', 'Coal', 'Nuclear'],
      unit: 'USD per MWh',
      series: [
        { name: '2010', values: [360, 120, 110, 95] },
        { name: '2020', values: [60, 50, 112, 160] },
      ],
    },
    minWords: 150,
    timeMinutes: 20,
    sampleAnswers: [
      {
        band: 4.5,
        text: `The bar chart tell about cost of make electricity from solar, wind, coal and nuclear in 2010 and 2020.

In 2010 solar is very expensive, 360 dollars. Wind is 120, coal is 110 and nuclear is 95, nuclear is cheapest.

In 2020 solar cost is down to 60. Wind is down to 50 and it is cheapest now. Coal is 112, it is nearly same. But nuclear is up to 160 and it is most expensive.

In overall, solar and wind become cheap but nuclear become expensive. So the government should use more solar and wind for save money.`,
        explanation: `Around Band 4.5: the main changes are noticed, but the answer is well under length and barely goes beyond listing. It ends with an unrequested recommendation, and errors such as "tell about cost of make", "In overall" and "for save money" are prominent.`,
      },
      {
        band: 6.5,
        text: `The bar chart shows how much it cost, on average, to produce one megawatt-hour of electricity from four different sources in 2010 and 2020.

Overall, solar and wind power became much cheaper over the ten years, while nuclear power became more expensive. The cost of coal hardly changed.

In 2010, solar was by far the most expensive source, at 360 US dollars per megawatt-hour. This was three times higher than wind, which cost 120 dollars. Coal was slightly cheaper than wind at 110 dollars, and nuclear was the cheapest at 95 dollars.

By 2020, the situation was very different. The cost of solar had dropped dramatically to 60 dollars, and wind had fallen to 50 dollars, making it the cheapest option. Coal remained stable at 112 dollars. However, nuclear increased to 160 dollars and became the most expensive of the four sources.`,
        explanation: `A Band 6.5 report: there is a clear overview, the change in ranking is noted and tenses are handled well. Linking and vocabulary are competent but conventional, and the data is mostly presented in the order it appears.`,
      },
      {
        band: 8,
        text: `The chart compares the average cost of generating a megawatt-hour of electricity from solar, onshore wind, coal and nuclear power in 2010 and 2020.

Overall, the economics of power generation were turned on their head during this decade. The two renewable sources went from being the costliest to the cheapest, nuclear moved in the opposite direction, and coal was essentially unchanged.

The most spectacular development concerned solar energy. At 360 US dollars in 2010, it was three times as expensive as wind and almost four times as expensive as nuclear. Ten years later, its cost had plunged to just 60 dollars, a reduction of more than 80 per cent. Wind also became markedly cheaper, falling from 120 to 50 dollars and thereby securing the lowest price of all.

Nuclear power, initially the most economical at 95 dollars, rose sharply to 160. Coal, meanwhile, barely moved, edging up from 110 to 112 dollars, yet this left it costing about twice as much as either renewable source.`,
        explanation: `Band 8: an insightful overview captures the reversal in ranking, and proportions such as "more than 80 per cent" are accurate and purposeful. Cohesion is smooth and the range of structures for describing change is wide.`,
      },
    ],
  },
  {
    id: 'w1-bar-a09',
    task: 1,
    category: 'bar-chart',
    prompt: 'The bar chart below shows the percentage of adults in four age groups who took a course or training programme in one country in 2008 and 2018. Summarise the information by selecting and reporting the main features, and make comparisons where relevant.',
    dataDescription: 'Participation in courses or training: ages 25–34, 36% in 2008 and 42% in 2018; ages 35–44, 30% and 39%; ages 45–54, 22% and 34%; ages 55–64, 10% and 24%.',
    chartData: {
      kind: 'bar',
      categories: ['25–34', '35–44', '45–54', '55–64'],
      unit: '%',
      series: [
        { name: '2008', values: [36, 30, 22, 10] },
        { name: '2018', values: [42, 39, 34, 24] },
      ],
    },
    minWords: 150,
    timeMinutes: 20,
    sampleAnswers: [
      {
        band: 5,
        text: `The bar chart shows the percent of adults who studied a course or training in 2008 and 2018. There are four age groups.

In 2008, the age 25–34 had the highest percent with 36%. The age 35–44 was 30% and 45–54 was 22%. The oldest group was only 10%.

In 2018, all groups were higher. The age 25–34 increased to 42%, the age 35–44 increased to 39%, the age 45–54 increased to 34% and the age 55–64 increased to 24%.

To sum up, young people study more than old people in both years, and the number of people who study is growing in ten years.`,
        explanation: `Around Band 5: the two main patterns are identified in the last sentence and all data is accurate. The report is short, the repeated "the age ... increased to" shows a narrow range, and phrases like "the age 25–34 had the highest percent" are inaccurate.`,
      },
      {
        band: 6.5,
        text: `The bar chart compares the proportion of adults in four age groups who took a course or training programme in one country in 2008 and 2018.

Overall, participation rose in every age group over the ten years. In both years, younger adults were more likely to study than older ones.

In 2008, 36% of people aged 25 to 34 took part in some form of training, compared with 30% of those aged 35 to 44. The figure was lower for the 45 to 54 group, at 22%, and only 10% for people between 55 and 64.

By 2018, the figures for the two youngest groups had increased to 42% and 39% respectively. There were bigger rises for older adults. The percentage for those aged 45 to 54 went up to 34%, while the figure for the oldest group more than doubled, reaching 24%.`,
        explanation: `A Band 6.5 answer: the overview covers both the rise and the age pattern, and it notices that older groups grew faster. Comparisons are correct, but the sentence patterns are fairly uniform and vocabulary for quantities is limited.`,
      },
      {
        band: 7.5,
        text: `The chart shows what percentage of adults in one country, divided into four age brackets, undertook a course or some training in 2008 and 2018.

Overall, adult learning became more widespread across the board. Although participation still declined with age, the differences between the generations narrowed considerably, because the greatest gains were made by older people.

At the beginning of the period, those aged 25 to 34 were the most active learners, at 36%, more than three and a half times the proportion of 55- to 64-year-olds, of whom just one in ten took part. The intermediate groups recorded 30% and 22%.

Ten years on, the youngest adults remained in first place, but their rate had risen by only six points to 42%. By comparison, the 35 to 44 group climbed nine points to 39%, and the 45 to 54 group twelve points to 34%. The oldest bracket made the most progress, gaining fourteen points to reach 24%.`,
        explanation: `Band 7.5: the key insight, that the age gap narrowed, is stated in the overview and demonstrated with the size of each increase. Expression is fluent and precise, although the final paragraph relies on a similar "group climbed X points to Y" pattern.`,
      },
    ],
  },
  {
    id: 'w1-bar-a10',
    task: 1,
    category: 'bar-chart',
    prompt: 'The bar chart below shows the number of passengers who used five airports in one country in 2015 and 2023. Summarise the information by selecting and reporting the main features, and make comparisons where relevant.',
    dataDescription: 'Passenger numbers are in millions. Northgate: 45 in 2015, 52 in 2023. Eastfield: 30 and 24. Southport: 12 and 27. Westbury: 18 and 18. Lakeside: 5 and 11.',
    chartData: {
      kind: 'bar',
      categories: ['Northgate', 'Eastfield', 'Southport', 'Westbury', 'Lakeside'],
      unit: 'million',
      series: [
        { name: '2015', values: [45, 30, 12, 18, 5] },
        { name: '2023', values: [52, 24, 27, 18, 11] },
      ],
    },
    minWords: 150,
    timeMinutes: 20,
    sampleAnswers: [
      {
        band: 5,
        text: `The bar chart shows passengers of five airports in 2015 and 2023. The number is in million.

Northgate airport had the most passengers. It was 45 million in 2015 and it rose to 52 million in 2023.

Eastfield was 30 million in 2015 but it fell to 24 million in 2023. Southport was 12 million and it increased very fast to 27 million, so it is more than Eastfield now.

Westbury had 18 million passengers in both year, it did not change. Lakeside was the smallest airport, it had 5 million and after that 11 million.

Overall, three airports increased, one decreased and one stayed same.`,
        explanation: `Around Band 5: the overview is brief but correct, and the overtaking of Eastfield is noticed. The answer is short and mainly descriptive, with errors such as "in million", "both year" and run-on sentences joined by commas.`,
      },
      {
        band: 6,
        text: `The bar chart gives information about how many passengers used five different airports in a country in 2015 and 2023.

Overall, Northgate was the busiest airport in both years. The number of passengers increased at three airports, but it decreased at Eastfield and did not change at Westbury.

In 2015, Northgate had 45 million passengers, which was much more than the other airports. Eastfield was in second place with 30 million, and Westbury was third with 18 million. Southport and Lakeside had only 12 million and 5 million passengers.

In 2023, Northgate increased to 52 million. Southport had a big rise to 27 million and became the second busiest airport. However, Eastfield fell to 24 million. Westbury stayed at 18 million, and the number for Lakeside went up to 11 million, but it was still the lowest.`,
        explanation: `A Band 6 response: the overview is clear, the data is accurate and the change in ranking is mentioned. It would score higher with more precise comparisons and less mechanical phrasing such as "Northgate increased to 52 million", which confuses the airport with its passenger number.`,
      },
      {
        band: 7.5,
        text: `The chart compares passenger traffic at five airports in one country in 2015 and 2023.

Overall, Northgate remained comfortably the busiest hub, while the fortunes of the other airports were mixed. The most notable change was the rapid expansion of Southport, which displaced Eastfield as the second most used airport.

Northgate handled 45 million passengers in 2015 and 52 million eight years later, at which point it served almost twice as many travellers as any of its rivals. Southport, meanwhile, saw its traffic more than double, from 12 million to 27 million. Lakeside followed a similar trend on a smaller scale, rising from 5 million to 11 million, although it still ranked last.

The picture elsewhere was less positive. Eastfield lost 6 million passengers, dropping from 30 million to 24 million, and was the only airport to experience a decline. Westbury simply stood still, with 18 million users in both years.`,
        explanation: `Band 7.5: the response groups airports by trend rather than listing them, and the overview highlights the change in ranking. Vocabulary such as "hub", "displaced" and "fortunes were mixed" is used well, with accurate and varied grammar.`,
      },
    ],
  },
  {
    id: 'w1-bar-a11',
    task: 1,
    category: 'bar-chart',
    prompt: 'The bar chart below shows the proportion of a country’s workforce employed in agriculture, manufacturing, construction and services in 1980, 2000 and 2020. Summarise the information by selecting and reporting the main features, and make comparisons where relevant.',
    dataDescription: 'Shares of total employment: agriculture fell from 40% in 1980 to 25% in 2000 and 10% in 2020. Manufacturing was 25% in 1980, 30% in 2000 and 20% in 2020. Construction was 5%, 7% and 10%. Services rose from 30% to 38% and then 60%.',
    chartData: {
      kind: 'bar',
      categories: ['Agriculture', 'Manufacturing', 'Construction', 'Services'],
      unit: '%',
      series: [
        { name: '1980', values: [40, 25, 5, 30] },
        { name: '2000', values: [25, 30, 7, 38] },
        { name: '2020', values: [10, 20, 10, 60] },
      ],
    },
    minWords: 150,
    timeMinutes: 20,
    sampleAnswers: [
      {
        band: 5,
        text: `The bar chart shows the percentage of workers in four jobs in 1980, 2000 and 2020.

In 1980, agriculture had the most workers with 40%. Services was 30%, manufacturing was 25% and construction was only 5%.

In 2000, agriculture went down to 25%. Services went up to 38% and it was the first. Manufacturing went up to 30% and construction was 7%.

In 2020, services was very big, 60%. Manufacturing went down to 20%. Agriculture and construction were both 10%.

Overall, the workers in agriculture decreased and the workers in services increased a lot. Construction also increased but it is small.`,
        explanation: `Around Band 5: the figures are accurate and the overview captures the two biggest trends. It calls the sectors "jobs", is a little short and repeats "went up" and "went down", with little comparison between sectors.`,
      },
      {
        band: 6.5,
        text: `The bar chart shows how the workforce of a country was divided among four sectors in 1980, 2000 and 2020.

Overall, the country moved from depending mainly on agriculture to depending mainly on services. Construction also grew, although it remained a small sector.

In 1980, agriculture employed the largest share of workers, at 40%, followed by services at 30% and manufacturing at 25%. Only 5% of people worked in construction.

By 2000, the percentage in agriculture had fallen to 25%, while services had risen to 38% and become the biggest sector. Manufacturing also increased, to 30%, and construction rose slightly to 7%.

In 2020, services accounted for 60% of all jobs. In contrast, manufacturing dropped to 20% and agriculture to just 10%, which was the same figure as construction.`,
        explanation: `A Band 6.5 answer: the overview expresses the structural change well and every data point is reported accurately in a logical time order. The organisation by year makes the manufacturing rise and fall less visible, and the range of language is moderate.`,
      },
      {
        band: 8,
        text: `The chart traces the changing distribution of a country’s workforce across four sectors over a forty-year period, using figures for 1980, 2000 and 2020.

Overall, the labour market was fundamentally transformed, with an economy rooted in farming giving way to one dominated by services. Construction grew too, though it never employed more than a tenth of workers.

The decline of agriculture was relentless. Having provided 40% of all jobs in 1980, it lost 15 percentage points in each subsequent twenty-year interval, leaving only 10% by 2020. Services followed the reverse course, expanding from 30% to 38% and then surging to 60%, so that by the end more people worked in this sector than in the other three combined.

Manufacturing, unlike the others, did not move in a single direction. Its share climbed from a quarter to 30% in 2000 before falling to 20%. Construction, by comparison, doubled from 5% to 10%, eventually drawing level with agriculture.`,
        explanation: `Band 8: organising by sector lets the writer contrast steady decline, accelerating growth and a rise-then-fall pattern. The observation that services outnumbered the other three combined is accurate and analytical, and the grammar and vocabulary are flexible throughout.`,
      },
    ],
  },
];

export default items;
