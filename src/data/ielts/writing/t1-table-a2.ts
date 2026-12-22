import type { IeltsWritingQuestion } from '../../ieltsWriting';

const items: IeltsWritingQuestion[] = [
  {
    id: 'w1-table-a07',
    task: 1,
    category: 'table',
    prompt: 'The table below gives information about economic growth, unemployment and inflation in four countries in 2019. Summarise the information by selecting and reporting the main features, and make comparisons where relevant.',
    dataDescription: 'GDP growth, unemployment rate and inflation rate (all %) respectively. Country P: 6.8, 2.2, 3.0. Country Q: 1.2, 9.5, 1.0. Country R: 2.4, 4.0, 2.0. Country S: 0.5, 6.0, 12.5. Country P grew fastest with the lowest unemployment, Country Q had the highest unemployment and lowest inflation, and Country S had the weakest growth and by far the highest inflation.',
    chartData: {
      kind: 'table',
      columns: ['Country', 'GDP growth (%)', 'Unemployment (%)', 'Inflation (%)'],
      rows: [
        ['Country P', 6.8, 2.2, 3.0],
        ['Country Q', 1.2, 9.5, 1.0],
        ['Country R', 2.4, 4.0, 2.0],
        ['Country S', 0.5, 6.0, 12.5],
      ],
    },
    minWords: 150,
    timeMinutes: 20,
    sampleAnswers: [
      {
        band: 5,
        text: `The table shows GDP growth, unemployment and inflation of four countries in 2019.

Overall, country P have the best economy and country S have many problem.

Country P has the highest growth with 6.8%. Its unemployment is 2.2%, which is lowest, and inflation is 3%.

Country Q has growth 1.2% and unemployment 9.5%, this is the highest unemployment. Inflation is only 1%.

Country R has 2.4% growth, 4% unemployment and 2% inflation. It is in the middle.

Country S has the lowest growth, 0.5%. Its unemployment is 6% and inflation is very high at 12.5%. Price in this country increase very fast so people life is difficult.`,
        explanation: 'Around Band 5: there is a basic overview and the extreme values are identified, but the countries are described one by one with almost no direct comparison. Errors such as "country P have" and "many problem" occur, and the final sentence adds speculation that is not in the table.',
      },
      {
        band: 6.5,
        text: `The table compares three economic indicators, namely GDP growth, unemployment and inflation, in four countries in 2019.

Overall, Country P performed strongly, with the highest growth and the lowest unemployment. Country S, on the other hand, had the slowest growth and the highest inflation.

In terms of growth, Country P's economy expanded by 6.8%, which was much faster than the other countries. Country R grew by 2.4%, Country Q by 1.2% and Country S by only 0.5%.

Turning to unemployment, the rate was highest in Country Q at 9.5%, followed by Country S at 6%. Country R had 4% unemployment, and Country P had just 2.2%.

As for inflation, Country S had a very high rate of 12.5%. This was far above the rates in Country P, Country R and Country Q, which were 3%, 2% and 1% respectively.`,
        explanation: 'Around Band 6.5: organising by indicator allows easy comparison, the overview is clear and figures are correct. The paragraph openings are formulaic and the writing mostly ranks numbers without exploring relationships, such as how much larger one value is than another.',
      },
      {
        band: 8,
        text: `The table sets out three key measures of economic performance for four countries in 2019.

Overall, Country P appeared to be in the healthiest position, combining rapid growth with very low unemployment, whereas Country S struggled with a near-stagnant economy and double-digit inflation.

Country P's growth rate of 6.8% was almost three times that of the next best performer, Country R, at 2.4%. Its unemployment rate, at 2.2%, was also the lowest, although its prices rose slightly faster than those in Countries R and Q, with inflation at 3%.

Country R occupied the middle ground on all three measures except growth, recording 4% unemployment and 2% inflation. Country Q, by contrast, presented a mixed picture: it had the most subdued inflation, at just 1%, but also the worst joblessness, with 9.5% out of work, and growth of only 1.2%.

The weakest economy by output was Country S, which expanded by a mere 0.5%. Its inflation rate of 12.5% was more than four times higher than any other country's, while 6% of its workforce was unemployed.`,
        explanation: 'Around Band 8: the response synthesises the three indicators into a judgement about each economy and supports it with comparisons ("almost three times", "more than four times"). Topic vocabulary such as "near-stagnant", "joblessness" and "subdued inflation" is used accurately and with variety.',
      },
    ],
  },
  {
    id: 'w1-table-a08',
    task: 1,
    category: 'table',
    prompt: 'The table below shows the amount of energy consumed by different sectors of the economy in a country in 1990, 2005 and 2020. Summarise the information by selecting and reporting the main features, and make comparisons where relevant.',
    dataDescription: 'Energy consumption in million tonnes of oil equivalent for 1990, 2005 and 2020. Industry: 80, 70, 55. Transport: 50, 68, 75. Commercial services: 20, 28, 34. Agriculture: 10, 9, 8. Totals were 160, 175 and 172. Industry fell, transport overtook it, commercial services grew and agriculture slowly declined.',
    chartData: {
      kind: 'table',
      columns: ['Sector (million tonnes of oil equivalent)', '1990', '2005', '2020'],
      rows: [
        ['Industry', 80, 70, 55],
        ['Transport', 50, 68, 75],
        ['Commercial services', 20, 28, 34],
        ['Agriculture', 10, 9, 8],
      ],
    },
    minWords: 150,
    timeMinutes: 20,
    sampleAnswers: [
      {
        band: 4.5,
        text: `The table is show energy that different sector use in a country in 1990, 2005 and 2020.

Industry use 80 in 1990, 70 in 2005 and 55 in 2020. It is decrease.

Transport use 50 in 1990, 68 in 2005 and 75 in 2020. It is increase.

Commercial services use 20, 28 and 34. It also increase.

Agriculture use 10, 9 and 8. It is the less energy.

Overall, industry and agriculture go down but transport and services go up. In 1990 industry use the most but in 2020 transport use the most energy.`,
        explanation: 'Around Band 4.5: the trends are correctly spotted and the closing lines work as an overview, but the body simply repeats the table with no units. Structures like "is show", "It is decrease" and "the less energy" are repeatedly wrong, and the answer is far below 150 words.',
      },
      {
        band: 6,
        text: `The table shows how much energy was used by four sectors in a country in 1990, 2005 and 2020, measured in million tonnes of oil equivalent.

Overall, energy use in industry and agriculture declined, while it increased in transport and commercial services. Transport became the biggest user of energy by the end of the period.

In 1990, industry consumed the most energy, at 80 million tonnes. This figure decreased to 70 million in 2005 and then to 55 million in 2020. Agriculture consumed the least energy and its figure fell slightly from 10 million to 9 million and then 8 million.

On the other hand, the energy used by transport rose from 50 million tonnes in 1990 to 68 million in 2005, and it continued to rise to 75 million in 2020. Commercial services also used more energy, going up from 20 million to 28 million and finally 34 million tonnes.`,
        explanation: 'Around Band 6: there is a good overview and logical grouping of falling and rising sectors. The range is limited, with "energy", "used" and "rose" recurring, and there is little comparison of the size of the changes or of the sectors against one another.',
      },
      {
        band: 7.5,
        text: `The table illustrates energy consumption across four economic sectors in one country in 1990, 2005 and 2020, in million tonnes of oil equivalent.

Overall, the balance of demand shifted away from industry and towards transport and commercial services, while agriculture remained a very small consumer. Total use, however, was only slightly higher in 2020 than in 1990.

Industry was the dominant consumer in 1990, using 80 million tonnes, half of the 160 million total. Its consumption then fell steadily, to 70 million in 2005 and 55 million fifteen years later. Transport moved in the opposite direction, climbing from 50 to 68 million tonnes and then to 75 million, by which time it had clearly overtaken industry.

A similar upward trend was seen in commercial services, where demand grew from 20 to 34 million tonnes, an increase of 70%. Agriculture, by contrast, used progressively less, slipping from 10 to 8 million, so that by 2020 it consumed less than a quarter as much as the service sector.`,
        explanation: 'Around Band 7.5: the overview is insightful, adding the point about the near-stable total, and the comparisons are accurate and well chosen. The language is flexible, though a few phrasings ("A similar upward trend was seen") are conventional rather than distinctive.',
      },
    ],
  },
  {
    id: 'w1-table-a09',
    task: 1,
    category: 'table',
    prompt: 'The table below shows information about primary school education in five countries in 2018. Summarise the information by selecting and reporting the main features, and make comparisons where relevant.',
    dataDescription: 'Annual spending per pupil (US dollars), average class size, and teaching hours per year respectively. Denmark: 12,500, 20, 660. Japan: 9,000, 27, 750. United States: 13,000, 21, 1,000. Mexico: 3,000, 24, 800. South Korea: 11,000, 23, 680. The United States spent the most and had the most teaching hours, Mexico spent the least, Japan had the largest classes and Denmark the smallest.',
    chartData: {
      kind: 'table',
      columns: ['Country', 'Spending per pupil (US$)', 'Average class size', 'Teaching hours per year'],
      rows: [
        ['Denmark', 12500, 20, 660],
        ['Japan', 9000, 27, 750],
        ['United States', 13000, 21, 1000],
        ['Mexico', 3000, 24, 800],
        ['South Korea', 11000, 23, 680],
      ],
    },
    minWords: 150,
    timeMinutes: 20,
    sampleAnswers: [
      {
        band: 5,
        text: `The table shows the information of primary school in five countries in 2018. It has money for one student, class size and teaching hours.

In general, United States spend the most money and Mexico spend the least.

United States spend 13000 dollars for each pupil, Denmark 12500 and South Korea 11000. Japan spend 9000 and Mexico only 3000.

About class size, Japan has the biggest class with 27 students. Mexico has 24, South Korea has 23, United States has 21 and Denmark has 20 students.

About teaching hours, teachers in United States teach 1000 hours in a year. Mexico is 800, Japan is 750, South Korea is 680 and Denmark is 660.`,
        explanation: 'Around Band 5: all the data is included and organised under its three measures, but it is mostly a list, and the overview covers spending only. Repeated errors with articles and verb forms ("United States spend", "information of primary school") hold it at this level.',
      },
      {
        band: 6.5,
        text: `The table compares primary education in five countries in 2018 in terms of spending per pupil, class size and annual teaching hours.

Overall, the United States had the highest figures for both spending and teaching hours, while Mexico spent far less than the other countries. There was no clear link between spending and class size.

The United States spent 13,000 dollars on each pupil, which was slightly more than Denmark at 12,500 dollars and South Korea at 11,000 dollars. Japan spent 9,000 dollars, and Mexico only 3,000 dollars.

With regard to class size, Japan had the largest classes, with an average of 27 pupils. Denmark had the smallest, with 20, and the other three countries had between 21 and 24.

Finally, American schools provided 1,000 hours of teaching per year. This was much more than in Mexico (800 hours), Japan (750 hours), South Korea (680 hours) and Denmark (660 hours).`,
        explanation: 'Around Band 6.5: it has a clear overview, groups information sensibly and summarises the middle class sizes instead of listing them all. It stays fairly mechanical, with each paragraph handling one column and little exploration of how the measures relate for a particular country.',
      },
      {
        band: 8,
        text: `The table contrasts five countries' primary education systems in 2018 according to expenditure per pupil, average class size and yearly teaching time.

Overall, the United States invested most and taught longest, and Mexico's budget was dwarfed by those of the others. Higher spending did not, however, correspond neatly to more time in the classroom.

American spending stood at 13,000 dollars per child, marginally ahead of Denmark (12,500) and South Korea (11,000). Japan allocated a somewhat smaller 9,000 dollars, while Mexico's 3,000 dollars was less than a quarter of the US figure.

Teaching hours told a different story. Although the United States led with 1,000 hours, Denmark, the second-highest spender, offered the fewest, at 660, only slightly below South Korea's 680. Mexico, despite its limited funds, ranked second with 800 hours, ahead of Japan on 750.

Class sizes varied less. Japanese classes were the most crowded, averaging 27 pupils, compared with 24 in Mexico and 23 in South Korea. Denmark and the United States had the smallest groups, with 20 and 21 respectively.`,
        explanation: 'Around Band 8: it draws out relationships between columns, such as Denmark\'s high spending but short teaching year, instead of treating each measure separately. Word choice is precise ("dwarfed", "allocated", "marginally ahead"), and comparison structures are varied and accurate.',
      },
    ],
  },
  {
    id: 'w1-table-a10',
    task: 1,
    category: 'table',
    prompt: 'The table below shows data about four international airports in 2015 and 2023. Summarise the information by selecting and reporting the main features, and make comparisons where relevant.',
    dataDescription: 'Annual passengers in millions in 2015 and 2023, followed by the percentage of flights departing on time in 2015 and 2023. Northgate: 45, 52, 72%, 65%. Eastfield: 20, 38, 80%, 78%. Southport: 33, 30, 68%, 82%. Westbury: 8, 14, 90%, 88%. Three airports became busier while Southport lost passengers; only Southport improved its punctuality.',
    chartData: {
      kind: 'table',
      columns: ['Airport', 'Passengers 2015 (million)', 'Passengers 2023 (million)', 'On time 2015 (%)', 'On time 2023 (%)'],
      rows: [
        ['Northgate', 45, 52, 72, 65],
        ['Eastfield', 20, 38, 80, 78],
        ['Southport', 33, 30, 68, 82],
        ['Westbury', 8, 14, 90, 88],
      ],
    },
    minWords: 150,
    timeMinutes: 20,
    sampleAnswers: [
      {
        band: 4.5,
        text: `The table show four airport in 2015 and 2023, the passengers and on time flights.

Northgate airport have 45 million passengers in 2015 and 52 million in 2023. It is the most. On time is 72% and then 65%.

Eastfield have 20 million and 38 million passengers. On time is 80% and 78%.

Southport have 33 million and 30 million. It is go down. But on time is better, from 68% to 82%.

Westbury have only 8 million and 14 million passengers. It is small airport. But on time is 90% and 88%, very good.

So the airport is different in passengers and time.`,
        explanation: 'Around Band 4.5: figures are reported correctly, but each airport is treated in isolation and the final sentence says almost nothing as an overview. Frequent errors ("four airport", "Northgate airport have", "It is go down") and unclear phrases such as "On time is 72%" affect communication.',
      },
      {
        band: 6,
        text: `The table gives information about the number of passengers and the percentage of on-time flights at four airports in 2015 and 2023.

Overall, the number of passengers increased at three airports, but fell at Southport. However, Southport was the only airport where punctuality improved.

Northgate was the busiest airport in both years. Its passenger numbers rose from 45 million to 52 million, but the percentage of flights on time dropped from 72% to 65%. Eastfield's passengers increased a lot, from 20 million to 38 million, and its on-time rate went down slightly from 80% to 78%.

At Southport, passenger numbers decreased from 33 million to 30 million, while the on-time figure rose significantly from 68% to 82%. Westbury was the smallest airport, with 8 million passengers in 2015 and 14 million in 2023. It had the best punctuality, although it fell a little from 90% to 88%.`,
        explanation: 'Around Band 6: a relevant overview and accurate coverage of all four airports make the message easy to follow. The structure moves airport by airport, so comparisons between them are limited, and the language of change is fairly basic.',
      },
      {
        band: 7.5,
        text: `The table compares passenger traffic and departure punctuality at four international airports in 2015 and 2023.

Overall, all the airports except Southport grew busier. Southport was also the exception with regard to punctuality, being the only one to improve.

Northgate handled the most passengers in both years, with its total rising from 45 to 52 million. This was accompanied by a fall in the share of on-time departures from 72% to 65%, the worst figure of any airport in 2023. Eastfield, meanwhile, recorded the largest growth, almost doubling from 20 to 38 million and overtaking Southport, although its punctuality slipped only slightly, from 80% to 78%.

Southport's passenger numbers declined from 33 to 30 million, but its performance improved dramatically: having been the least punctual airport at 68%, it reached 82% eight years later. Westbury remained by far the smallest, despite expanding from 8 to 14 million passengers, and continued to be the most reliable, with close to nine in ten flights leaving on time.`,
        explanation: 'Around Band 7.5: the overview links the two measures neatly, and the body highlights rankings and changes of position, not just figures. Cohesion is good and the grammar is accurate, though a few sentences are long enough to slow the reader slightly.',
      },
    ],
  },
  {
    id: 'w1-table-a11',
    task: 1,
    category: 'table',
    prompt: 'The table below shows the value of one country’s trade in goods with five of its trading partners in 2022. Summarise the information by selecting and reporting the main features, and make comparisons where relevant.',
    dataDescription: 'Exports to and imports from each partner in billions of US dollars, with the trade balance (exports minus imports). China: 40, 95, -55. United States: 85, 20, +65. Japan: 24, 26, -2. Germany: 18, 8, +10. South Korea: 15, 45, -30. The United States was the largest export market and China the largest source of imports; the country had a surplus with the United States and Germany and a deficit with the other three.',
    chartData: {
      kind: 'table',
      columns: ['Partner (US$ billion)', 'Exports', 'Imports', 'Balance'],
      rows: [
        ['China', 40, 95, -55],
        ['United States', 85, 20, 65],
        ['Japan', 24, 26, -2],
        ['Germany', 18, 8, 10],
        ['South Korea', 15, 45, -30],
      ],
    },
    minWords: 150,
    timeMinutes: 20,
    sampleAnswers: [
      {
        band: 5,
        text: `The table shows export and import of one country with five partners in 2022.

Overall, the country sell the most to United States and buy the most from China.

For export, United States is 85 billion, China is 40, Japan is 24, Germany is 18 and South Korea is 15 billion.

For import, China is very big with 95 billion. South Korea is 45, Japan is 26, United States is 20 and Germany is only 8 billion.

The balance with United States is 65 and Germany is 10, they are positive. China is -55, South Korea is -30 and Japan is -2, they are negative. It means the country lose money with these three countries.`,
        explanation: 'Around Band 5: the overview identifies the two biggest relationships and the data is correct, but the body is largely a sequence of numbers. Errors such as "the country sell" recur, and "lose money" shows a misunderstanding of what a trade deficit means.',
      },
      {
        band: 6.5,
        text: `The table shows the value of exports and imports between one country and five trading partners in 2022, as well as the trade balance with each of them.

Overall, the United States was the biggest market for the country's goods, while China was its biggest supplier. The country had a trade surplus with two partners and a deficit with three.

Exports to the United States were worth 85 billion dollars, but imports were only 20 billion, giving a surplus of 65 billion. There was also a surplus of 10 billion with Germany, with exports of 18 billion and imports of 8 billion.

In contrast, the country imported 95 billion dollars of goods from China and exported only 40 billion, so the deficit was 55 billion. It also imported much more from South Korea (45 billion) than it exported there (15 billion). Trade with Japan was almost balanced, with 24 billion in exports and 26 billion in imports.`,
        explanation: 'Around Band 6.5: grouping partners by surplus and deficit is effective, the overview is clear and topic vocabulary is used correctly. Sentence structures are somewhat repetitive and there is little comparison across partners beyond the main pattern.',
      },
      {
        band: 8,
        text: `The table summarises one country's trade in goods with five partners in 2022, showing exports, imports and the resulting balance.

Overall, the United States was by far the most important export destination and China the dominant supplier. Surpluses with two partners were offset by deficits with the other three.

The relationship with the United States was strikingly one-sided in the country's favour: it sold 85 billion dollars of goods there, more than double the figure for any other market, while buying only 20 billion, leaving a surplus of 65 billion. Germany, though a much smaller partner, also yielded a surplus, of 10 billion.

China presented the reverse picture. Imports from it reached 95 billion dollars against exports of 40 billion, producing the largest deficit, at 55 billion. South Korea followed a similar pattern on a smaller scale, with imports three times as large as exports and a gap of 30 billion. Trade with Japan, by comparison, was nearly in equilibrium, the shortfall amounting to just 2 billion. Across all five partners, the country imported 12 billion more than it exported.`,
        explanation: 'Around Band 8: information is organised around the balance of each relationship and finishes with a well-calculated total. Phrases such as "strikingly one-sided", "yielded a surplus" and "nearly in equilibrium" show a wide and precise range, with accurate complex grammar.',
      },
    ],
  },
];

export default items;
