import type { IeltsWritingQuestion } from '../../ieltsWriting';

const items: IeltsWritingQuestion[] = [
  {
    id: 'w1-pie-b06',
    task: 1,
    category: 'pie-chart',
    prompt: 'The three pie charts below show which meals provide the salt, sugar and saturated fat eaten by adults in one country. Summarise the information by selecting and reporting the main features, and make comparisons where relevant.',
    dataDescription: 'Three pie charts show the share of each nutrient that comes from four eating occasions. Salt: breakfast 9%, lunch 31%, dinner 48%, snacks 12%. Sugar: breakfast 18%, lunch 17%, dinner 23%, snacks 42%. Saturated fat: breakfast 14%, lunch 28%, dinner 39%, snacks 19%.',
    chartData: {
      kind: 'pie',
      charts: [
        {
          title: 'Salt',
          slices: [
            { name: 'Breakfast', value: 9 },
            { name: 'Lunch', value: 31 },
            { name: 'Dinner', value: 48 },
            { name: 'Snacks', value: 12 },
          ],
        },
        {
          title: 'Sugar',
          slices: [
            { name: 'Breakfast', value: 18 },
            { name: 'Lunch', value: 17 },
            { name: 'Dinner', value: 23 },
            { name: 'Snacks', value: 42 },
          ],
        },
        {
          title: 'Saturated fat',
          slices: [
            { name: 'Breakfast', value: 14 },
            { name: 'Lunch', value: 28 },
            { name: 'Dinner', value: 39 },
            { name: 'Snacks', value: 19 },
          ],
        },
      ],
    },
    sampleAnswers: [
      {
        band: 5,
        text: `The pie charts show the salt, sugar and saturated fat from meals of adults in a country.

For salt, dinner is the highest with 48%. Lunch is 31%, snacks is 12% and breakfast is 9%. So adults eat many salt at dinner.

For sugar, snacks is the highest with 42%. Dinner is 23%, breakfast is 18% and lunch is 17%. It is because snacks have many cake and sweet drink.

For saturated fat, dinner is the most with 39%. Lunch is 28%, snacks is 19% and breakfast is 14%.

To conclude, dinner is not healthy meal because it has a lot of salt and fat. Snacks is also not healthy because of sugar. Breakfast is the best meal for health. People should eat less at dinner and they should not eat snacks too much if they want to be healthy.`,
        explanation: 'The figures are correct and organised by chart, but errors such as "snacks is", "eat many salt" and "not healthy meal" keep it around Band 5. The claims about cakes and the health advice are not supported by the charts, and comparison across the three is minimal.',
      },
      {
        band: 6.5,
        text: `The three pie charts show how much of the salt, sugar and saturated fat eaten by adults comes from breakfast, lunch, dinner and snacks.

Overall, dinner is the main source of salt and saturated fat, whereas most sugar comes from snacks. Breakfast provides relatively small amounts.

Looking at salt, almost half of it (48%) is eaten at dinner, and 31% at lunch. Snacks and breakfast account for only 12% and 9% respectively.

The pattern for saturated fat is similar. Dinner contributes 39% and lunch 28%, while snacks make up 19% and breakfast 14%.

Sugar is quite different from the other two. Snacks are responsible for 42%, which is nearly double the figure for dinner at 23%. Breakfast and lunch have almost the same proportions, at 18% and 17%.`,
        explanation: 'This is a tidy Band 6.5 answer with a clear overview and a good decision to group salt with saturated fat. It is only a little over the minimum length and the language, though mostly accurate, stays fairly plain.',
      },
      {
        band: 7.5,
        text: `The pie charts break down adults' intake of salt, sugar and saturated fat in a particular country according to when it is consumed.

Overall, dinner is the chief source of both salt and saturated fat, while sugar is mainly taken in between meals. Breakfast makes a comparatively modest contribution in all three cases.

Dinner alone supplies nearly half of all salt (48%), and together with lunch, at 31%, it accounts for almost four-fifths. Snacks and breakfast are minor sources, providing just 12% and 9%. Saturated fat follows a broadly similar, if less pronounced, pattern: 39% comes from the evening meal and 28% from lunch, with snacks (19%) and breakfast (14%) making up the remaining third.

Sugar presents a marked contrast. Snacks are responsible for 42% of it, almost as much as dinner and breakfast combined. Dinner contributes 23%, whereas the figures for breakfast and lunch are virtually identical, at 18% and 17% respectively.`,
        explanation: 'A Band 7.5 to 8 report that compares across charts instead of describing them in isolation. Phrases such as "break down", "less pronounced" and "presents a marked contrast" show good range, and the figures are integrated accurately.',
      },
    ],
    minWords: 150,
    timeMinutes: 20,
  },
  {
    id: 'w1-pie-b07',
    task: 1,
    category: 'pie-chart',
    prompt: 'The two pie charts below show the main causes of forest loss in two different regions over a ten-year period. Summarise the information by selecting and reporting the main features, and make comparisons where relevant.',
    dataDescription: 'Two pie charts compare causes of forest loss. Region A: cattle grazing 52%, crop farming 21%, logging 14%, fires 8%, urban building 5%. Region B: cattle grazing 6%, crop farming 33%, logging 37%, fires 17%, urban building 7%.',
    chartData: {
      kind: 'pie',
      charts: [
        {
          title: 'Region A',
          slices: [
            { name: 'Cattle grazing', value: 52 },
            { name: 'Crop farming', value: 21 },
            { name: 'Logging', value: 14 },
            { name: 'Fires', value: 8 },
            { name: 'Urban building', value: 5 },
          ],
        },
        {
          title: 'Region B',
          slices: [
            { name: 'Cattle grazing', value: 6 },
            { name: 'Crop farming', value: 33 },
            { name: 'Logging', value: 37 },
            { name: 'Fires', value: 17 },
            { name: 'Urban building', value: 7 },
          ],
        },
      ],
    },
    sampleAnswers: [
      {
        band: 4.5,
        text: `The pie chart show reason of forest lose in two region, A and B, in ten years.

In region A, cattle is 52%, it is very big, more than half. Crop farming is 21%. Logging is 14%. Fire is 8% and building is 5%.

In region B, cattle is 6% only. Crop farming is 33%. Logging is 37%, it is the big one. Fire is 17% and building is 7%.

Different between A and B is cattle. A have many cattle but B have few. B have more logging than A. B also have more fire.

Forest is very important for animals and for human because it give us oxygen. If forest lose many, the weather will change and have flood. So two regions should protect the forest and plant new trees.`,
        explanation: 'Weak control of basic forms ("reason of forest lose", "A have", "Different between") and very simple sentences put this at about Band 4.5. It is short, has no real overview, and spends its final paragraph on the importance of forests, which the task does not ask about.',
      },
      {
        band: 6,
        text: `The two pie charts compare the reasons for forest loss in Region A and Region B during ten years.

Overall, the main cause in Region A was cattle grazing, while in Region B logging and crop farming were the most important causes.

In Region A, cattle grazing was responsible for 52% of the forest loss, which was more than half. Crop farming was the second cause with 21%, followed by logging with 14%. Fires and urban building were small causes, at 8% and 5%.

In Region B, the situation was different. Logging was the biggest cause at 37%, and crop farming was close behind at 33%. Fires caused 17% of the loss, which was about twice as much as in Region A. Urban building was 7%. Cattle grazing was the smallest cause in this region, with only 6%.

In short, the two regions lost their forests for different reasons.`,
        explanation: 'The response is relevant, well paragraphed and accurate, with a usable overview, so it earns about Band 6. The word "cause" is repeated heavily and most sentences follow the same subject-verb-figure pattern.',
      },
      {
        band: 8,
        text: `The charts set out the factors behind deforestation in two regions over the course of a decade.

Overall, forest loss in Region A was driven predominantly by livestock, whereas in Region B it stemmed mainly from the timber industry and arable farming. Urban construction was of little consequence in either case.

In Region A, clearance for cattle grazing alone accounted for 52% of the total, more than twice the proportion attributed to growing crops, at 21%. Logging was responsible for a further 14%, while fires and building work made up only 8% and 5% respectively.

Region B shows a quite different profile. Here grazing was almost negligible, at just 6%. Instead, logging was the leading cause, at 37%, closely followed by crop cultivation at 33%, so that these two activities together explained 70% of all losses. Fires were also considerably more significant than in the other region, their share of 17% being over double that of Region A, whereas the figure for urban development, 7%, was comparable.`,
        explanation: 'An excellent Band 8 answer with a clear comparative overview and well-selected detail. Topic vocabulary ("deforestation", "arable farming", "clearance") and flexible structures are used naturally and accurately.',
      },
    ],
    minWords: 150,
    timeMinutes: 20,
  },
  {
    id: 'w1-pie-b08',
    task: 1,
    category: 'pie-chart',
    prompt: 'The two pie charts below show the types of accommodation chosen by tourists visiting a coastal town in 2002 and in 2022. Summarise the information by selecting and reporting the main features, and make comparisons where relevant.',
    dataDescription: 'Two pie charts compare where tourists stayed. In 2002: hotels 55%, guesthouses 22%, campsites 13%, private rentals 3%, with friends or family 7%. In 2022: hotels 36%, guesthouses 11%, campsites 14%, private rentals 32%, with friends or family 7%.',
    chartData: {
      kind: 'pie',
      charts: [
        {
          title: '2002',
          slices: [
            { name: 'Hotels', value: 55 },
            { name: 'Guesthouses', value: 22 },
            { name: 'Campsites', value: 13 },
            { name: 'Private rentals', value: 3 },
            { name: 'Friends or family', value: 7 },
          ],
        },
        {
          title: '2022',
          slices: [
            { name: 'Hotels', value: 36 },
            { name: 'Guesthouses', value: 11 },
            { name: 'Campsites', value: 14 },
            { name: 'Private rentals', value: 32 },
            { name: 'Friends or family', value: 7 },
          ],
        },
      ],
    },
    sampleAnswers: [
      {
        band: 5,
        text: `The charts show where tourist stay when they visit a town near the sea in 2002 and 2022.

In 2002, more than half of tourist stay in hotel, 55%. Guesthouse is 22% and campsite is 13%. Stay with friends or family is 7%. Private rental is very small, only 3%.

In 2022, hotel is decrease to 36% but still the highest. Private rental increase very much from 3% to 32%. Guesthouse decrease to 11%. Campsite is 14% and it is increase 1%. Friends or family is same 7%.

I think private rental is popular now because there are many application on the phone, so people can book a apartment easily and it is more cheap than hotel.

Overall, there are many change in twenty years, especially private rental and hotel.`,
        explanation: 'The main changes are identified and the numbers are right, but "is decrease", "a apartment" and "more cheap" are frequent error types at Band 5. The explanation about phone applications is invented, and the overview is vague.',
      },
      {
        band: 6.5,
        text: `The two pie charts illustrate the kinds of accommodation that tourists chose in a coastal town in 2002 and 2022.

Overall, hotels were the most popular choice in both years, but they became less dominant. The most noticeable change was the big rise in private rentals.

In 2002, 55% of tourists stayed in hotels, and 22% chose guesthouses. Campsites were used by 13% of visitors, while 7% stayed with friends or family. Private rentals were the least popular option, with only 3%.

Twenty years later, the proportion staying in hotels had fallen to 36%, and the figure for guesthouses had halved to 11%. In contrast, private rentals increased dramatically to 32%, making them the second most popular type of accommodation. The other two options hardly changed: campsites rose slightly to 14% and staying with friends or family remained at 7%.`,
        explanation: 'This Band 6.5 response has a good overview and groups the stable categories together. Vocabulary is adequate with a few stronger items ("dominant", "dramatically"), though sentence structure could be more varied.',
      },
      {
        band: 8,
        text: `The pie charts compare the accommodation preferences of visitors to a seaside town in 2002 and 2022.

Overall, the period saw a pronounced move away from traditional lodging, namely hotels and guesthouses, towards privately rented properties, while other arrangements remained largely unaffected.

In 2002, hotels were the clear favourite, accommodating 55% of tourists, and guesthouses ranked second at 22%. Together, therefore, they catered for more than three-quarters of all visitors. Camping attracted 13%, and 7% lodged with friends or relatives, whereas private rentals were a niche option chosen by only 3%.

By 2022, the combined share of hotels and guesthouses had shrunk to under half. Although hotels still led with 36%, their advantage had narrowed considerably, since private rentals had surged more than tenfold to 32%. Guesthouses, meanwhile, lost half of their share, slipping to 11% and falling behind campsites, which edged up to 14%. The proportion staying with family or friends was identical in both years.`,
        explanation: 'A Band 8 report with an overview that names the underlying shift and body paragraphs that support it with combined figures. Expressions such as "niche option", "surged more than tenfold" and "edged up" are apt and varied.',
      },
    ],
    minWords: 150,
    timeMinutes: 20,
  },
  {
    id: 'w1-pie-b09',
    task: 1,
    category: 'pie-chart',
    prompt: 'The two pie charts below show where households in a particular town bought most of their food in 2012 and in 2022. Summarise the information by selecting and reporting the main features, and make comparisons where relevant.',
    dataDescription: 'Two pie charts compare the main place households shopped for food. In 2012: supermarkets 47%, traditional markets 32%, convenience stores 11%, small specialist shops 8%, online 2%. In 2022: supermarkets 38%, traditional markets 18%, convenience stores 19%, small specialist shops 4%, online 21%.',
    chartData: {
      kind: 'pie',
      charts: [
        {
          title: '2012',
          slices: [
            { name: 'Supermarkets', value: 47 },
            { name: 'Traditional markets', value: 32 },
            { name: 'Convenience stores', value: 11 },
            { name: 'Specialist shops', value: 8 },
            { name: 'Online', value: 2 },
          ],
        },
        {
          title: '2022',
          slices: [
            { name: 'Supermarkets', value: 38 },
            { name: 'Traditional markets', value: 18 },
            { name: 'Convenience stores', value: 19 },
            { name: 'Specialist shops', value: 4 },
            { name: 'Online', value: 21 },
          ],
        },
      ],
    },
    sampleAnswers: [
      {
        band: 5,
        text: `The pie charts show the place where families in a town buy food in 2012 and 2022.

In 2012, supermarket was the most popular with 47%. Traditional market was 32%. Convenience store was 11%, specialist shop was 8% and online was only 2%.

In 2022, supermarket still the most popular but it decrease to 38%. Traditional market also decrease to 18%. Convenience store increase to 19%. Specialist shop decrease to 4%. Online increase very quickly to 21%.

We can see that online shopping become popular. It is because of Covid and people do not want go outside. Also young people like use smartphone to buy things because it save time.

In summary, people in this town changed their way to buy food. Traditional shops are less popular and new way are more popular than before.`,
        explanation: 'All categories are reported in both years, but "still the most popular" without a verb, repeated missing past-tense endings and "new way are" are Band 5 features. The reasons given (Covid, smartphones) do not appear in the charts.',
      },
      {
        band: 6,
        text: `The pie charts give information about where households in a town bought most of their food in 2012 and 2022.

Overall, supermarkets were the most common place to buy food in both years. Online shopping and convenience stores became more popular, but the other places became less popular.

In 2012, nearly half of households (47%) mainly used supermarkets. Traditional markets were second with 32%. Convenience stores had 11% and specialist shops had 8%. Very few households, only 2%, bought their food online.

In 2022, the figure for supermarkets dropped to 38%. There was a bigger fall for traditional markets, which went down to 18%. Specialist shops also decreased by half to 4%. However, online shopping rose significantly to 21%, and it became the second most popular choice. Convenience stores also increased to 19%.`,
        explanation: 'The answer is clear and correct with a reasonable overview, placing it at about Band 6. "Popular" and "became" are overused, and several sentences are short statements of figures that could have been linked into comparisons.',
      },
      {
        band: 7.5,
        text: `The two charts show the changing shopping habits of households in one town, comparing their main source of food in 2012 with that in 2022.

Overall, although supermarkets remained the leading choice, the town's shoppers turned increasingly to online services and convenience stores at the expense of markets and specialist shops.

In 2012, supermarkets and traditional markets dominated, serving 47% and 32% of households respectively. Convenience stores were the main supplier for 11%, specialist shops for 8%, and online retailers for a negligible 2%.

Ten years on, the market share was far more evenly spread. Online shopping had expanded more than tenfold to 21%, overtaking every option except supermarkets, which had slipped to 38%. Convenience stores had also made substantial gains, rising to 19%. Traditional markets, on the other hand, suffered the steepest decline in percentage points, losing 14 to finish at 18%, while the proportion relying on specialist shops was halved to just 4%.`,
        explanation: 'A strong Band 7.5 to 8 answer: the overview links gains to losses and the observation that shares became more evenly spread shows real analysis. Grammar is accurate and verbs of change are varied, with only mild formulaic phrasing.',
      },
    ],
    minWords: 150,
    timeMinutes: 20,
  },
  {
    id: 'w1-pie-b10',
    task: 1,
    category: 'pie-chart',
    prompt: 'The three pie charts below show how the world’s population was divided between different regions in 1950 and in 2000, and how it is expected to be divided in 2050. Summarise the information by selecting and reporting the main features, and make comparisons where relevant.',
    dataDescription: 'Three pie charts show each region’s share of world population. 1950: Asia 55%, Africa 9%, Europe 22%, Latin America 7%, North America and Oceania 7%. 2000: Asia 61%, Africa 13%, Europe 12%, Latin America 9%, North America and Oceania 5%. 2050 (projected): Asia 54%, Africa 26%, Europe 7%, Latin America 8%, North America and Oceania 5%.',
    chartData: {
      kind: 'pie',
      charts: [
        {
          title: '1950',
          slices: [
            { name: 'Asia', value: 55 },
            { name: 'Africa', value: 9 },
            { name: 'Europe', value: 22 },
            { name: 'Latin America', value: 7 },
            { name: 'N. America & Oceania', value: 7 },
          ],
        },
        {
          title: '2000',
          slices: [
            { name: 'Asia', value: 61 },
            { name: 'Africa', value: 13 },
            { name: 'Europe', value: 12 },
            { name: 'Latin America', value: 9 },
            { name: 'N. America & Oceania', value: 5 },
          ],
        },
        {
          title: '2050 (projected)',
          slices: [
            { name: 'Asia', value: 54 },
            { name: 'Africa', value: 26 },
            { name: 'Europe', value: 7 },
            { name: 'Latin America', value: 8 },
            { name: 'N. America & Oceania', value: 5 },
          ],
        },
      ],
    },
    sampleAnswers: [
      {
        band: 5,
        text: `The three pie charts show the population of the world in different regions in 1950, 2000 and 2050.

In 1950, Asia had the most population with 55%. Europe was second with 22%. Africa was 9%, Latin America was 7% and North America and Oceania was 7%.

In 2000, Asia increased to 61%. Africa increased to 13%. Europe decreased to 12%. Latin America was 9% and North America and Oceania was 5%.

In 2050, Asia will decrease to 54%. Africa will increase double to 26%. Europe will only 7%. Latin America will 8% and North America and Oceania will 5%.

To sum up, Asia is always the biggest region in the world. Africa is growing very fast and Europe is getting smaller and smaller, maybe because European people do not want to have children.`,
        explanation: 'The data is complete and accurate, yet errors such as "had the most population", "increase double" and "will only 7%" limit it to about Band 5. The guess about European families is unsupported, and the answer lists figures with little linking.',
      },
      {
        band: 6.5,
        text: `The pie charts show the share of the world's population living in five regions in 1950 and 2000, with a forecast for 2050.

Overall, Asia has the largest share in all three years. Africa's proportion grows significantly, while Europe's becomes much smaller.

In 1950, 55% of people lived in Asia and 22% in Europe. Africa accounted for 9%, and Latin America and the region of North America and Oceania each had 7%.

By 2000, the figure for Asia had risen to 61% and Africa's had increased to 13%. Europe's share had fallen to 12%. Latin America went up slightly to 9%, but North America and Oceania dropped to 5%.

In 2050, Asia's proportion is expected to decrease to 54%. However, Africa's will double to 26%. Europe will fall further to 7%, Latin America will be 8%, and North America and Oceania will stay at 5%.`,
        explanation: 'A Band 6.5 answer with a relevant overview, accurate figures and mostly correct past and future forms. It proceeds year by year, which makes the comparison of regional trends less direct than it could be.',
      },
      {
        band: 8,
        text: `The charts illustrate the distribution of the global population across five regions in 1950 and 2000, together with a projection for 2050.

Overall, Asia is home to more than half of humanity throughout. The most significant development, however, is the reversal in the positions of Africa and Europe.

Asia's share stood at 55% in 1950 and rose to 61% by 2000, but it is forecast to retreat to 54% by the middle of this century. Africa, by contrast, shows uninterrupted growth, from 9% to 13% and then, it is predicted, to 26%, at which point over a quarter of the world's inhabitants will live on that continent.

Europe's trajectory is the mirror image. Its proportion almost halved from 22% to 12% in the second half of the twentieth century and is expected to dwindle to 7%. The remaining regions change little: Latin America moves from 7% to 9% before easing to 8%, while North America and Oceania slip from 7% to 5% and then hold steady.`,
        explanation: 'This Band 8 response organises the information by trend instead of by year, which makes the Africa and Europe reversal stand out. "Retreat", "mirror image" and "dwindle" show a wide, accurate range, and the forecasts are appropriately hedged.',
      },
    ],
    minWords: 150,
    timeMinutes: 20,
  },
];

export default items;
