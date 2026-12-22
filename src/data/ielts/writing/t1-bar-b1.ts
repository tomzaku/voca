import type { IeltsWritingQuestion } from '../../ieltsWriting';

const items: IeltsWritingQuestion[] = [
  {
    id: 'w1-bar-b01',
    task: 1,
    category: 'bar-chart',
    prompt: 'The bar chart below shows the percentage of adults who smoked in five countries in 1995 and in 2020. Summarise the information by selecting and reporting the main features, and make comparisons where relevant.',
    dataDescription: 'In 1995, the share of adults who smoked was highest in Greece at 45%, followed by Japan at 36%, France at 33%, Australia at 27% and Sweden at 22%. By 2020, the figure had fallen in all five countries: Greece 34%, France 31%, Japan 17%, Australia 13% and Sweden 10%. Japan recorded the largest drop (19 points) and France the smallest (2 points).',
    chartData: {
      kind: 'bar',
      categories: ['Greece', 'Japan', 'France', 'Australia', 'Sweden'],
      unit: '% of adults',
      series: [
        { name: '1995', values: [45, 36, 33, 27, 22] },
        { name: '2020', values: [34, 17, 31, 13, 10] },
      ],
    },
    minWords: 150,
    timeMinutes: 20,
    sampleAnswers: [
      {
        band: 5,
        text: `The bar chart show the percentage of adult who smoke in five country in 1995 and 2020.

In 1995, Greece has the most smoker with 45%. Japan is 36% and France is 33%. Australia is 27% and Sweden is the lowest, it is 22%.

In 2020, all country have less smoker than before. Greece still is the highest with 34%. France is 31%, it decrease only a little. Japan decrease very much from 36% to 17%. Australia is 13% and Sweden is 10%.

In conclusion, the people smoke less in 2020. I think this is good for their health because smoking is very danger. Government should continue to stop smoking.`,
        explanation: 'Around Band 5: the figures are accurate and the general fall is noticed, but the report mostly lists numbers country by country with few real comparisons. Errors are frequent ("five country", "less smoker", "very danger", present tense for 1995), it is short of 150 words, and the closing opinion about health and government does not belong in Task 1.',
      },
      {
        band: 6.5,
        text: `The bar chart compares the proportion of adult smokers in five countries in two years, 1995 and 2020.

Overall, smoking became less common in all five countries over this period. Greece had the highest percentage of smokers in both years, while Sweden had the lowest.

In 1995, 45% of Greek adults smoked, which was much higher than the figure for Japan, at 36%, and France, at 33%. Australia and Sweden had lower figures, at 27% and 22% respectively.

By 2020, the percentage in Greece had decreased to 34%. The most significant change was in Japan, where the figure fell by more than half, from 36% to 17%. Australia also saw a large fall, from 27% to 13%, and Sweden dropped from 22% to 10%. In contrast, France only declined slightly, from 33% to 31%, so it moved from third place to second place. Overall, the gap between Greece and Sweden was still large, at 24 percentage points in 2020.`,
        explanation: 'A solid Band 6.5: there is a clear overview, every figure is correct and the contrast between Japan and France is well chosen. The language is accurate but safe, relying on a small set of verbs ("decreased", "fell", "dropped") and simple "from X to Y" structures, which keeps it below Band 7.5.',
      },
      {
        band: 8,
        text: `The chart illustrates how the prevalence of smoking among adults changed in five nations between 1995 and 2020.

Overall, the habit declined everywhere, although at very different speeds. Greece remained the country with the largest proportion of smokers and Sweden the one with the smallest, while France, having barely changed, climbed from the middle of the ranking to second place.

In 1995, smoking was most widespread in Greece, where 45% of adults smoked, well ahead of Japan (36%) and France (33%). The corresponding figures for Australia and Sweden were considerably lower, at 27% and 22%.

Twenty-five years later, Japan had achieved the most dramatic reduction, its rate plunging by 19 percentage points to just 17%. Australia and Sweden also made impressive progress, each more than halving their figures, to 13% and 10% respectively. Greece recorded a more moderate fall of 11 points, leaving about a third of its adults still smoking. France, by contrast, saw only a marginal decrease of 2 points, to 31%, meaning that its rate was by then roughly three times that of Sweden.`,
        explanation: 'A Band 8 response: the overview goes beyond "all fell" to capture the different speeds and the change in ranking. Figures are grouped by size of change rather than listed, the comparisons add information ("roughly three times that of Sweden"), and the vocabulary and sentence structures are varied and precise.',
      },
    ],
  },
  {
    id: 'w1-bar-b02',
    task: 1,
    category: 'bar-chart',
    prompt: 'The bar chart below shows the percentage of four types of waste that were recycled in a European city in 2005, 2012 and 2020. Summarise the information by selecting and reporting the main features, and make comparisons where relevant.',
    dataDescription: 'Paper had the highest recycling rate in 2005 at 42%, rising to 58% in 2012 and 71% in 2020. Glass rose from 35% to 55% and then 68%. Metal went from 28% to 33% and then 46%. Plastic had the lowest rate in all three years, at 8% in 2005, 17% in 2012 and 39% in 2020.',
    chartData: {
      kind: 'bar',
      categories: ['Paper', 'Glass', 'Metal', 'Plastic'],
      unit: '% recycled',
      series: [
        { name: '2005', values: [42, 35, 28, 8] },
        { name: '2012', values: [58, 55, 33, 17] },
        { name: '2020', values: [71, 68, 46, 39] },
      ],
    },
    minWords: 150,
    timeMinutes: 20,
    sampleAnswers: [
      {
        band: 5,
        text: `The chart is about recycle of paper, glass, metal and plastic in a city in 2005, 2012 and 2020.

As you can see, all of them are increase. Paper is the best. In 2005 it was 42%, in 2012 it was 58% and in 2020 it was 71%. Glass also increase, from 35% to 55% and 68%.

Metal was 28% in 2005 and it go up to 33% in 2012. After that it is 46%. Plastic is the worst, only 8% in 2005. In 2012 it is 17% and in 2020 it is 39%.

So the people in this city recycle more and more. Paper and glass are recycled more than metal and plastic.`,
        explanation: 'Around Band 5: all the data is reported correctly and there is a basic summary at the end, but the body simply reads the chart aloud. Informal phrasing ("As you can see", "Paper is the best"), errors such as "recycle of" and "are increase", and mixed tenses limit the score; it is also well under 150 words.',
      },
      {
        band: 6,
        text: `The bar chart shows the recycling rates of four materials in a European city in 2005, 2012 and 2020.

Overall, the percentage of waste which was recycled increased for all four materials. Paper had the highest rate in every year, and plastic had the lowest rate.

In 2005, 42% of paper was recycled, compared with 35% of glass and 28% of metal. Only 8% of plastic was recycled in this year. In 2012, the figure for paper increased to 58%, and glass also increased to 55%. However, metal only increased a little to 33%, while plastic was 17%.

In 2020, paper reached 71% and glass reached 68%. The figure for metal was 46%. Plastic had a big increase from 17% to 39%, so it was more than two times higher than in 2012. However, it was still the lowest material among the four. Therefore, the difference between paper and plastic was still 32% at the end of the period.`,
        explanation: 'Band 6: there is an overview, the information is organised by year and the data is accurate. The writing is repetitive ("increased", "reached", "the figure for"), comparisons stay at a basic level, and phrases like "the lowest material" show limited control of word choice.',
      },
      {
        band: 7.5,
        text: `The chart compares the proportion of paper, glass, metal and plastic waste recycled in a European city in three separate years between 2005 and 2020.

Overall, recycling became more common for every material. Paper and glass were consistently recycled more than metal and plastic, although plastic showed the fastest rate of improvement.

In 2005, paper led with a recycling rate of 42%, followed by glass at 35% and metal at 28%, while a mere 8% of plastic was recovered. By 2012, the figure for glass had surged by 20 percentage points to 55%, almost catching up with paper at 58%. Plastic roughly doubled to 17%, whereas metal edged up by only 5 points.

The upward trend continued to 2020, when paper and glass reached 71% and 68% respectively. Metal recycling gathered pace, climbing to 46%, but the most striking change was in plastic, which jumped to 39%. This was nearly five times its 2005 level and left it only 7 points behind metal, compared with a 20-point gap at the start.`,
        explanation: 'A Band 7.5 answer with a clear overview that separates two pairs of materials and picks out plastic as the fastest improver. Data is selected and compared skilfully with a good range of verbs ("surged", "edged up", "gathered pace"); slightly more concise grouping would be needed for Band 8 or above.',
      },
    ],
  },
  {
    id: 'w1-bar-b03',
    task: 1,
    category: 'bar-chart',
    prompt: 'The bar chart below shows the number of international tourists who visited four Southeast Asian islands in 2010 and in 2019. Summarise the information by selecting and reporting the main features, and make comparisons where relevant.',
    dataDescription: 'The chart covers four islands, labelled A to D. In 2010, Island A received the most international tourists at 2.5 million, followed by Island B at 1.8 million, Island C at 0.6 million and Island D at 0.3 million. In 2019, Island A rose to 4.0 million, Island B fell to 1.5 million, Island C climbed to 2.4 million and Island D reached 0.9 million.',
    chartData: {
      kind: 'bar',
      categories: ['Island A', 'Island B', 'Island C', 'Island D'],
      unit: 'million visitors',
      series: [
        { name: '2010', values: [2.5, 1.8, 0.6, 0.3] },
        { name: '2019', values: [4.0, 1.5, 2.4, 0.9] },
      ],
    },
    minWords: 150,
    timeMinutes: 20,
    sampleAnswers: [
      {
        band: 4.5,
        text: `This chart show the tourist of four island in 2010 and 2019.

Island A have many tourist. It is 2.5 million in 2010 and 4.0 million in 2019. Island B is 1.8 million and then 1.5 million. It is go down.

Island C is 0.6 million in 2010. In 2019 it is 2.4 million, so it increase very big. Island D is small, 0.3 million and 0.9 million.

I can see that many tourist like to visit island A because maybe it is beautiful and have good beach. Island D is not popular.

In the end, the tourist are more in 2019.`,
        explanation: 'Around Band 4.5: the figures are copied correctly and one fall is noted, but there is no clear overview or comparison between the islands. It is well under length, speculates about reasons the chart does not show, and has basic errors throughout ("four island", "It is go down", "increase very big").',
      },
      {
        band: 6,
        text: `The bar chart gives information about the number of foreign tourists who visited four islands in Southeast Asia in 2010 and 2019.

Overall, three of the islands had more visitors in 2019 than in 2010, but Island B had fewer. Island A was the most popular island in both years.

In 2010, Island A had 2.5 million tourists and Island B had 1.8 million tourists. The numbers for Island C and Island D were much smaller, with 0.6 million and 0.3 million.

In 2019, the number of tourists to Island A increased to 4 million. Island C also had a big increase, from 0.6 million to 2.4 million, which means it became the second most popular island. The number for Island D went up three times to 0.9 million. On the other hand, Island B decreased slightly to 1.5 million tourists. This was 2.5 million fewer than Island A, although it was still higher than the number for Island D.`,
        explanation: 'Band 6: the overview identifies the exception and the report notes that Island C moved into second place. However, sentence patterns are repetitive, "went up three times" is inaccurate phrasing for "tripled", and the comparisons are limited, so it does not reach Band 7.',
      },
      {
        band: 7.5,
        text: `The chart compares international tourist arrivals on four Southeast Asian islands in 2010 and 2019.

Overall, visitor numbers rose on three of the four islands, the exception being Island B. While Island A remained by far the leading destination, Island C overtook Island B to take second place.

In 2010, Island A attracted 2.5 million foreign visitors, compared with 1.8 million for Island B. The other two islands were much less frequented, receiving only 0.6 million (C) and 0.3 million (D).

By 2019, arrivals on Island A had grown by 1.5 million to reach 4 million. Even more remarkable was the performance of Island C, whose figure quadrupled to 2.4 million. Island D, although still the least visited, also saw its numbers triple to 0.9 million. Island B, in contrast, lost ground, with a drop of 300,000 visitors to 1.5 million. As a result, it attracted less than half as many tourists as Island A in the final year.`,
        explanation: 'A Band 7.5 report: the overview captures both the exception and the change in ranking, and the body uses accurate multiplying language ("quadrupled", "triple", "less than half as many"). It is well organised and concise; a slightly wider range of complex structures would push it higher.',
      },
    ],
  },
  {
    id: 'w1-bar-b04',
    task: 1,
    category: 'bar-chart',
    prompt: 'The bar chart below shows the percentage of households that owned four electrical appliances in one country in 1980, 2000 and 2020. Summarise the information by selecting and reporting the main features, and make comparisons where relevant.',
    dataDescription: 'Ownership of washing machines rose from 55% of households in 1980 to 78% in 2000 and 93% in 2020. Dishwashers rose from 5% to 22% and then 51%. Microwave ovens rose from 3% to 70% and then 88%. Vacuum cleaners were the most common of the four in 1980 at 72%, rose to 89% in 2000 and slipped to 85% in 2020.',
    chartData: {
      kind: 'bar',
      categories: ['Washing machine', 'Dishwasher', 'Microwave', 'Vacuum cleaner'],
      unit: '% of households',
      series: [
        { name: '1980', values: [55, 5, 3, 72] },
        { name: '2000', values: [78, 22, 70, 89] },
        { name: '2020', values: [93, 51, 88, 85] },
      ],
    },
    minWords: 150,
    timeMinutes: 20,
    sampleAnswers: [
      {
        band: 5,
        text: `The chart shows how many percent of households have washing machine, dishwasher, microwave and vacuum cleaner in 1980, 2000 and 2020.

In 1980, vacuum cleaner was the most with 72%. Washing machine was 55%. Dishwasher and microwave were very few, only 5% and 3%.

In 2000, all of them was increased. Washing machine was 78%, dishwasher was 22%, microwave was 70% and vacuum cleaner was 89%.

In 2020, washing machine was 93%, dishwasher was 51%, microwave was 88% but vacuum cleaner was decreased to 85%.

In general, more families have these machine now, because life is more modern and people are busy.`,
        explanation: 'Around Band 5: the data is accurate and ordered by year, but it is mainly a list with almost no comparison beyond "the most" and "very few". Errors such as "how many percent", "all of them was increased" and "these machine", together with an unsupported reason at the end, limit the score.',
      },
      {
        band: 6.5,
        text: `The bar chart illustrates the proportion of households in a particular country which had four electrical appliances in 1980, 2000 and 2020.

Overall, ownership of these appliances generally increased over the forty years. The dishwasher was always less popular than the washing machine and the vacuum cleaner.

In 1980, 72% of households had a vacuum cleaner and 55% had a washing machine. By contrast, dishwashers and microwaves were very rare, at only 5% and 3% respectively.

Twenty years later, the figure for microwaves had risen dramatically to 70%. Ownership of vacuum cleaners and washing machines also grew, to 89% and 78%, while dishwashers increased to 22%.

In 2020, washing machines became the most common appliance, with 93% of households owning one. Microwaves reached 88% and dishwashers 51%. However, the percentage for vacuum cleaners fell slightly to 85%. Even so, it was still a very common appliance, and dishwashers were still owned by the fewest households.`,
        explanation: 'A good Band 6.5: the information is clearly sequenced, the figures are correct and the sharp rise of microwaves and the small fall in vacuum cleaners are noticed. The overview is rather general and the point chosen for it (about dishwashers) is not the most important one, which holds it below Band 7.',
      },
      {
        band: 8,
        text: `The chart shows changes in the ownership of four household appliances in one country at twenty-year intervals from 1980 to 2020.

Overall, the appliances became far more widespread, with microwave ovens undergoing the most spectacular growth. Dishwashers, despite a steady rise, remained the least common item at the end of the period.

In 1980, only vacuum cleaners and washing machines could be considered standard, being found in 72% and 55% of homes respectively. Dishwashers and microwaves, at 5% and 3%, were rarities.

By 2000, the picture had been transformed by the microwave, whose ownership rate had soared to 70%. Over the same period, vacuum cleaners peaked at 89%, washing machines reached 78%, and dishwashers grew to 22%.

The following two decades saw washing machines take first place, rising to 93%, while microwaves climbed to 88%, overtaking vacuum cleaners, which dipped slightly to 85%. Dishwasher ownership more than doubled, to 51%, meaning that just over half of households now had one.`,
        explanation: 'A Band 8 answer: the overview selects the two most significant features, and the body turns figures into meaning ("could be considered standard", "rarities", "just over half"). Changes in ranking are tracked accurately, and the cohesion and vocabulary are flexible without being forced.',
      },
    ],
  },
  {
    id: 'w1-bar-b05',
    task: 1,
    category: 'bar-chart',
    prompt: 'The bar chart below shows the percentage of the population aged 65 and over in four countries in 1990 and 2020, with projections for 2050. Summarise the information by selecting and reporting the main features, and make comparisons where relevant.',
    dataDescription: 'In 1990, people aged 65 and over made up 12% of the population in Japan, 15% in Italy, 5% in Vietnam and 4% in Nigeria. In 2020, the figures were Japan 29%, Italy 23%, Vietnam 8% and Nigeria 3%. By 2050 they are projected to be Japan 38%, Italy 36%, Vietnam 20% and Nigeria 4%.',
    chartData: {
      kind: 'bar',
      categories: ['Japan', 'Italy', 'Vietnam', 'Nigeria'],
      unit: '% aged 65+',
      series: [
        { name: '1990', values: [12, 15, 5, 4] },
        { name: '2020', values: [29, 23, 8, 3] },
        { name: '2050 (projected)', values: [38, 36, 20, 4] },
      ],
    },
    minWords: 150,
    timeMinutes: 20,
    sampleAnswers: [
      {
        band: 5,
        text: `The chart show the old people who are 65 and over in Japan, Italy, Vietnam and Nigeria in 1990, 2020 and 2050.

In 1990, Italy had the most old people with 15%. Japan was 12%, Vietnam was 5% and Nigeria was 4%.

In 2020, Japan increased to 29% and Italy increased to 23%. Vietnam also increased to 8%. But Nigeria decreased to 3%.

In 2050, Japan will be 38% and Italy will be 36%. Vietnam will increase very fast to 20%. Nigeria is 4%, it is almost not change.

Overall, the old population is increase in the future, especially in Japan and Italy. Nigeria is a young country.`,
        explanation: 'Around Band 5: the main figures are all there and the writer uses the future for 2050, but comparisons are minimal and "the old people" never clearly refers to a percentage of the population. Errors like "The chart show", "is increase" and "almost not change" are noticeable, and it is under 150 words.',
      },
      {
        band: 6.5,
        text: `The bar chart compares the proportion of people aged 65 or above in four countries in 1990 and 2020, and also gives predictions for 2050.

Overall, the percentage of elderly people is expected to rise significantly in Japan, Italy and Vietnam, whereas it remains very low in Nigeria. Japan and Italy have much older populations than the other two countries.

In 1990, Italy had the highest figure at 15%, followed by Japan at 12%. Vietnam and Nigeria had only 5% and 4% respectively. By 2020, the figure for Japan had more than doubled to 29%, overtaking Italy, which had 23%. There was a small increase in Vietnam to 8%, while Nigeria fell to 3%.

It is predicted that by 2050, Japan will have 38% of its population aged over 65, and Italy will be close behind with 36%. Vietnam's figure is forecast to reach 20%, but Nigeria's will only be 4%. This means that the figure for Japan will be more than nine times higher than the figure for Nigeria.`,
        explanation: 'Band 6.5: the overview is clear, the tenses for past and projected data are controlled, and Japan overtaking Italy is picked out. The language is competent but fairly plain, and the body follows the years mechanically with limited comparison in the final paragraph, so it falls short of Band 7.5.',
      },
      {
        band: 8,
        text: `The chart illustrates the share of residents aged 65 and over in Japan, Italy, Vietnam and Nigeria in 1990 and 2020, together with forecasts for 2050.

Overall, three of the four nations are ageing markedly, while Nigeria's age profile barely changes. Japan and Italy are consistently well ahead of the other two, although Vietnam is set to age rapidly in the coming decades.

In 1990, the elderly accounted for 15% of Italians and 12% of Japanese, far higher than the proportions in Vietnam (5%) and Nigeria (4%). Over the next thirty years, Japan's figure leapt to 29%, overtaking Italy's, which stood at 23%. Vietnam saw a comparatively modest rise to 8%, and Nigeria's share slipped to 3%.

By 2050, well over a third of the population in both Japan and Italy is projected to be 65 or older, at 38% and 36% respectively. The most dramatic relative change, however, is expected in Vietnam, where the proportion should rise two and a half times to 20%. Nigeria, at just 4%, will be back to its 1990 level.`,
        explanation: 'A Band 8 response: it separates ageing countries from the stable one, handles past and future forms accurately ("is set to", "is projected to be"), and compares proportions instead of listing them. The observation that Vietnam faces the largest relative change between 2020 and 2050 shows strong selection of features.',
      },
    ],
  },
];

export default items;
