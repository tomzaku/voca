import type { IeltsWritingQuestion } from '../../ieltsWriting';

const items: IeltsWritingQuestion[] = [
  {
    id: 'w1-line-a01',
    task: 1,
    category: 'line-graph',
    prompt: 'The line graph below shows the number of passenger journeys made by bus, metro and suburban train in one city between 1995 and 2020. Summarise the information by selecting and reporting the main features, and make comparisons where relevant.',
    dataDescription: 'Annual passenger journeys (millions) in 1995, 2000, 2005, 2010, 2015 and 2020. Bus: 310, 290, 260, 230, 220, 140. Metro: 90, 130, 180, 250, 340, 260. Suburban train: 120, 125, 135, 130, 140, 80.',
    chartData: {
      kind: 'line',
      xLabels: ['1995', '2000', '2005', '2010', '2015', '2020'],
      unit: 'million journeys',
      series: [
        { name: 'Bus', values: [310, 290, 260, 230, 220, 140] },
        { name: 'Metro', values: [90, 130, 180, 250, 340, 260] },
        { name: 'Suburban train', values: [120, 125, 135, 130, 140, 80] },
      ],
    },
    minWords: 150,
    timeMinutes: 20,
    sampleAnswers: [
      {
        band: 5,
        text: `The line graph show how many journeys people did by bus, metro and train in a city from 1995 to 2020.

In 1995, bus was the most popular with 310 million journeys. Train was 120 million and metro only 90 million. After that bus go down every year. In 2000 it is 290 million, in 2005 it is 260 million, and in 2010 it is 230 million. In 2020 it is just 140 million.

Metro is different. It increase a lot, from 90 million to 130 million in 2000, then 180 million in 2005 and 250 million in 2010. In 2015 it have 340 million journeys. But in 2020 it decrease to 260 million.

Train was not change much. It was about 120 to 140 million, and in 2020 it fall to 80 million.

In conclusion, people use metro more and use bus less.`,
        explanation: 'This is about Band 5: all three lines are covered with accurate figures, but the writer mostly lists them year by year and offers only a very brief closing comment instead of a clear overview. Tense control is weak ("The line graph show", "bus go down", "Train was not change") and the vocabulary for trends is limited to "go down", "increase" and "decrease".',
      },
      {
        band: 6.5,
        text: `The line graph illustrates the number of journeys made on three types of public transport in a city from 1995 to 2020.

Overall, bus use declined throughout the period, while metro use rose considerably until 2015. Suburban trains were relatively stable, and all three forms of transport had fewer passengers in 2020 than in 2015.

In 1995, buses were by far the most popular, with 310 million journeys, compared with 120 million for suburban trains and 90 million for the metro. Bus journeys then fell gradually to 220 million in 2015, before dropping sharply to 140 million in 2020.

In contrast, the metro grew steadily, reaching 250 million journeys in 2010 and overtaking the bus for the first time. It continued to increase to a peak of 340 million in 2015, but then fell to 260 million.

Meanwhile, suburban train journeys changed very little, fluctuating between 120 and 140 million until 2015. After that, the figure decreased to 80 million in 2020.`,
        explanation: 'A solid Band 6.5: there is a clear overview, the data are logically grouped and the comparisons are accurate. The language is mostly correct but predictable ("fell", "grew steadily", "changed very little"), and the report describes each mode in turn without drawing much of a connection between the bus decline and the metro rise.',
      },
      {
        band: 8,
        text: `The line graph compares annual passenger journeys on a city's buses, metro and suburban trains over the 25 years from 1995 to 2020.

Overall, the metro displaced the bus as the city's principal means of public transport, while suburban rail remained a comparatively minor and largely static option. All three, however, suffered a marked fall in the final five years.

At the start of the period, buses dominated, carrying 310 million passengers, more than the metro (90 million) and the trains (120 million) combined. Their ridership then slid steadily to 220 million by 2015. The metro moved in precisely the opposite direction, expanding almost fourfold to 340 million over the same twenty years and moving ahead of the bus by 2010, when the figures stood at 250 and 230 million respectively.

Rail journeys, by contrast, hovered between 120 and 140 million until 2015. The subsequent downturn affected every mode: bus and metro use each shrank by 80 million, to 140 and 260 million, while train journeys dropped by 60 million to just 80 million.`,
        explanation: 'This reaches Band 8 because the overview captures the central story (the metro replacing the bus) and the figures are selected to support it rather than listed. Precise and varied language ("displaced", "moved in precisely the opposite direction", "almost fourfold") and well-controlled complex sentences make the comparisons easy to follow.',
      },
    ],
  },
  {
    id: 'w1-line-a02',
    task: 1,
    category: 'line-graph',
    prompt: 'The line graph below shows the value of three agricultural exports from a Southeast Asian country between 2010 and 2022. Summarise the information by selecting and reporting the main features, and make comparisons where relevant.',
    dataDescription: 'Export value (billion US dollars) in 2010, 2013, 2016, 2019 and 2022. Coffee: 1.8, 2.7, 3.3, 2.9, 4.1. Rice: 3.2, 2.9, 2.2, 2.8, 3.5. Fruit and vegetables: 0.5, 1.1, 2.5, 3.7, 3.4.',
    chartData: {
      kind: 'line',
      xLabels: ['2010', '2013', '2016', '2019', '2022'],
      unit: 'billion US$',
      series: [
        { name: 'Coffee', values: [1.8, 2.7, 3.3, 2.9, 4.1] },
        { name: 'Rice', values: [3.2, 2.9, 2.2, 2.8, 3.5] },
        { name: 'Fruit and vegetables', values: [0.5, 1.1, 2.5, 3.7, 3.4] },
      ],
    },
    minWords: 150,
    timeMinutes: 20,
    sampleAnswers: [
      {
        band: 4.5,
        text: `This graph is about export of coffee, rice and fruit and vegetables in one country in Asia, from 2010 until 2022.

Coffee in 2010 is 1.8 billion dollar. It up to 2.7 in 2013 and 3.3 in 2016. Then it down a little to 2.9 and in 2022 it up again to 4.1 billion.

Rice is the biggest in 2010, it is 3.2 billion. But it decrease to 2.2 in 2016. After it increase to 3.5 billion.

Fruit and vegetables is very small in first year, only 0.5 billion. It grow very fast and in 2019 it is 3.7 billion, is the most high. In 2022 it is 3.4.

So we can see all three product are more than before and the country earn more money from them.`,
        explanation: 'This sits at Band 4.5-5: the main figures are reported and a simple final sentence gives a general point, but comparisons between the products are scarce. Frequent errors such as "It up to", "it down a little" and "is the most high" show that basic verb and comparative forms are not yet under control, and the response is short.',
      },
      {
        band: 6,
        text: `The line graph shows how much money a Southeast Asian country earned from exporting coffee, rice, and fruit and vegetables between 2010 and 2022.

Overall, the export value of all three products was higher in 2022 than in 2010. Fruit and vegetables had the biggest increase.

In 2010, rice was the largest export, at 3.2 billion dollars, while coffee was 1.8 billion and fruit and vegetables only 0.5 billion. Rice then declined to 2.9 billion in 2013 and 2.2 billion in 2016. However, it recovered to 2.8 billion in 2019 and reached 3.5 billion in 2022.

Coffee increased to 2.7 billion in 2013 and 3.3 billion in 2016. After a slight fall to 2.9 billion in 2019, it rose to 4.1 billion in 2022, which was the highest figure.

Fruit and vegetables increased quickly to 1.1 billion in 2013, 2.5 billion in 2016 and 3.7 billion in 2019. In the last period, it decreased a little to 3.4 billion dollars.`,
        explanation: 'About Band 6: the overview is present and the data are accurate and clearly organised by product. However, it reports nearly every single figure in sequence, comparisons across products are limited after the opening, and verbs like "increased" and "decreased" are repeated.',
      },
      {
        band: 7.5,
        text: `The line graph illustrates the earnings from three farm exports of a Southeast Asian nation over the period from 2010 to 2022.

Overall, all three commodities grew in value, though by very different margins. The most dramatic change was in fruit and vegetables, which went from a marginal export to one rivalling the two traditional crops.

In 2010, rice led with 3.2 billion US dollars, well ahead of coffee at 1.8 billion and fruit and vegetables at a mere 0.5 billion. Over the following six years, the rankings were turned on their head. Rice revenue fell steadily to 2.2 billion, whereas coffee climbed to 3.3 billion and fruit and vegetables surged fivefold to 2.5 billion, overtaking rice.

Thereafter, fruit and vegetables continued their ascent to a high of 3.7 billion in 2019, briefly becoming the most lucrative of the three, before easing to 3.4 billion. Coffee, after a temporary dip to 2.9 billion, rebounded to finish on top at 4.1 billion, while rice recovered to 3.5 billion, narrowly exceeding its starting level.`,
        explanation: 'This is a Band 7.5 response: the overview is clear, and the paragraphs are organised around changes in ranking, so the three lines are constantly compared. Vocabulary is flexible ("marginal export", "surged fivefold", "lucrative"), with only slightly informal or clichéd phrasing such as "turned on their head" holding it back from the very top.',
      },
    ],
  },
  {
    id: 'w1-line-a03',
    task: 1,
    category: 'line-graph',
    prompt: 'The line graph below shows the number of international students from three regions enrolled at a particular university between 2004 and 2024. Summarise the information by selecting and reporting the main features, and make comparisons where relevant.',
    dataDescription: 'Enrolled international students in 2004, 2009, 2014, 2019 and 2024. Asia: 800, 1400, 2300, 3100, 3400. Europe: 1500, 1600, 1550, 1700, 1100. Africa: 200, 300, 500, 700, 1200.',
    chartData: {
      kind: 'line',
      xLabels: ['2004', '2009', '2014', '2019', '2024'],
      unit: 'students',
      series: [
        { name: 'Asia', values: [800, 1400, 2300, 3100, 3400] },
        { name: 'Europe', values: [1500, 1600, 1550, 1700, 1100] },
        { name: 'Africa', values: [200, 300, 500, 700, 1200] },
      ],
    },
    minWords: 150,
    timeMinutes: 20,
    sampleAnswers: [
      {
        band: 5,
        text: `The line graph give information about international students in a university from Asia, Europe and Africa between 2004 and 2024.

In 2004, the Europe students were the most, there were 1500. Asia had 800 students and Africa had only 200 students. In 2009, Asia students increased to 1400, Europe to 1600 and Africa to 300.

After that, Asian students growed very quickly. They were 2300 in 2014, 3100 in 2019 and 3400 in 2024. African students also increased, to 500, 700 and then 1200. European students were 1550 in 2014 and 1700 in 2019, but in 2024 they dropped to 1100.

Overall, students from Asia and Africa become more and more, but students from Europe become less at the end of period.`,
        explanation: 'Around Band 5: every figure is transferred correctly and there is a basic overview, but the report is mainly a mechanical list with little real comparison. Errors such as "give information", "growed" and "become more and more" are noticeable, although the meaning stays clear.',
      },
      {
        band: 6.5,
        text: `The line graph compares the numbers of students from Asia, Europe and Africa who studied at one university from 2004 to 2024.

Overall, the number of Asian and African students increased significantly, while the European figure fell in the final years. Asia became the largest source of students.

In 2004, Europe provided the most students, with 1,500, followed by Asia with 800 and Africa with just 200. By 2009, the Asian total had risen to 1,400, which was close to the European figure of 1,600. Asian enrolments then continued to climb rapidly, reaching 2,300 in 2014 and 3,100 in 2019, before growing more slowly to 3,400 in 2024.

European numbers remained fairly steady at around 1,500 to 1,700 until 2019, but then decreased to 1,100. On the other hand, African student numbers rose gradually to 700 in 2019 and then jumped to 1,200 in 2024, overtaking Europe.`,
        explanation: 'A Band 6.5 answer: the overview is sensible, key figures are selected and there are some useful comparisons. The phrasing is accurate but fairly safe, and "overtaking Europe" points to the right idea without stating the figures that show how narrow the margin was.',
      },
      {
        band: 8,
        text: `The graph charts changes in the enrolment of Asian, European and African students at one university over a twenty-year period beginning in 2004.

Overall, the composition of the international student body was transformed: Asia replaced Europe as by far the biggest contributor, and Africa, initially a very small source, finished narrowly in second place.

In 2004, the 1,500 Europeans easily outnumbered both their Asian counterparts (800) and the mere 200 students from Africa. Asian recruitment, however, expanded with remarkable speed, moving ahead of Europe by 2014, when it stood at 2,300, and going on to reach 3,400 in 2024, although growth had clearly begun to slow in the last five years.

The European figure, meanwhile, was essentially flat, ranging between 1,500 and 1,700 for fifteen years before slumping to 1,100. African numbers followed the reverse pattern at the end of the period: having crept up to 700 by 2019, they rose sharply to 1,200, a sixfold increase on the original total that left them 100 ahead of Europe.`,
        explanation: 'This merits Band 8: the overview identifies the shift in composition, and every detail is chosen to illustrate it. Sophisticated but natural phrasing ("Asian recruitment expanded with remarkable speed", "followed the reverse pattern") and precise observations such as the slowing growth show strong command of both data and language.',
      },
    ],
  },
  {
    id: 'w1-line-a04',
    task: 1,
    category: 'line-graph',
    prompt: 'The line graph below shows the average price of a litre of three types of vehicle fuel in one country between 2008 and 2023. Summarise the information by selecting and reporting the main features, and make comparisons where relevant.',
    dataDescription: 'Average price per litre (US dollars) in 2008, 2011, 2014, 2017, 2020 and 2023. Petrol: 1.20, 1.45, 1.50, 1.15, 1.00, 1.60. Diesel: 1.10, 1.30, 1.35, 1.00, 0.90, 1.65. Liquefied petroleum gas (LPG): 0.60, 0.70, 0.75, 0.60, 0.55, 0.80.',
    chartData: {
      kind: 'line',
      xLabels: ['2008', '2011', '2014', '2017', '2020', '2023'],
      unit: 'US$ per litre',
      series: [
        { name: 'Petrol', values: [1.2, 1.45, 1.5, 1.15, 1.0, 1.6] },
        { name: 'Diesel', values: [1.1, 1.3, 1.35, 1.0, 0.9, 1.65] },
        { name: 'LPG', values: [0.6, 0.7, 0.75, 0.6, 0.55, 0.8] },
      ],
    },
    minWords: 150,
    timeMinutes: 20,
    sampleAnswers: [
      {
        band: 4.5,
        text: `The graph shows the price of petrol, diesel and LPG from 2008 to 2023.

Petrol price was 1.20 dollar in 2008 and it was increase to 1.45 in 2011 and 1.50 in 2014. Then it was decrease to 1.15 and 1.00 in 2020. In 2023 it was increase again to 1.60.

Diesel was 1.10 in 2008. It was also increase until 2014 with 1.35. In 2020 it was 0.90 and in 2023 it was very expensive, 1.65.

LPG was the cheap one. It was 0.60 at first, and 0.75 in 2014, and 0.80 in 2023. It not change so much.

All the fuels have same trend, they go up, go down and go up.`,
        explanation: 'About Band 4.5: the general pattern is noticed in the last line and most figures are correct, but the report is short of 150 words and barely compares the fuels. The repeated error "was increase / was decrease" and phrases like "It not change" severely limit the grammatical score.',
      },
      {
        band: 6.5,
        text: `The line graph gives information about the average cost of one litre of petrol, diesel and LPG in a country between 2008 and 2023.

Overall, the three fuels followed a similar pattern, rising until 2014, falling until 2020 and then increasing sharply. LPG was always much cheaper than the other two.

In 2008, a litre of petrol cost 1.20 dollars, which was slightly more than diesel at 1.10 dollars, while LPG was only 0.60 dollars. By 2014, the prices had risen to 1.50, 1.35 and 0.75 dollars respectively.

After this, all of them became cheaper. In 2020, petrol was 1.00 dollar and diesel was 0.90 dollars, and LPG fell to 0.55 dollars.

The final three years saw a big increase. Diesel jumped to 1.65 dollars and became the most expensive fuel, just above petrol at 1.60 dollars. LPG also rose, but only to 0.80 dollars.`,
        explanation: 'Band 6.5: the overview is accurate and the chronological grouping works well, with diesel overtaking petrol correctly picked out. Language is clear but repetitive in places ("rose", "increase", "dollars"), and there is little description of how large the gaps or changes were.',
      },
      {
        band: 8,
        text: `The line graph tracks the average pump price of three vehicle fuels, petrol, diesel and liquefied petroleum gas (LPG), in one country from 2008 to 2023.

Overall, the three prices moved broadly in tandem, with a rise, a prolonged fall and a steep rebound. LPG remained by some distance the cheapest and least volatile, whereas diesel ended the period having overtaken petrol.

Between 2008 and 2014, petrol climbed from 1.20 to 1.50 dollars per litre, and diesel, consistently a little cheaper, went from 1.10 to 1.35 dollars. Over the same span, LPG edged up from 0.60 to 0.75 dollars, roughly half the price of petrol.

All three then declined, reaching their lowest points in 2020 at 1.00, 0.90 and 0.55 dollars respectively. The recovery that followed was dramatic, particularly for diesel, which surged by 0.75 dollars to 1.65, narrowly exceeding petrol at 1.60. LPG, by comparison, gained only 0.25 dollars, finishing at 0.80.`,
        explanation: 'A Band 8 report: it synthesises the shared pattern in the overview and then compares the fuels within each time phase instead of describing them one by one. Expressions such as "in tandem", "by some distance" and "edged up" are used accurately, and the calculated changes add useful insight without speculation.',
      },
    ],
  },
  {
    id: 'w1-line-a05',
    task: 1,
    category: 'line-graph',
    prompt: 'The line graph below shows the unemployment rate among people with three different levels of education in one country between 2007 and 2022. Summarise the information by selecting and reporting the main features, and make comparisons where relevant.',
    dataDescription: 'Unemployment rate (%) in 2007, 2010, 2013, 2016, 2019 and 2022. No secondary school qualification: 9, 15, 17, 13, 10, 11. Secondary school qualification: 6, 10, 11, 8, 6, 5. University degree: 3, 5, 6, 4, 3, 3.',
    chartData: {
      kind: 'line',
      xLabels: ['2007', '2010', '2013', '2016', '2019', '2022'],
      unit: '%',
      series: [
        { name: 'No secondary qualification', values: [9, 15, 17, 13, 10, 11] },
        { name: 'Secondary qualification', values: [6, 10, 11, 8, 6, 5] },
        { name: 'University degree', values: [3, 5, 6, 4, 3, 3] },
      ],
    },
    minWords: 150,
    timeMinutes: 20,
    sampleAnswers: [
      {
        band: 5,
        text: `The line graph shows percentage of unemployment people with different education from 2007 to 2022.

People who have no secondary qualification always had the most high unemployment. In 2007 it was 9%, then it rised to 15% in 2010 and 17% in 2013. After that it reduced to 13% and 10%, and in 2022 it was 11%.

People with secondary qualification was 6% in 2007. It increased to 11% in 2013 and then went down to 5% in 2022.

The people who have university degree were the lowest. Their number was 3% at the start, 6% in 2013 and 3% at the end.

In general, if you study more you can find job easier. All three lines went up in first six years and after that they went down.`,
        explanation: 'Band 5: the writer notices the ranking and the common rise and fall, which gives a basic overview, but the detail is thin and comparisons are rarely quantified. There are errors in word form and agreement ("unemployment people", "most high", "rised", "People with secondary qualification was").',
      },
      {
        band: 6,
        text: `The line graph compares the unemployment rates of three groups of people according to their education level between 2007 and 2022.

Overall, unemployment rose in all groups until 2013 and then decreased. People without a secondary qualification had the highest rate throughout the period.

In 2007, the rate for people with no secondary qualification was 9%, compared with 6% for those with a secondary qualification and 3% for university graduates. In 2013, these figures reached their peaks at 17%, 11% and 6% respectively.

After 2013, the rates began to fall. For the lowest educated group, it dropped to 13% in 2016 and 10% in 2019, but it increased slightly to 11% in 2022. The rate of the middle group decreased to 8% in 2016, 6% in 2019 and 5% in 2022. Graduates' unemployment went down to 4% and then stayed at 3% in the last two years shown.`,
        explanation: 'A Band 6 response: it has a clear overview and accurate data arranged in a logical order. It stays at this level because the second half becomes a list of figures, and phrases such as "the rate of the middle group" and "the lowest educated group" are somewhat awkward.',
      },
      {
        band: 7.5,
        text: `The graph illustrates how joblessness varied with educational attainment in one country from 2007 to 2022.

Overall, the more highly educated people were, the less likely they were to be out of work. Although all three groups followed a similar rise and fall, the swings were far more pronounced for those with the fewest qualifications.

In 2007, 9% of people lacking a secondary qualification were unemployed, three times the figure for degree holders (3%), with school leavers in between at 6%. By 2013, each rate had climbed to its peak. That of the least qualified had soared to 17%, while the other two groups recorded 11% and 6% respectively.

The following years brought a gradual recovery. By 2019, unemployment among both the more educated groups had returned to its initial level, and it stood at 5% and 3% in 2022. The least qualified fared worse: their rate only fell as far as 10% before creeping back up to 11%, leaving it above where it had begun.`,
        explanation: 'Band 7.5: the overview draws out both the ranking and the difference in volatility, which is a genuine main feature. Comparisons are well chosen ("three times the figure", "above where it had begun"), with only occasional looseness such as calling the secondary-qualified group "school leavers".',
      },
    ],
  },
  {
    id: 'w1-line-a06',
    task: 1,
    category: 'line-graph',
    prompt: 'The line graph below shows the number of students graduating in four subject areas from universities in one country between 2002 and 2022. Summarise the information by selecting and reporting the main features, and make comparisons where relevant.',
    dataDescription: 'Graduates (thousands) in 2002, 2007, 2012, 2017 and 2022. Business: 40, 55, 70, 80, 85. Engineering: 30, 34, 42, 55, 68. Information technology: 10, 18, 22, 40, 75. Humanities: 35, 38, 36, 28, 22.',
    chartData: {
      kind: 'line',
      xLabels: ['2002', '2007', '2012', '2017', '2022'],
      unit: 'thousand graduates',
      series: [
        { name: 'Business', values: [40, 55, 70, 80, 85] },
        { name: 'Engineering', values: [30, 34, 42, 55, 68] },
        { name: 'Information technology', values: [10, 18, 22, 40, 75] },
        { name: 'Humanities', values: [35, 38, 36, 28, 22] },
      ],
    },
    minWords: 150,
    timeMinutes: 20,
    sampleAnswers: [
      {
        band: 4.5,
        text: `The chart show the graduate students of four subject from 2002 to 2022 in a country.

Business is always the top. It have 40 thousand in 2002 and 85 thousand in 2022. It is increase every years.

Engineering also increase, from 30 thousand to 68 thousand. IT is the smallest in 2002 with only 10 thousand, but after it become very big, 75 thousand in 2022. In 2017 it was 40 thousand.

Humanities is different with other subjects. It was 35 thousand, then 38 thousand, then 36, 28 and finally 22 thousand. So it go down.

I think IT increase the most because nowadays technology is very important and many student want to get good job with high salary.`,
        explanation: 'This is Band 4.5: figures for all four subjects appear, but there is no clear overview and the final paragraph adds a personal opinion that a Task 1 report should not include. Errors such as "It have", "It is increase every years" and "different with" occur in most sentences.',
      },
      {
        band: 6.5,
        text: `The line graph shows how many students graduated in business, engineering, information technology and humanities between 2002 and 2022.

Overall, graduate numbers rose in business, engineering and IT, with IT growing the fastest. Humanities was the only subject to decline.

In 2002, business was the most popular area, with 40,000 graduates, followed by humanities with 35,000 and engineering with 30,000. IT had only 10,000 graduates. Business numbers then increased steadily to 70,000 in 2012 and 85,000 in 2022, so it remained in first place for the whole period.

Engineering grew slowly at first, reaching 42,000 in 2012, and then more quickly to 68,000 in 2022. IT followed a similar trend until 2012, when it had 22,000 graduates, but it then increased dramatically to 75,000, passing engineering.

In contrast, humanities rose slightly to 38,000 in 2007 before falling to 22,000 in 2022, the lowest of the four subjects.`,
        explanation: 'A good Band 6.5: the overview is clear, the data selection is sensible and the contrast with humanities is well handled. Cohesion relies on basic linkers and a few constructions are repeated, while the claim that IT "followed a similar trend" to engineering is only loosely supported.',
      },
      {
        band: 8,
        text: `The line graph compares the output of university graduates in four disciplines in one country over two decades from 2002.

Overall, three of the four fields expanded substantially, information technology most spectacularly of all, whereas the humanities contracted and slipped from second place to last.

Business was the leading discipline throughout. Its graduate numbers more than doubled, from 40,000 to 85,000, although the pace of increase eased noticeably after 2012. Engineering showed the opposite tendency: modest early growth, from 30,000 to 42,000 in the first ten years, gave way to a steeper climb to 68,000 by the end.

IT, the smallest field in 2002 with just 10,000 graduates, rose gently to 22,000 by 2012 before taking off. It more than tripled in the final decade to reach 75,000, overtaking engineering and closing to within 10,000 of business. The humanities, meanwhile, peaked at 38,000 in 2007 and thereafter declined continuously, ending at 22,000, less than a third of the IT total.`,
        explanation: 'Band 8: the overview is concise and informative, and the body paragraphs highlight contrasting growth patterns, not just values. The language for proportion and change ("more than tripled", "closing to within 10,000", "gave way to") is precise and varied, with no distracting errors.',
      },
    ],
  },
];

export default items;
