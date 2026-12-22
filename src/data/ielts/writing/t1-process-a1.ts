import type { IeltsWritingQuestion } from '../../ieltsWriting';

const items: IeltsWritingQuestion[] = [
  {
    id: 'w1-process-a01',
    task: 1,
    category: 'process',
    prompt: 'The diagram below shows the life cycle of a monarch butterfly. Summarise the information by selecting and reporting the main features.',
    dataDescription: 'A circular diagram with four main stages. (1) Egg: an adult female lays a tiny egg on the underside of a milkweed leaf; it hatches after about 4 days. (2) Larva (caterpillar): the caterpillar eats its eggshell and then milkweed leaves for about 2 weeks, shedding its skin several times as it grows. (3) Pupa (chrysalis): the caterpillar hangs upside down from a stem and forms a green chrysalis, inside which its body changes over about 10 days. (4) Adult: the butterfly emerges, waits a few hours for its wings to dry and harden, then flies off to feed on nectar from flowers. It mates, the female lays eggs on milkweed, and the cycle begins again. The whole cycle from egg to adult takes about one month.',
    minWords: 150,
    timeMinutes: 20,
    sampleAnswers: [
      {
        band: 5,
        text: `The diagram show the life of monarch butterfly. It have four stage.

First, the mother butterfly put an egg under the leaf of milkweed. After 4 days, the egg is hatch and a caterpillar come out. The caterpillar eat its eggshell and also eat many leaf. It eat for 2 weeks and it become more big. Its skin is change many times.

Next, the caterpillar hang on the stem and make a chrysalis. The colour is green. It stay inside about 10 days and the body is changing.

After that, the butterfly go out from the chrysalis. The wing is wet so it must wait some hours. Then it can fly and drink nectar from flower.

Finally, the butterfly lay egg again and the cycle start again.`,
        explanation: 'Around Band 5: the four stages are reported in the right order with most of the key timings, but there is no overview and the response is short of 150 words. Frequent errors with verb forms and plurals ("it have four stage", "is hatch", "many leaf") and very simple word choice ("more big", "go out") keep it at this level.',
      },
      {
        band: 6.5,
        text: `The diagram illustrates the stages in the life cycle of a monarch butterfly.

Overall, there are four main stages: egg, caterpillar, chrysalis and adult butterfly. The whole process takes about one month and then repeats itself.

At the beginning, a female butterfly lays an egg on the underside of a milkweed leaf. After around four days, the egg hatches into a caterpillar. The caterpillar first eats its own eggshell and then feeds on milkweed leaves for about two weeks. During this time, it grows and sheds its skin several times.

In the next stage, the caterpillar hangs upside down from a stem and forms a green chrysalis. It remains inside for about ten days while its body changes. After that, an adult butterfly comes out of the chrysalis. It has to wait for a few hours until its wings are dry and hard, and then it flies away to drink nectar from flowers. Finally, the butterfly mates and the female lays new eggs, so the cycle starts again.`,
        explanation: 'A solid Band 6.5: there is a clear overview, every stage and timing is included, and sequencing is easy to follow. Vocabulary such as "hatches" and "sheds its skin" is accurate, but sentence openings are predictable ("In the next stage", "After that", "Finally") and the information is reported stage by stage with little regrouping.',
      },
      {
        band: 8,
        text: `The diagram depicts how a monarch butterfly develops from an egg into a winged adult.

Overall, this is a continuous cycle of four distinct stages lasting roughly a month, during which the insect changes form completely. Milkweed plays a central role, serving both as the site where eggs are laid and as the source of the caterpillar's food.

The cycle begins when a female deposits a tiny egg on the underside of a milkweed leaf. Some four days later, a larva hatches and, having consumed its own eggshell, spends about two weeks feeding on the plant. As it grows, it sheds its skin on several occasions.

Once fully grown, the caterpillar suspends itself head-down from a stem and becomes enclosed in a green chrysalis. Over the following ten days or so, its body is transformed within this casing. The adult that eventually emerges cannot take flight immediately, since its wings need several hours to dry and harden. It then feeds on nectar and, after mating, the female lays eggs of her own, thereby setting the cycle in motion once more.`,
        explanation: 'A strong Band 8: the overview goes beyond counting stages by noting the complete change of form and the double role of milkweed. Complex structures ("having consumed its own eggshell", "cannot take flight immediately, since...") are controlled naturally, and "deposits", "suspends itself" and "casing" give precise variety without distorting the data.',
      },
    ],
  },
  {
    id: 'w1-process-a02',
    task: 1,
    category: 'process',
    prompt: 'The diagram below shows how honey is produced by bees and then collected by a beekeeper. Summarise the information by selecting and reporting the main features.',
    dataDescription: 'A linear diagram with eight stages. (1) Worker bees collect nectar from flowers and store it in a special honey stomach. (2) They fly back to the hive and pass the nectar mouth to mouth to house bees. (3) House bees place the nectar in wax honeycomb cells. (4) Bees fan their wings to evaporate water, so that the nectar thickens into honey. (5) Bees seal each full cell with a wax cap. (6) The beekeeper calms the bees with smoke and removes the frames from the hive. (7) The wax caps are cut off with a knife and the frames are spun in a machine called an extractor, which throws the honey out. (8) The honey is strained through a sieve to remove bits of wax and poured into jars.',
    minWords: 150,
    timeMinutes: 20,
    sampleAnswers: [
      {
        band: 5,
        text: `The picture is about how to make honey by bee and people.

Firstly, bees go to flower and take nectar. They keep it in the stomach. Then they come back home and give nectar to other bee by mouth. The other bee put it in the honeycomb. They use wing to make wind, so the water is go away and it become honey. After that they close the hole with wax.

Next, the beekeeper use smoke for the bees quiet. He take out the frames. Then he cut the wax with knife and put frames in a machine. The machine turn very fast and honey come out. Finally, honey is filter and put in the jar for sell.

In conclusion, making honey have many steps and bees work very hard.`,
        explanation: 'Around Band 5: all the steps appear in order, but there is no real overview and the closing line is a personal comment rather than a summary of the process. Errors such as "the water is go away", "for the bees quiet" and "is filter" are frequent, and "home" and "hole" are used where "hive" and "cell" are needed.',
      },
      {
        band: 6.5,
        text: `The diagram shows how bees produce honey and how a beekeeper collects it.

Overall, there are eight steps in the process. The first five are carried out by bees, while the last three are done by the beekeeper.

First, worker bees collect nectar from flowers and keep it in a honey stomach. They then return to the hive and pass the nectar to house bees, which put it into cells made of wax. Next, the bees fan their wings in order to remove water from the nectar, and it gradually becomes thick honey. When a cell is full, it is covered with a wax cap.

After that, the beekeeper uses smoke to calm the bees and takes the frames out of the hive. The wax caps are cut off with a knife, and the frames are spun in an extractor so that the honey comes out. Finally, the honey is passed through a sieve to remove pieces of wax before it is poured into jars.`,
        explanation: 'A clear Band 6.5: the overview sensibly separates the work of the bees from that of the beekeeper, and passive forms are mostly used correctly. The language is accurate but plain ("put it into", "comes out"), and the linking relies heavily on "First", "Next", "After that" and "Finally".',
      },
      {
        band: 8,
        text: `The diagram traces the production of honey from the gathering of nectar to the filling of jars.

Overall, the process has eight stages and falls into two parts: the bees first turn thin nectar into honey inside the hive, after which a beekeeper harvests and cleans it.

Initially, worker bees draw nectar from flowers and carry it home in a specialised honey stomach. There it is transferred mouth to mouth to house bees, which deposit it in the wax cells of the honeycomb. By fanning their wings, the insects evaporate much of its water content, leaving a far thicker substance. Each full cell is then sealed with a cap of wax.

The human stage begins with the beekeeper using smoke to pacify the colony so that the frames can be safely removed. Having sliced off the caps, the beekeeper places the frames in an extractor, a spinning device that flings the honey out of the cells. All that remains is to strain the liquid through a sieve, eliminating any fragments of wax, and to pour it into jars.`,
        explanation: 'A strong Band 8: the two-part overview organises the whole report, and each paragraph matches one half of it. Precise choices such as "pacify the colony", "flings" and "water content", together with well-controlled participle clauses, show range and accuracy.',
      },
    ],
  },
  {
    id: 'w1-process-a03',
    task: 1,
    category: 'process',
    prompt: 'The diagram below shows how carbon moves between the atmosphere, living things and the ground in the natural carbon cycle. Summarise the information by selecting and reporting the main features.',
    dataDescription: 'A cycle diagram centred on carbon dioxide (CO2) in the atmosphere, with arrows showing the following. (1) Trees and other plants absorb CO2 during photosynthesis, using sunlight. (2) Animals take in carbon by eating plants. (3) Both plants and animals release CO2 back into the atmosphere through respiration. (4) Dead plants, dead animals and animal waste fall to the ground, where decomposers such as bacteria and fungi break them down, releasing some CO2 into the air and leaving some carbon in the soil. (5) A portion of the dead material is buried and, over millions of years, forms fossil fuels (coal, oil and gas). (6) The ocean both absorbs CO2 from the atmosphere and releases it. No human activities are shown.',
    minWords: 150,
    timeMinutes: 20,
    sampleAnswers: [
      {
        band: 5,
        text: `The diagram show the carbon cycle in the nature.

In the sky there is CO2. The trees take CO2 with the sunlight, this is called photosynthesis. Then animals eat the plants so they have carbon in the body. Plants and animals also breathe and CO2 go back to the air.

When animal and plant die, they are on the ground. Bacteria and fungi eat them. Some CO2 go to air and some carbon stay in soil. After very long time, some dead things become coal, oil and gas.

The sea also take CO2 and give CO2.

To sum up, carbon is moving from one place to other place and it never stop.`,
        explanation: 'Around Band 5: the main movements are covered and can be followed, but the response is under length and has no clear overview near the start. Basic errors ("the nature", "when animal and plant die", "it never stop") and repetitive short sentences limit both grammar and coherence.',
      },
      {
        band: 6.5,
        text: `The diagram illustrates how carbon circulates between the air, living things, the ground and the ocean.

Overall, carbon dioxide in the atmosphere is at the centre of the cycle. It is removed by plants and the ocean and returned by living things, decomposition and the sea.

Firstly, plants absorb carbon dioxide during photosynthesis with the help of sunlight. Animals then get carbon when they eat these plants. Both plants and animals release carbon dioxide into the atmosphere again through respiration.

When plants and animals die, or when animals produce waste, this material goes to the ground. Decomposers such as bacteria and fungi break it down. As a result, some carbon dioxide goes back to the air, while some carbon remains in the soil. In addition, part of the dead material is buried, and after millions of years it turns into fossil fuels, including coal, oil and gas.

Finally, there is also an exchange between the atmosphere and the ocean, because the sea both takes in and gives out carbon dioxide.`,
        explanation: 'A competent Band 6.5: there is a relevant overview and all the arrows are reported accurately, grouped into living things, dead matter and ocean. Cohesion is sound but somewhat mechanical, and phrasing such as "goes to the ground" and "goes back to the air" is less precise than a higher band would require.',
      },
      {
        band: 8,
        text: `The diagram outlines the natural circulation of carbon among the atmosphere, living organisms, the soil and the ocean.

Overall, atmospheric carbon dioxide lies at the heart of a closed system in which carbon is repeatedly removed from the air and returned to it, although some of it can be locked underground for immense periods.

On land, the cycle starts with vegetation capturing carbon dioxide through photosynthesis, a process powered by sunlight. This carbon passes to animals when they feed on plants, and both groups give some of it back to the air as they respire.

The remainder stays in their bodies or waste until it reaches the ground. There, bacteria and fungi decompose the material, liberating carbon dioxide while leaving a share of the carbon in the soil. Some dead matter, however, is buried instead and, over millions of years, is converted into coal, oil and gas.

Separately, the ocean engages in a two-way exchange with the atmosphere, both absorbing carbon dioxide and releasing it.`,
        explanation: 'A strong Band 8: the overview identifies the closed, two-directional nature of the cycle and the one long-term store. The writer avoids forcing a false start-to-finish order on the ocean exchange, and uses precise verbs ("capturing", "respire", "liberating") with natural, accurate complex sentences.',
      },
    ],
  },
  {
    id: 'w1-process-a04',
    task: 1,
    category: 'process',
    prompt: 'The diagram below shows how coffee beans are prepared on a small farm and made into a cup of coffee. Summarise the information by selecting and reporting the main features.',
    dataDescription: 'A linear diagram with eight stages. (1) Ripe red coffee cherries are picked by hand. (2) The cherries are put into water; unripe or damaged ones float and are removed. (3) A hand-cranked pulper removes the outer skin. (4) The beans are left in a tank of water for about 24 hours to ferment, which loosens the sticky layer, and are then washed. (5) The beans are spread out on mats to dry in the sun for one to two weeks and are turned regularly. (6) The dry outer husk is removed, leaving green beans. (7) The green beans are roasted in a pan at about 200 degrees Celsius until dark brown. (8) The roasted beans are ground, and hot water is poured over the ground coffee through a filter into a cup.',
    minWords: 150,
    timeMinutes: 20,
    sampleAnswers: [
      {
        band: 5,
        text: `The diagram show how to make coffee from the farm to the cup.

First, people pick red coffee cherry by hand. Then they put in water and the bad one is float, so they throw away. Next, a machine take off the skin. The beans stay in water 24 hours and after that they are wash.

Then the beans are dry under the sun about one or two weeks. People must turn them many time. After drying, they remove the husk and get green beans.

Next step, they roast the beans in the pan with 200 degrees. The colour change to dark brown. Finally, they grind the beans and pour hot water and we have coffee to drink.`,
        explanation: 'Around Band 5: the sequence is complete and understandable, but there is no overview and the response falls short of 150 words. Recurring errors with verb forms and articles ("the bad one is float", "they are wash", "many time") and a narrow set of linkers hold it down.',
      },
      {
        band: 6.5,
        text: `The diagram illustrates the process of turning coffee cherries into a cup of coffee.

Overall, the process consists of eight stages. It begins with picking the cherries and ends with brewing the drink, and it involves a lot of work by hand.

First, ripe red cherries are picked and placed in water, where unripe or damaged ones float and are removed. The skin is then taken off using a pulper which is turned by hand. After this, the beans are left in a water tank for about 24 hours to ferment. This loosens the sticky layer, and the beans are washed.

The next stage is drying. The beans are spread on mats in the sun for one to two weeks and turned regularly. Once they are dry, the husk is removed to produce green beans. These are roasted in a pan at around 200 degrees Celsius until they become dark brown. Finally, the roasted beans are ground, and hot water is poured through the coffee in a filter into a cup.`,
        explanation: 'A good Band 6.5: the overview states the start, end and manual nature of the process, and the passive is used consistently and mostly well. It remains a fairly linear retelling, with simple phrases such as "a lot of work by hand" and "The next stage is drying".',
      },
      {
        band: 8,
        text: `The diagram shows how, on a small farm, freshly picked coffee cherries are eventually transformed into a drink.

Overall, there are eight steps, which can be divided into removing the layers surrounding the bean and then preparing the bean itself for consumption. Most of the work is done manually, and the fermenting and drying stages are clearly the most time-consuming.

To begin with, ripe red cherries are harvested by hand and immersed in water, allowing any unripe or damaged fruit to float to the surface and be discarded. A hand-cranked pulper then strips off the skins, after which the beans are left to ferment in a tank for roughly a day. This loosens their sticky coating so that it can be washed away.

Next, the beans are laid out on mats and turned regularly while they dry in the sun for up to a fortnight. Their brittle husks are subsequently removed to reveal green beans, which are roasted in a pan at about 200 degrees Celsius until they turn dark brown. Once ground, they are ready for hot water to be poured through them into a cup.`,
        explanation: 'A strong Band 8: the overview offers a genuine grouping and picks out the slowest stages, which the body then supports. Vocabulary such as "immersed", "discarded" and "a fortnight" is precise, and clause linking ("allowing...", "after which", "Once ground") is flexible and accurate.',
      },
    ],
  },
  {
    id: 'w1-process-a05',
    task: 1,
    category: 'process',
    prompt: 'The diagram below shows the life cycle of a salmon. Summarise the information by selecting and reporting the main features.',
    dataDescription: 'A circular diagram divided between fresh water (river) and salt water (sea). (1) Eggs are laid among gravel in a slow-moving upper river; they hatch after about 3 months. (2) Alevins, tiny fish about 2 cm long with a yolk sac attached, stay hidden in the gravel and feed from the sac for several weeks. (3) Fry, about 5 cm, leave the gravel and begin to hunt insects. (4) Parr, about 10 cm, with dark stripes, live in the river for 1 to 3 years. (5) Smolts, about 15 cm and silver, travel downstream and adapt to salt water. (6) Adults, about 70 cm, spend 1 to 4 years feeding in the sea. (7) Mature adults swim back upstream to the river where they were born, where the females lay eggs (spawn). Most die soon after spawning.',
    minWords: 150,
    timeMinutes: 20,
    sampleAnswers: [
      {
        band: 5,
        text: `This diagram is about the life of salmon. They live in river and also in sea.

At first, the eggs are in the stones of river. After 3 months, small fish come out, it is called alevin and it is 2 cm. It have a bag of food under the body. Next it become fry, 5 cm, and it eat insects. Then it is parr, 10 cm, with black lines. It live in river 1 to 3 years.

After that it is smolt, 15 cm, silver colour, and it go to the sea. In the sea it grow to 70 cm and stay 1 to 4 years.

Then the salmon come back to the river for lay eggs. Most of them is dead after that.`,
        explanation: 'Around Band 5: the stages and figures are mostly reported correctly, but there is no overview and the response is clearly under length. Agreement and verb errors ("It have", "it become", "for lay eggs", "Most of them is dead") and a list-like style limit the score.',
      },
      {
        band: 6.5,
        text: `The diagram shows the different stages in the life of a salmon.

Overall, the salmon goes through several stages and lives in two environments, fresh water and salt water. It grows a lot during its life and finally returns to its birthplace.

The cycle starts when eggs are laid in gravel in the upper part of a river. About three months later, they hatch into alevins, which are only 2 cm long and feed from a yolk sac for several weeks. They then become fry of around 5 cm, which leave the gravel and hunt insects. The next stage is the parr, which is about 10 cm long, has dark stripes and stays in the river for one to three years.

After this, the fish turns into a silver smolt of about 15 cm. It swims downstream and gets used to salt water. In the sea, it grows into an adult of around 70 cm and feeds for one to four years. Finally, mature salmon swim back to their home river to lay eggs, and most of them die soon afterwards.`,
        explanation: 'A solid Band 6.5: the overview mentions the two habitats, growth and return, and the sizes and durations are used accurately. The structure is logical, but many sentences follow the same "become / turn into ... which" pattern and expressions like "grows a lot" are informal.',
      },
      {
        band: 8,
        text: `The diagram charts the development of a salmon from egg to spawning adult.

Overall, the fish passes through a series of forms, growing from just 2 cm to about 70 cm. Its life is split between the river, where it is born and breeds, and the sea, where it reaches full size.

The cycle opens in the gravel of a slow-moving upper river, where eggs take around three months to hatch. The resulting alevins remain concealed for several weeks, nourished by an attached yolk sac, before emerging as 5 cm fry capable of hunting insects. As parr, now roughly twice that length and marked with dark stripes, they linger in fresh water for between one and three years.

A major change follows. Having turned silver, the 15 cm smolts head downstream and adapt to salt water. They then spend up to four years, and never less than one, feeding at sea. Once mature, the salmon undertake the journey back upstream to the very river of their birth. There the females spawn, and most adults die shortly afterwards, leaving the next generation to repeat the cycle.`,
        explanation: 'A strong Band 8: figures are selected to support a clear overview about growth and habitat instead of being listed mechanically. Cohesion is smooth ("The resulting alevins", "A major change follows"), and the range of structures and vocabulary ("concealed", "linger", "undertake the journey") is wide and precise.',
      },
    ],
  },
  {
    id: 'w1-process-a06',
    task: 1,
    category: 'process',
    prompt: 'The diagram below shows the process of making a traditional hard cheese on a dairy farm. Summarise the information by selecting and reporting the main features.',
    dataDescription: 'A linear diagram with nine stages. (1) Cows are milked. (2) The milk is heated gently in a large pot to about 32 degrees Celsius. (3) A bacterial starter culture is added and left for 45 minutes, which turns the milk slightly sour. (4) Rennet is added and the milk is left for about 40 minutes until it sets into a soft solid. (5) The solid is cut into small cubes, separating curds (solid) from whey (liquid). (6) The whey is drained off and collected to feed pigs. (7) Salt is mixed into the curds. (8) The curds are packed into a cloth-lined round mould and pressed for 24 hours. (9) The cheese is removed and stored on wooden shelves in a cool cellar to mature for 3 to 12 months, being turned regularly.',
    minWords: 150,
    timeMinutes: 20,
    sampleAnswers: [
      {
        band: 5,
        text: `The diagram show how cheese is make in a farm.

Firstly, farmer get milk from the cows. Then the milk is heat in a big pot at 32 degrees. After that, they put bacteria inside and wait 45 minutes, so the milk is a little sour. Next, they put rennet and wait 40 minutes. The milk become solid.

Then they cut it into small pieces. There are curds and whey. The whey is give to pigs for eating. The curds are mix with salt.

After, the curds are put in a mould and press for 24 hours. Finally, the cheese is keep in a cool room from 3 to 12 months and sometimes turn it. Then we can eat.`,
        explanation: 'Around Band 5: each stage is mentioned in order with its key figures, but there is no overview and the response is short. The passive is attempted repeatedly and usually formed wrongly ("is make", "is heat", "is keep"), which is a major weakness for a process description.',
      },
      {
        band: 6.5,
        text: `The diagram illustrates how a traditional hard cheese is made on a dairy farm.

Overall, there are nine stages in the process, beginning with milking cows and ending with a long period of storage. Heating, adding ingredients, separating and pressing are the main activities.

First, the cows are milked and the milk is gently heated to about 32 degrees Celsius in a large pot. A starter culture is then added, and the milk is left for 45 minutes until it becomes slightly sour. Next, rennet is added, and after around 40 minutes the milk turns into a soft solid.

This solid is cut into small cubes so that the curds are separated from the whey. The whey is drained and used as food for pigs, while the curds are mixed with salt. After that, they are put into a round mould lined with cloth and pressed for 24 hours. In the final stage, the cheese is placed on wooden shelves in a cool cellar, where it matures for three to twelve months and is turned regularly.`,
        explanation: 'A competent Band 6.5: there is an overview naming the start, end and main activities, and the passive is handled reliably. Vocabulary from the diagram is used well, though the writer adds little of their own and links stages in a fairly predictable way.',
      },
      {
        band: 8,
        text: `The diagram explains the traditional method by which milk is turned into hard cheese on a dairy farm.

Overall, this nine-step process first converts liquid milk into solid curds and then presses and ages them. While the early stages are completed within hours, maturation may last up to a year.

After milking, the milk is warmed to approximately 32 degrees Celsius. A bacterial starter is introduced and given 45 minutes to sour it slightly, whereupon rennet is stirred in. Roughly 40 minutes later, the mixture has set into a soft mass.

Cutting this mass into small cubes releases the liquid, known as whey, from the solid curds. Rather than being wasted, the whey is drained off and fed to pigs. The curds, meanwhile, are salted, packed into a circular mould lined with cloth and pressed for a full day.

Finally, the young cheese is transferred to wooden shelves in a cool cellar. Here it is left to mature for anything from three to twelve months, during which time it must be turned at regular intervals.`,
        explanation: 'A strong Band 8: the overview contrasts the quick early steps with the slow ageing, showing real selection of features. The writing combines accurate passives with varied structures ("whereupon", "Cutting this mass... releases", "Rather than being wasted") and natural, precise vocabulary.',
      },
    ],
  },
];

export default items;
