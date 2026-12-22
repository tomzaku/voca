import type { IeltsWritingQuestion } from '../../ieltsWriting';

const items: IeltsWritingQuestion[] = [
  {
    id: 'w1-process-a07',
    task: 1,
    category: 'process',
    prompt: 'The diagram below shows the life cycle of a frog. Summarise the information by selecting and reporting the main features.',
    dataDescription: 'A circular diagram of six stages. (1) In spring, a female frog lays a mass of several thousand eggs (frogspawn) in a pond. (2) After about 1 to 3 weeks, tadpoles hatch; they have long tails, breathe through gills and feed on algae. (3) At about 6 weeks, the back legs appear and lungs begin to develop. (4) At about 9 weeks, the front legs appear and the tail starts to shrink. (5) At about 12 weeks, the young frog (froglet), with only a short stump of a tail, breathes with lungs and leaves the water. (6) After 2 to 4 years, it is an adult frog, living on land and eating insects, and it returns to water to breed, starting the cycle again.',
    minWords: 150,
    timeMinutes: 20,
    sampleAnswers: [
      {
        band: 5,
        text: `The diagram is show the life of frog from egg to adult.

In spring, the female frog lay many eggs in the pond, about thousands eggs. After 1 to 3 weeks, the tadpole born. It has long tail and breathe by gill. It eat algae.

When it is 6 weeks, it have two back legs and lung start to grow. At 9 weeks it have front legs and the tail become short.

At 12 weeks, it is a small frog and it can go out of water. After 2 to 4 years it become big frog. It eat insects and live on the land. Then it go back to the water for make eggs again.`,
        explanation: 'Around Band 5: the order and timings are right, but there is no overview and the answer is well under 150 words. Errors such as "is show", "the tadpole born", "it have" and "for make" appear in most sentences, though the meaning remains clear.',
      },
      {
        band: 6.5,
        text: `The diagram shows how a frog develops from an egg into an adult.

Overall, there are six stages in the life cycle. The frog starts its life in water and later moves to the land, and its body changes a lot during this time.

First, in spring, a female frog lays several thousand eggs in a pond. These eggs hatch into tadpoles after about one to three weeks. Tadpoles have long tails, breathe through gills and eat algae.

At around six weeks, the tadpole grows back legs and its lungs start to develop. About three weeks later, the front legs appear and the tail begins to get shorter. By week twelve, it has become a froglet with a very short tail. It now uses its lungs to breathe and is able to leave the water.

Finally, after two to four years, the froglet becomes an adult frog. It lives on land and feeds on insects, but it goes back to water to breed, and the cycle begins again.`,
        explanation: 'A solid Band 6.5: the overview captures the move from water to land and the physical change, and the timeline is accurate and easy to follow. Language is correct but basic in places ("changes a lot", "get shorter", "goes back"), with limited variety in how stages are introduced.',
      },
      {
        band: 8,
        text: `The diagram illustrates the transformation of a frog from a tiny egg into a breeding adult.

Overall, the cycle comprises six stages, the most striking feature of which is the shift from an aquatic, gill-breathing creature to an air-breathing one able to live on land.

The process begins in spring, when a female releases several thousand eggs, collectively known as frogspawn, into a pond. Within one to three weeks these hatch into long-tailed tadpoles, which breathe through gills and feed on algae.

The next few weeks bring rapid physical change. Hind legs emerge at about six weeks, at which point the lungs also start to form, and the front limbs follow roughly three weeks later as the tail begins to shrink. By the twelfth week, only a stump of the tail remains, and the young froglet, now relying on its lungs, is ready to leave the pond.

Full maturity takes considerably longer, between two and four years. The adult lives on land, preying on insects, but returns to water in order to breed, thereby starting the cycle afresh.`,
        explanation: 'A strong Band 8: the overview identifies the central change in breathing and habitat rather than just counting stages. Time references are varied ("Within", "roughly three weeks later", "By the twelfth week") and vocabulary such as "aquatic", "emerge" and "preying on" is precise.',
      },
    ],
  },
  {
    id: 'w1-process-a08',
    task: 1,
    category: 'process',
    prompt: 'The diagram below shows how fish sauce is made using a traditional method in Vietnam. Summarise the information by selecting and reporting the main features.',
    dataDescription: 'A linear diagram with seven stages. (1) Fishing boats catch anchovies. (2) The fresh anchovies are mixed with sea salt at a ratio of three parts fish to one part salt. (3) The mixture is packed into a large wooden barrel; a layer of salt is added on top, followed by a bamboo mat weighed down with stones. (4) The barrel is left to ferment for about 12 months. (5) The liquid is drawn off through a tap at the bottom of the barrel; this first extraction is the highest-grade fish sauce. (6) Salted water is added to the remaining fish to produce a second, lower-grade sauce, and what is left is used as fertiliser. (7) The sauce is filtered and poured into bottles.',
    minWords: 150,
    timeMinutes: 20,
    sampleAnswers: [
      {
        band: 5,
        text: `The diagram show the way to make fish sauce in Vietnam.

First, fishermans catch anchovy in the sea. Then they mix fish with salt, three fish and one salt. Next, they put in a big wood barrel. On the top they put more salt, a bamboo mat and some stones for heavy.

They wait about 12 months for the fish is ferment. After that, they open the tap at the bottom and take the fish sauce. This is the best one. Then they add salt water and get the second sauce, it is not good like the first. The rest of fish is use for plant.

Finally, the sauce is filter and put into bottle to sell in the market.`,
        explanation: 'Around Band 5: the stages are all present and in order, but no overview is given. The ratio is expressed unclearly ("three fish and one salt"), and errors such as "fishermans", "for heavy" and "is ferment" show limited control of word forms and passives.',
      },
      {
        band: 6.5,
        text: `The diagram illustrates the traditional process of making fish sauce in Vietnam.

Overall, the process has seven stages, from catching fish to bottling the final product. The longest stage is fermentation, and two different grades of sauce are produced.

First, anchovies are caught by fishing boats. The fresh fish are then mixed with sea salt, using three parts of fish for one part of salt. After that, the mixture is put into a large wooden barrel. Another layer of salt is added on top, and it is covered with a bamboo mat which is held down by stones.

The barrel is then left for around 12 months so that the fish can ferment. When this is finished, the liquid is taken out through a tap at the bottom. This first sauce is the best quality. Next, salted water is added to the fish that remain in order to make a second sauce of lower quality, and the leftovers are used as fertiliser. In the last step, the sauce is filtered and poured into bottles.`,
        explanation: 'A competent Band 6.5: the overview usefully notes the long fermentation and the two grades, and the details are accurate. Sentence patterns are fairly uniform and word choices such as "put into", "taken out" and "When this is finished" are serviceable rather than sophisticated.',
      },
      {
        band: 8,
        text: `The diagram details the traditional Vietnamese technique for producing fish sauce from anchovies.

Overall, it is a seven-step process that relies on just two main ingredients, fish and salt. It is notably slow, owing to a year-long fermentation, and yields two grades of sauce, with even the final residue being put to use.

Once the anchovies have been landed, they are combined with sea salt in a ratio of three to one and packed into a large wooden barrel. The contents are topped with a further layer of salt and then a bamboo mat, on which stones are placed to weigh everything down.

The barrel is subsequently left undisturbed for about twelve months. At the end of this period, liquid is drawn from a tap near the base, and this first extraction is prized as the finest sauce. Brine is then added to the fish left behind to obtain an inferior second batch, after which the remaining solids serve as fertiliser. Finally, the sauce is filtered and bottled.`,
        explanation: 'A strong Band 8: the overview synthesises ingredients, timescale, grades and the lack of waste instead of merely listing steps. Topic vocabulary ("landed", "brine", "residue", "first extraction") is used naturally, and the grammar is varied and essentially error-free.',
      },
    ],
  },
  {
    id: 'w1-process-a09',
    task: 1,
    category: 'process',
    prompt: 'The diagram below shows how cacao pods are turned into homemade chocolate. Summarise the information by selecting and reporting the main features.',
    dataDescription: 'A linear diagram with nine stages. (1) Ripe yellow pods are cut from cacao trees. (2) The pods are split open and the white beans and pulp are scooped out. (3) The beans are covered with banana leaves in a wooden box and left to ferment for 5 to 7 days. (4) They are dried in the sun for about one week. (5) The dried beans are roasted in an oven at 120 degrees Celsius. (6) The shells are cracked and blown away, leaving small pieces called nibs. (7) The nibs are ground on a stone into a thick paste. (8) Sugar and milk powder are added to the paste and mixed. (9) The liquid chocolate is poured into moulds, cooled until hard, and wrapped.',
    minWords: 150,
    timeMinutes: 20,
    sampleAnswers: [
      {
        band: 5,
        text: `The diagram show how to make chocolate at home from cacao.

First, we cut the yellow pods from tree. Then open them and take the white beans out. Next, the beans put in a wood box with banana leaves for 5 to 7 days. After that, they are dry under sun one week.

Then we roast the beans in oven with 120 degrees. We break the shell and blow it, so we have nibs. The nibs are grind on stone and become a paste.

Next, add sugar and milk powder and mix together. At the end, pour it into mould and wait it cold and hard. Then wrap the chocolate and it is finish.`,
        explanation: 'Around Band 5: the steps are followed correctly, but the response is short and has no overview. It slips between "we" and faulty passives ("the beans put", "are grind", "it is finish"), and "wait it cold" shows limited control of verb patterns.',
      },
      {
        band: 6.5,
        text: `The diagram shows the process of making homemade chocolate from cacao pods.

Overall, there are nine stages. The beans are first taken from the pods and prepared, and after that they are made into chocolate. Some stages, such as fermenting and drying, take several days.

To begin with, ripe yellow pods are cut from cacao trees. They are opened, and the white beans and pulp are removed. The beans are then put in a wooden box, covered with banana leaves and left to ferment for five to seven days. Following this, they are dried in the sun for about a week.

Once dry, the beans are roasted in an oven at 120 degrees Celsius. Their shells are cracked and blown away, leaving small pieces that are called nibs. These nibs are ground on a stone until they become a thick paste. Sugar and milk powder are then mixed into the paste. Finally, the liquid chocolate is poured into moulds and allowed to cool until it is hard, before being wrapped.`,
        explanation: 'A good Band 6.5: the overview divides preparation from chocolate making and notes the slow stages, and passives are used confidently. Cohesion is clear but conventional, and general verbs such as "taken", "put" and "made into" limit lexical range.',
      },
      {
        band: 8,
        text: `The diagram depicts how chocolate can be made by hand, starting with pods harvested from cacao trees.

Overall, the nine-stage process falls into two phases: the slow curing of the beans, which lasts around a fortnight, and their conversion into wrapped bars.

First, ripe yellow pods are cut down and split open so that the white beans and surrounding pulp can be scooped out. The beans are placed in a wooden box beneath a covering of banana leaves, where they ferment for between five and seven days. A further week or so of sun drying completes this preparatory phase.

The beans are then roasted at 120 degrees Celsius, after which their shells are cracked and blown away to leave fragments known as nibs. Grinding these on a stone produces a thick paste, which is blended with sugar and milk powder. The resulting liquid is finally poured into moulds, left to cool until it sets firm, and wrapped.`,
        explanation: 'A strong Band 8: the two-phase overview, with a sensible estimate of the curing time, gives the report a clear shape. It is concise yet complete, with accurate, varied structures and well-chosen words such as "curing", "scooped out" and "sets firm".',
      },
    ],
  },
  {
    id: 'w1-process-a10',
    task: 1,
    category: 'process',
    prompt: 'The diagram below shows the life cycle of a sea turtle. Summarise the information by selecting and reporting the main features.',
    dataDescription: 'A circular diagram showing stages on a beach and in the ocean. (1) At night, an adult female crawls onto a sandy beach, digs a nest and lays about 100 eggs, then covers them with sand and returns to the sea. (2) The eggs incubate in the warm sand for about 60 days; the temperature of the sand determines the sex of the young. (3) Hatchlings dig out together at night and crawl to the sea; many are eaten by birds and crabs on the way. (4) Young turtles drift in the open ocean among floating seaweed for several years. (5) Juveniles move to shallow coastal feeding grounds, where they grow. (6) At 20 to 30 years old they become adults and mate at sea. (7) Females return to the beach where they were born to lay eggs.',
    minWords: 150,
    timeMinutes: 20,
    sampleAnswers: [
      {
        band: 5,
        text: `The picture show the life cycle of sea turtle.

At night, the mother turtle go to the beach and dig a hole. She lay about 100 eggs and put sand on them, then she go back the sea. The eggs stay in warm sand 60 days. The hot of sand decide the baby is male or female.

Then baby turtles come out in the night and walk to the sea. Birds and crabs eat many of them. In the ocean, they live with seaweed for some years. After that they go to shallow water and eat and grow.

When they are 20 to 30 years old, they are adult and they mate. The female come back to the same beach for lay eggs.`,
        explanation: 'Around Band 5: the information is mostly complete and in order, but there is no overview and the answer is under length. "The hot of sand", "go back the sea" and missing third-person endings are typical errors that reduce accuracy.',
      },
      {
        band: 6.5,
        text: `The diagram illustrates the life cycle of a sea turtle.

Overall, the turtle's life has several stages that take place on the beach and in the ocean. It takes many years to become an adult, and females finally return to where they were born.

The cycle begins when a female comes onto a sandy beach at night, digs a nest and lays around 100 eggs. She covers them with sand and goes back to the sea. The eggs stay in the warm sand for about 60 days, and the temperature decides whether the babies will be male or female.

After hatching, the young turtles dig their way out together at night and crawl towards the water, although many are eaten by birds and crabs. Those that survive float in the open ocean among seaweed for several years. They then move to shallow areas near the coast to feed and grow. At the age of 20 to 30, they become adults and mate in the sea, after which the females return to their birth beach to lay eggs.`,
        explanation: 'A solid Band 6.5: the overview covers setting, long maturation and the return home, and the figures are correct. Some phrasing is loose ("the temperature decides", "the babies", "shallow areas") and the structures, while accurate, are not especially varied.',
      },
      {
        band: 8,
        text: `The diagram traces the life of a sea turtle from a buried egg to a breeding adult.

Overall, although the cycle starts and ends on a sandy beach, most of it is spent at sea. It is also a lengthy one, since turtles do not reproduce until they are at least 20 years old.

Under cover of darkness, a female hauls herself ashore, excavates a nest and deposits roughly 100 eggs, which she covers before returning to the water. Incubation lasts about two months, during which the warmth of the sand determines whether each turtle will be male or female.

The hatchlings emerge together, again at night, and scramble towards the ocean, with many falling prey to birds and crabs. Survivors spend several years drifting in open water, sheltered among floating seaweed, before relocating to shallow coastal feeding grounds where they continue to grow. Maturity is reached between the ages of 20 and 30. After mating offshore, females make their way back to the very beach on which they hatched, and the cycle is renewed.`,
        explanation: 'A strong Band 8: the overview draws two real conclusions, about where and how long, rather than restating the stages. Vivid but accurate vocabulary ("hauls herself ashore", "excavates", "falling prey to") and flexible complex sentences are well controlled throughout.',
      },
    ],
  },
  {
    id: 'w1-process-a11',
    task: 1,
    category: 'process',
    prompt: 'The diagram below shows the life cycle of a bean plant. Summarise the information by selecting and reporting the main features.',
    dataDescription: 'A circular diagram of seven stages with approximate days after planting. (1) Day 0: a dry bean seed is planted in moist soil. (2) Days 2 to 5: the seed absorbs water, its coat splits and a root grows downwards (germination). (3) Days 6 to 10: a shoot pushes up above the soil carrying two seed leaves, which supply stored food. (4) Days 11 to 30: true leaves open and the plant makes its own food using sunlight; the seed leaves wither and fall off. (5) Days 35 to 45: flowers appear and are pollinated by insects such as bees. (6) Days 50 to 60: the flowers die and green seed pods develop. (7) Days 80 to 90: the pods turn brown and dry, then split open, scattering new seeds onto the soil, and the cycle starts again.',
    minWords: 150,
    timeMinutes: 20,
    sampleAnswers: [
      {
        band: 5,
        text: `The diagram show how a bean plant grow from seed.

First, the dry seed is planted in the wet soil. From day 2 to 5, the seed drink water and it is broken, then the root go down. Next, from day 6 to 10, a shoot grow up with two seed leaf.

After that, day 11 to 30, the true leaves open. The plant make food by sunlight and the seed leaves fall. Then day 35 to 45 there are flowers. Bees help the flowers.

Next, the flowers die and the pods is appear. In day 80 to 90, the pods become brown and dry. They open and seeds fall to the ground. So a new plant can grow again.`,
        explanation: 'Around Band 5: the timeline is followed accurately, but there is no overview and the response is short. Errors such as "seed leaf", "the pods is appear" and "In day 80", and vague wording like "Bees help the flowers", limit both accuracy and vocabulary.',
      },
      {
        band: 6.5,
        text: `The diagram shows the stages of growth of a bean plant over about three months.

Overall, there are seven stages in the cycle. A single seed grows into a plant with leaves and flowers, which then produces pods containing new seeds.

First, a dry seed is planted in moist soil. Between days two and five, it takes in water, the seed coat splits and a root grows downwards. From day six to day ten, a shoot comes up above the ground with two seed leaves, which give the plant stored food.

In the period from day 11 to day 30, true leaves open and the plant begins to make its own food from sunlight, while the seed leaves dry up and fall off. Flowers appear between days 35 and 45, and they are pollinated by insects such as bees. After the flowers die, green pods develop from day 50 to day 60. Finally, at around 80 to 90 days, the pods become brown and dry and split open, so the seeds fall onto the soil and the cycle begins again.`,
        explanation: 'A competent Band 6.5: the overview summarises the progression from seed to new seeds, and all the time periods are reported correctly. However, the repeated "from day... to day..." framing makes the body rather mechanical.',
      },
      {
        band: 8,
        text: `The diagram outlines how a bean plant grows, reproduces and gives rise to a new generation.

Overall, the cycle takes roughly three months and consists of seven stages. The early part is devoted to establishing roots and leaves, whereas the later part centres on producing seeds.

After being sown in damp soil, the dry seed swells with water, and within five days its coat has split to let a root push downwards. A shoot then breaks through the surface, bearing two seed leaves whose stored food sustains the young plant. These wither once true leaves have unfolded, between days 11 and 30, enabling the plant to manufacture food from sunlight.

Flowering follows at around five to six weeks, when bees and other insects carry out pollination. As the blooms die, green pods form in their place, usually by day 60. These are then left to ripen until, some 80 to 90 days after planting, they turn brown and brittle and burst open. The seeds scattered on the ground are thus ready to begin the process anew.`,
        explanation: 'A strong Band 8: the overview separates growth from reproduction, and dates are woven in selectively rather than recited. Cause and timing are linked fluently ("enabling...", "As the blooms die", "until..."), with precise choices such as "sustains", "wither" and "brittle".',
      },
    ],
  },
];

export default items;
