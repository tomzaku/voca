import type { IeltsWritingQuestion } from '../../ieltsWriting';

const items: IeltsWritingQuestion[] = [
  {
    id: 'w1-pie-a07',
    task: 1,
    category: 'pie-chart',
    prompt: 'The two pie charts below show how freight was transported within a country in 1990 and in 2020. Summarise the information by selecting and reporting the main features, and make comparisons where relevant.',
    dataDescription: 'In 1990, rail carried 42% of freight, road 35%, inland waterways 15%, pipelines 7% and air 1%. In 2020, road carried 58%, rail 22%, inland waterways 9%, pipelines 8% and air 3%.',
    chartData: {
      kind: 'pie',
      charts: [
        { title: '1990', slices: [{ name: 'Road', value: 35 }, { name: 'Rail', value: 42 }, { name: 'Waterways', value: 15 }, { name: 'Pipelines', value: 7 }, { name: 'Air', value: 1 }] },
        { title: '2020', slices: [{ name: 'Road', value: 58 }, { name: 'Rail', value: 22 }, { name: 'Waterways', value: 9 }, { name: 'Pipelines', value: 8 }, { name: 'Air', value: 3 }] },
      ],
    },
    minWords: 150,
    timeMinutes: 20,
    sampleAnswers: [
      {
        band: 5,
        text: `The charts show how the goods were carried in a country in 1990 and 2020 by five types of transport.

In 1990, rail was the main transport with 42%. Road was 35% and waterways was 15%. Pipelines was 7% and air was only 1%.

In 2020, road became the main transport, it increased to 58%. Rail decreased to 22%, this is a big fall. Waterways also decreased to 9%. Pipelines increased a little bit to 8% and air increased to 3%. If we compare two years, only road, pipelines and air go up. Rail and waterways go down, so the companies do not use train and boat so much as before.

In overall, road transport is the most popular now, and rail is not popular like before. Air is always the smallest because it is very expensive to send the goods by plane.`,
        explanation: 'Band 5-5.5: the figures are complete and the change in the leading mode is identified. Errors such as "waterways was", "In overall" and "not popular like before" recur, and the closing reason about cost is not supported by the charts.',
      },
      {
        band: 6.5,
        text: `The pie charts compare the proportions of freight carried by five different modes of transport in a country in 1990 and 2020.

Overall, road transport took over from rail as the most important way of moving goods. Air freight was the least used method in both years.

In 1990, rail was responsible for the largest share of freight, at 42%, followed by road at 35%. Waterways carried 15% of goods, while pipelines and air accounted for only 7% and 1% respectively.

In 2020, the figure for road increased considerably to 58%, which was more than half of the total. By contrast, rail’s share fell to 22%, and waterways declined to 9%. There was a slight rise in the use of pipelines, to 8%, and air transport grew to 3%.

In summary, the country depended much more on roads in 2020 than thirty years earlier, while the role of trains and boats in carrying goods became smaller.`,
        explanation: 'Band 6.5: the response is clear, accurate and has a focused overview. Comparative language is competent but predictable, and the second body paragraph mostly lists movements without relating them to one another.',
      },
      {
        band: 8,
        text: `The charts illustrate the changing share of domestic freight handled by five transport modes in one country over a thirty-year period.

Overall, road haulage overtook rail to become overwhelmingly the principal carrier. Waterways also lost ground, whereas pipelines and air freight gained slightly but remained minor players.

In 1990, rail led the way with 42% of all goods, though road was not far behind on 35%. Together with waterways, which moved a further 15%, they handled more than nine tenths of the total.

By 2020, the picture had become far more lopsided. Road’s share had surged by 23 points to 58%, more than that of all other modes combined. Rail, meanwhile, had almost halved to 22%, and waterborne transport had fallen to 9%, only marginally ahead of pipelines at 8%. Air cargo, despite tripling from 1% to 3%, was still the smallest category by a wide margin. In short, freight movement had come to depend heavily on a single mode.`,
        explanation: 'Band 8: the overview separates the major shift from the minor ones, and the details are full of relevant comparison. Topic vocabulary ("road haulage", "air cargo", "lopsided") is used precisely, and complex structures are error-free.',
      },
    ],
  },
  {
    id: 'w1-pie-a08',
    task: 1,
    category: 'pie-chart',
    prompt: 'The two pie charts below show the proportion of total energy used by different sectors of the economy in Country A and Country B in 2019. Summarise the information by selecting and reporting the main features, and make comparisons where relevant.',
    dataDescription: 'In Country A, industry used 52% of all energy, transport 18%, homes 17%, commercial buildings 8% and agriculture 5%. In Country B, transport used 38%, homes 23%, industry 21%, commercial buildings 16% and agriculture 2%.',
    chartData: {
      kind: 'pie',
      charts: [
        { title: 'Country A', slices: [{ name: 'Industry', value: 52 }, { name: 'Transport', value: 18 }, { name: 'Homes', value: 17 }, { name: 'Commercial', value: 8 }, { name: 'Agriculture', value: 5 }] },
        { title: 'Country B', slices: [{ name: 'Industry', value: 21 }, { name: 'Transport', value: 38 }, { name: 'Homes', value: 23 }, { name: 'Commercial', value: 16 }, { name: 'Agriculture', value: 2 }] },
      ],
    },
    minWords: 150,
    timeMinutes: 20,
    sampleAnswers: [
      {
        band: 4.5,
        text: `The two pie charts show energy using of different sectors in Country A and B in 2019.

In Country A, industry use the most energy, 52%. Transport is 18% and homes is 17%. Commercial buildings and agriculture is 8% and 5%.

In Country B, transport is the biggest, it is 38%. Homes use 23% and industry use 21%. Commercial is 16% and agriculture only 2%.

In conclusion, Country A use energy for industry very much, but Country B use for transport. Agriculture is smallest in two countries. Maybe Country A have many factory.`,
        explanation: 'Band 4.5-5: the largest and smallest sectors are identified, but the answer is well under length. There are persistent errors ("energy using", "industry use", "many factory") and the two countries are described separately with hardly any direct comparison.',
      },
      {
        band: 6,
        text: `The pie charts give information about which sectors used energy in two countries in the year 2019.

Overall, the two countries had very different patterns. Industry was the main energy user in Country A, while transport was the main user in Country B. In both countries, agriculture used the least energy.

In Country A, industry consumed more than half of the energy, with 52%. Transport and homes had similar figures, 18% and 17%. Commercial buildings used 8% and agriculture used 5%.

In Country B, the largest percentage was for transport, at 38%, which was about two times higher than in Country A. Homes accounted for 23% and industry for 21%. The figure for commercial buildings was 16%, double that of Country A, and agriculture was only 2%.

To sum up, Country A used its energy mainly for producing goods, but in Country B moving people and things needed the most energy.`,
        explanation: 'Band 6-6.5: there is a good overview and a few useful cross-country comparisons near the end. The organisation is still one country then the other, and expressions such as "had similar figures" and "about two times higher" are serviceable rather than sophisticated.',
      },
      {
        band: 7.5,
        text: `The charts compare how energy consumption was distributed across five sectors in two countries in 2019.

Overall, Country A’s energy use was heavily concentrated in industry, whereas Country B’s was spread more evenly, with transport taking the largest share. Agriculture was the smallest consumer in both.

The sharpest contrast lies in industry, which absorbed 52% of Country A’s energy but only 21% of Country B’s. Conversely, transport was responsible for 38% of consumption in Country B, more than double the 18% recorded in Country A.

Country B also devoted larger proportions of its energy to buildings. Homes accounted for 23% there, compared with 17% in Country A, and the figure for commercial premises was twice as high, at 16% as opposed to 8%. Agriculture, by contrast, was more significant in Country A, although at 5% it still played only a modest role, while in Country B it was almost negligible at 2%.

These differences imply that any effort to save energy would need to target quite different sectors in the two nations.`,
        explanation: 'Band 8: the response is organised by sector, so every paragraph compares the two countries directly. The overview captures concentration versus spread, and a variety of contrast devices ("conversely", "as opposed to") is used accurately.',
      },
    ],
  },
  {
    id: 'w1-pie-a09',
    task: 1,
    category: 'pie-chart',
    prompt: 'The three pie charts below show the percentage of workers employed in different sectors of a country’s economy in 1970, 1995 and 2020. Summarise the information by selecting and reporting the main features, and make comparisons where relevant.',
    dataDescription: 'Agriculture employed 45% of workers in 1970, 24% in 1995 and 9% in 2020. Manufacturing employed 25%, 34% and 20%. Construction employed 6%, 8% and 9%. Services employed 24%, 34% and 62%.',
    chartData: {
      kind: 'pie',
      charts: [
        { title: '1970', slices: [{ name: 'Agriculture', value: 45 }, { name: 'Manufacturing', value: 25 }, { name: 'Construction', value: 6 }, { name: 'Services', value: 24 }] },
        { title: '1995', slices: [{ name: 'Agriculture', value: 24 }, { name: 'Manufacturing', value: 34 }, { name: 'Construction', value: 8 }, { name: 'Services', value: 34 }] },
        { title: '2020', slices: [{ name: 'Agriculture', value: 9 }, { name: 'Manufacturing', value: 20 }, { name: 'Construction', value: 9 }, { name: 'Services', value: 62 }] },
      ],
    },
    minWords: 150,
    timeMinutes: 20,
    sampleAnswers: [
      {
        band: 5,
        text: `The three pie charts show the workers in four sectors of economy in 1970, 1995 and 2020.

In 1970, many people worked in agriculture, it was 45%. Manufacturing was 25%, services was 24% and construction was 6%.

In 1995, agriculture went down to 24%. Manufacturing and services went up and they were same, 34%. Construction was 8%.

In 2020, services was very high with 62%. Manufacturing dropped to 20%. Agriculture and construction was only 9%.

In general, the workers moved from agriculture to services during 50 years. Construction changed not much, it increased slowly from 6% to 9%. In 1970 nearly half of workers were farmers, but in 2020 less than one of ten people do this job. Services is the job for most people now.`,
        explanation: 'Band 5.5: the data are accurate and the final paragraph identifies the main movement. Agreement errors ("services was", "Agriculture and construction was"), comma splices and simple repeated structures keep it at this level.',
      },
      {
        band: 6.5,
        text: `The pie charts show how the workforce of a country was divided between four economic sectors in 1970, 1995 and 2020.

Overall, the proportion of people working in agriculture fell sharply, while employment in services increased greatly. Construction was always the smallest or one of the smallest sectors.

In 1970, agriculture was the biggest employer with 45%, followed by manufacturing at 25% and services at 24%. Only 6% worked in construction.

By 1995, the figure for agriculture had decreased to 24%. Meanwhile, manufacturing and services both rose to 34%.

In 2020, services became dominant, employing 62% of all workers. Manufacturing fell to 20%, and agriculture dropped to just 9%, the same as construction, which had grown gradually over the period.

To summarise, the country moved away from farming over these fifty years, and by the end most people had jobs in the service industry.`,
        explanation: 'Band 6.5-7: the overview is clear and the three years are compared efficiently with mostly accurate tenses. Some phrasing is imprecise ("always the smallest or one of the smallest") and the pattern of manufacturing rising then falling is not highlighted.',
      },
      {
        band: 8,
        text: `The charts depict the distribution of a country’s workforce among four sectors at 25-year intervals from 1970 to 2020.

Overall, the economy evolved from one in which farming was the chief source of jobs into one heavily dependent on services. Manufacturing peaked midway through the period, while construction remained a small but slowly growing employer.

In 1970, agriculture employed 45% of workers, far more than manufacturing (25%) or services (24%). Its share then went into steep decline, falling to 24% in 1995 and to only 9% by 2020.

Services followed the opposite trajectory. Having drawn level with manufacturing at 34% in 1995, the sector expanded rapidly to reach 62%, meaning that it provided more jobs than the other three combined. Manufacturing, by contrast, reversed its earlier gains and dropped to 20%. Construction, for its part, edged up from 6% to 8% and finally 9%, by which point it was on a par with agriculture. The end result was a labour market dominated by a single sector to a degree not seen in either earlier year.`,
        explanation: 'Band 8-8.5: the overview covers all four sectors, including the rise-and-fall of manufacturing. Cohesion is skilful ("followed the opposite trajectory", "for its part") and the structures are varied and accurate.',
      },
    ],
  },
  {
    id: 'w1-pie-a10',
    task: 1,
    category: 'pie-chart',
    prompt: 'The two pie charts below show how weekly lesson time for ten-year-old pupils was divided between subjects at schools in two different countries. Summarise the information by selecting and reporting the main features, and make comparisons where relevant.',
    dataDescription: 'In Country X, language took 35% of lesson time, mathematics 25%, science 15%, arts and music 10% and other subjects 15%. In Country Y, language took 24%, mathematics 18%, science 12%, arts and music 22% and other subjects 24%.',
    chartData: {
      kind: 'pie',
      charts: [
        { title: 'Country X', slices: [{ name: 'Language', value: 35 }, { name: 'Mathematics', value: 25 }, { name: 'Science', value: 15 }, { name: 'Arts and music', value: 10 }, { name: 'Other', value: 15 }] },
        { title: 'Country Y', slices: [{ name: 'Language', value: 24 }, { name: 'Mathematics', value: 18 }, { name: 'Science', value: 12 }, { name: 'Arts and music', value: 22 }, { name: 'Other', value: 24 }] },
      ],
    },
    minWords: 150,
    timeMinutes: 20,
    sampleAnswers: [
      {
        band: 5,
        text: `The pie charts show the lesson time of ten years old students in Country X and Country Y.

In Country X, students study language the most with 35%. Mathematics is 25% and science is 15%. Arts and music is only 10%, and other subjects is 15%.

In Country Y, language is 24% and other subjects is also 24%. Arts and music is 22%, it is much more than Country X. Mathematics is 18% and science is 12%.

Overall, Country X focus on language and maths more than Country Y. But Country Y give more time for arts and music and other subjects. The two countries are different in teaching their children. In Country X, the three main subjects are 75% together, so children have not much time for other things. In Country Y it is only 54%.`,
        explanation: 'Band 5-5.5: the figures are right and the overview captures the basic difference. Language errors ("ten years old students", "Country X focus", "give more time for") and repetitive "is" sentences limit the score.',
      },
      {
        band: 6,
        text: `The two charts illustrate how lesson time is shared between subjects for children aged ten in two countries.

Overall, schools in Country X spend more time on academic subjects, whereas schools in Country Y have a more balanced timetable.

In Country X, language lessons take the largest part of the week, 35%, and mathematics takes a quarter. Science has 15%, the same as other subjects, and arts and music has the smallest share with 10%.

In Country Y, language and other subjects are the largest, both at 24%. Arts and music follows closely with 22%, which is more than twice as much as in Country X. Mathematics and science have lower figures than in Country X, at 18% and 12%.

To sum up, pupils in Country X study more language, mathematics and science, while pupils in Country Y have more time for art, music and other activities.`,
        explanation: 'Around Band 6: the overview is insightful and there are some comparisons between the two countries. The answer relies heavily on "have" and "take", with little elaboration of the differences.',
      },
      {
        band: 7.5,
        text: `The pie charts compare the allocation of weekly class time for ten-year-olds in schools in two different countries.

Overall, Country X places a clear emphasis on core academic subjects, while the timetable in Country Y is distributed far more evenly, giving considerably more room to creative and other activities.

Language, mathematics and science together make up three quarters of lesson time in Country X, but only just over half (54%) in Country Y. The gap is widest for language, which occupies 35% of the week in the former compared with 24% in the latter. Mathematics shows a similar difference, at 25% and 18%, whereas the figures for science are much closer, at 15% and 12%.

The situation is reversed for the remaining categories. Arts and music receive 22% of the time in Country Y, more than double the 10% allotted in Country X. Likewise, other subjects account for almost a quarter of the timetable in Country Y, as against 15% in Country X. In effect, pupils in the two systems experience noticeably different school weeks.`,
        explanation: 'Band 8: the writer groups the core subjects and calculates their combined share, which turns a list into an analysis. Comparisons are varied ("as against", "the former ... the latter") and accurate throughout.',
      },
    ],
  },
  {
    id: 'w1-pie-a11',
    task: 1,
    category: 'pie-chart',
    prompt: 'The two pie charts below show the reasons for flight delays at an international airport in 2012 and in 2022. Summarise the information by selecting and reporting the main features, and make comparisons where relevant.',
    dataDescription: 'In 2012, bad weather caused 38% of delays, technical faults 27%, air traffic control 15%, staff shortages 6% and security checks 14%. In 2022, staff shortages caused 29% of delays, bad weather 33%, air traffic control 21%, technical faults 12% and security checks 5%.',
    chartData: {
      kind: 'pie',
      charts: [
        { title: '2012', slices: [{ name: 'Bad weather', value: 38 }, { name: 'Technical faults', value: 27 }, { name: 'Air traffic control', value: 15 }, { name: 'Staff shortages', value: 6 }, { name: 'Security checks', value: 14 }] },
        { title: '2022', slices: [{ name: 'Bad weather', value: 33 }, { name: 'Technical faults', value: 12 }, { name: 'Air traffic control', value: 21 }, { name: 'Staff shortages', value: 29 }, { name: 'Security checks', value: 5 }] },
      ],
    },
    minWords: 150,
    timeMinutes: 20,
    sampleAnswers: [
      {
        band: 4.5,
        text: `The charts is about why the flights are delay at an airport in 2012 and 2022.

In 2012, the main reason is bad weather, 38%. Technical faults is 27% and air traffic control is 15%. Security checks is 14% and staff shortages is 6%.

In 2022, bad weather still the main reason but it is 33%. Staff shortages increase a lot to 29%. Air traffic control is 21%. Technical faults decrease to 12% and security checks to 5%.

So, the airport need more staff because this problem is bigger than before.`,
        explanation: 'Band 4.5: the numbers are transferred correctly, but the response is far short of 150 words and has no real overview, ending with a recommendation instead. Basic errors ("The charts is", "are delay", "bad weather still") appear in most sentences.',
      },
      {
        band: 6.5,
        text: `The two pie charts show the causes of delayed flights at an international airport in 2012 and 2022.

Overall, bad weather was the most common reason in both years. There was a large increase in delays caused by staff shortages, while those caused by technical faults and security checks became less frequent.

In 2012, weather was responsible for 38% of delays, and technical problems for 27%. Air traffic control and security checks had similar proportions, at 15% and 14%, and only 6% of delays happened because there were not enough staff.

In 2022, the share of staff shortages rose dramatically to 29%. Air traffic control also increased to 21%. However, technical faults fell to 12%, and security checks to just 5%. Bad weather decreased slightly but was still the leading cause at 33%.

In conclusion, the reasons for delays were quite different after ten years, especially because problems with staff became much more important than problems with equipment.`,
        explanation: 'Band 6.5-7: a relevant overview and accurate, well-selected details with appropriate past tenses. Phrases like "the share of staff shortages" and "Air traffic control also increased" are slightly inexact, since it is the proportion of delays that changed.',
      },
      {
        band: 8,
        text: `The charts break down the causes of flight delays at one international airport in two years a decade apart.

Overall, weather remained the single biggest source of disruption, but the ranking of the other factors changed substantially, with staff shortages moving from last place to second.

In 2012, bad weather and technical faults were the two main culprits, accounting for 38% and 27% of delays respectively. Air traffic control (15%) and security checks (14%) played a smaller and almost equal part, while a lack of personnel was to blame in just 6% of cases.

Ten years later, this last figure had risen almost fivefold to 29%, only four points behind weather, which had dipped to 33%. Problems linked to air traffic control had also become more common, climbing to 21%. In contrast, the proportion of delays attributed to technical faults had more than halved, to 12%, and security checks, at 5%, had become the least significant cause. Altogether, human and organisational factors appear to have gained ground at the expense of mechanical ones.`,
        explanation: 'Band 8: the overview focuses on the change in ranking, which is the most telling feature. Varied ways of expressing cause ("culprits", "to blame", "attributed to") and confident use of the past perfect show a wide, accurate range.',
      },
    ],
  },
];

export default items;
