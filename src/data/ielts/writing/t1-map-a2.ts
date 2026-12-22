import type { IeltsWritingQuestion } from '../../ieltsWriting';

const items: IeltsWritingQuestion[] = [
  {
    id: 'w1-map-a07',
    task: 1,
    category: 'map',
    prompt: 'The maps below show a village in a river delta in 2000 and in 2022. Summarise the information by selecting and reporting the main features, and make comparisons where relevant.',
    dataDescription: `In both maps a river flows along the northern edge of the village and the sea lies to the south.

2000: A canal runs from the river south through the middle of the village towards the sea. Wooden houses line both banks of the canal. Rice fields cover all the land to the west and east of the houses. A small market stands on the river bank at the northern end of the canal, with a boat landing beside it. A wooden footbridge crosses the canal in the centre. A belt of mangrove forest runs along the whole southern coast. There are only narrow dirt paths, and no road.

2022: The rice fields to the east have been replaced by shrimp ponds, while the rice fields to the west remain. The mangrove belt is now much thinner in the east, next to the shrimp ponds, but unchanged in the west. The houses are now brick and there are more of them, extending west from the northern end of the canal along the river. A paved road runs from west to east across the middle of the village, crossing the canal on a concrete bridge that has replaced the footbridge. The market has been enlarged, the boat landing remains, and a primary school and a health clinic have been built west of the canal, south of the road.`,
    minWords: 150,
    timeMinutes: 20,
    sampleAnswers: [
      {
        band: 5,
        text: `The maps show a village in river delta in 2000 and 2022.

Overall, the village is developed and have more buildings.

In 2000, there was a canal in the middle and wooden houses beside it. There were many rice fields. The market was near the river and there was a boat landing. Mangrove forest was in the south.

In 2022, the rice fields in east changed to shrimp ponds. The mangrove is less than before in the east. Houses are brick now and there are more houses. They build a road and a concrete bridge instead of wood bridge. The market is more large. There are also a school and a clinic.

The life of people in village is more convenient, but the nature is decrease.`,
        explanation: 'Around Band 5-5.5: it has an overview and covers the main changes, but several locations are missing, for example where the school, clinic and new houses are. Errors such as "is developed and have", "more large" and "nature is decrease" recur, and the answer is under the required length.',
      },
      {
        band: 6.5,
        text: `The maps illustrate the changes in a delta village between 2000 and 2022.

Overall, the village has grown and gained better infrastructure, but some farmland and mangrove forest have been lost or changed.

In 2000, wooden houses stood along both sides of a canal, which ran from the river in the north towards the sea. Rice fields surrounded the houses to the west and east. There was a small market next to a boat landing, and a mangrove forest grew along the southern coast.

By 2022, the rice fields on the eastern side had been replaced by shrimp ponds, and the mangroves near them had become much thinner. The western fields, however, stayed the same.

The village itself had also developed. There were more houses, which were now made of brick, and some of them had spread west along the river. A paved road had been built from west to east, with a concrete bridge over the canal. In addition, the market was bigger, and a school and a health clinic had been opened west of the canal.`,
        explanation: 'A Band 6.5 response: the overview is accurate, the farming change is separated from the building changes and the past perfect is used well. It is still a fairly straightforward report with simple comparison and basic word choices such as "bigger" and "stayed the same".',
      },
      {
        band: 8,
        text: `The maps show how a riverside village in a delta was transformed between 2000 and 2022.

Overall, the settlement became larger and far better equipped, while its eastern side turned from rice growing to shrimp farming, apparently at some cost to the coastal mangroves.

Initially, the village consisted of wooden houses flanking a canal that led south from the river, with rice fields stretching away on either side. Its amenities were limited to a small market with a boat landing, and only dirt paths and a wooden footbridge linked its parts.

Twenty-two years later, the western paddies were still being cultivated, but those to the east had given way to shrimp ponds, beside which the mangrove belt had thinned considerably. In the west, by contrast, the forest was intact.

Meanwhile, brick houses had replaced the wooden ones and spread westwards along the river bank. A paved road now cut across the village from west to east, spanning the canal by means of a concrete bridge. South of this road, west of the canal, a primary school and a health clinic had appeared, and the market had also been enlarged.`,
        explanation: 'A Band 8 answer: it contrasts east with west to make the land-use change clear and keeps the built environment in its own paragraph. The wording is varied and exact ("flanking", "paddies", "given way to"), and the cautious "apparently" presents the link between shrimp ponds and mangroves as interpretation, not fact.',
      },
    ],
  },
  {
    id: 'w1-map-a08',
    task: 1,
    category: 'map',
    prompt: 'The maps below show the harbour district of a port city in 2000 and in 2024. Summarise the information by selecting and reporting the main features, and make comparisons where relevant.',
    dataDescription: `In both maps the harbour lies to the west and the city lies to the east.

2000: Three cargo piers extend west into the harbour: a northern, a central and a southern pier. A container storage yard runs from north to south along the waterfront. East of the yard, a busy highway runs from north to south and separates the city from the water. East of the highway are office blocks in the north, an old customs house in the centre and warehouses in the south. A ferry terminal stands at the foot of the southern pier.

2024: The northern pier has been removed. The central pier now has a floating swimming pool at its far end. The southern pier is used by cruise ships. The container yard has been replaced by a waterfront promenade with gardens. The highway has been moved into a tunnel and a cycle lane and wide pavement run along its former route. The office blocks remain. The customs house has been turned into a food hall. The warehouses have been demolished and replaced by high-rise apartments. The ferry terminal is still at the foot of the southern pier and has been enlarged.`,
    minWords: 150,
    timeMinutes: 20,
    sampleAnswers: [
      {
        band: 4.5,
        text: `The maps is about harbour district in 2000 and 2024.

In 2000 there are three piers for cargo and a container yard. Also has highway, offices, customs house, warehouses and ferry terminal.

In 2024 the north pier is not have. The middle pier has swimming pool. The south pier for cruise ship. Container yard become a promenade with garden. Highway go to tunnel underground and have cycle lane. Customs house is food hall now. Warehouse is destroy and build apartment very high. Ferry terminal is bigger.

Overall, this area is not for industry now. It is for people relax and tourist.`,
        explanation: 'Around Band 4.5-5: the important changes and a brief overview are present, but the response is much shorter than 150 words and the first paragraph is little more than a list. Verb forms are often wrong ("is not have", "is destroy and build") and several sentences have no verb or subject.',
      },
      {
        band: 6,
        text: `The maps show a harbour district in a port city in 2000 and 2024.

Overall, the district changed from an area for cargo into an area for leisure and living, and it became easier for people to reach the water.

In 2000, there were three cargo piers in the west and a container yard along the waterfront. Next to the yard, there was a busy highway. On the east side of the highway, there were office blocks, a customs house and warehouses. There was also a ferry terminal near the southern pier.

In 2024, the northern pier was removed. The central pier had a floating swimming pool and the southern pier was used by cruise ships. The container yard changed into a promenade with gardens. The highway was put into a tunnel, and there was a cycle lane on the old road.

The customs house became a food hall and the warehouses were replaced by high-rise apartments. The offices did not change, and the ferry terminal became larger.`,
        explanation: 'A Band 6 answer: it has a sensible overview and reports the features accurately and in order. The language is repetitive ("there were", "became", "changed into"), and the past simple is used where "had been removed" would show the changes more clearly.',
      },
      {
        band: 7.5,
        text: `The maps compare the harbour district of a port city in 2000 with the same area in 2024.

Overall, a working dockside dominated by freight and traffic was remodelled into a residential and leisure quarter with direct access to the water.

The waterfront saw the greatest change. The container yard that had lined it in 2000 was replaced by a promenade with gardens, and the highway behind it was buried in a tunnel, leaving room for a cycle lane and a wide pavement. Of the three cargo piers, the northern one was removed altogether, the central one acquired a floating swimming pool at its far end, and the southern one was given over to cruise ships.

Further east, the pattern was more mixed. The office blocks in the north were retained, and the customs house survived, albeit in a new role as a food hall. The southern warehouses, however, were demolished to make way for high-rise apartments. The only transport facility to stay in place was the ferry terminal, which had also been enlarged by 2024.`,
        explanation: 'A Band 7.5-8 response: it is organised by zone, handles the three piers in one well-controlled sentence and uses strong vocabulary ("remodelled", "given over to", "albeit"). The closing claim about "the only transport facility" is slightly loose, since cruise ships and a cycle lane also involve transport, which keeps it just short of the highest band.',
      },
    ],
  },
  {
    id: 'w1-map-a09',
    task: 1,
    category: 'map',
    prompt: 'The maps below show a suburban neighbourhood in 1985 and in 2015. Summarise the information by selecting and reporting the main features, and make comparisons where relevant.',
    dataDescription: `In both maps a railway line runs from west to east along the southern edge of the neighbourhood, and Oak Avenue runs from north to south through the middle.

1985: There is no railway station. Large detached houses with big gardens fill the north-west. A dairy farm occupies the north-east. A row of local shops (a butcher, a baker and a greengrocer) stands on the west side of Oak Avenue in the south-west. A sports field lies in the south-east. Oak Avenue ends at a level crossing over the railway.

2015: A railway station with a car park has been built in the south-east, on the former sports field. The detached houses in the north-west have been replaced by blocks of flats. The dairy farm has gone and the north-east is now covered with terraced houses, with a primary school in the far north-east corner. The row of local shops has been replaced by a supermarket. A roundabout has been added in the centre of Oak Avenue, with a new road running east from it into the new housing. The level crossing has been replaced by a road bridge over the railway.`,
    minWords: 150,
    timeMinutes: 20,
    sampleAnswers: [
      {
        band: 5,
        text: `These maps show a neighbourhood in 1985 and 2015.

In 1985, there was large houses in the north west and a dairy farm in the north east. In the south there was some local shops and a sports field. Oak Avenue was in the middle.

In 2015, many things changed. The large houses became blocks of flats. The farm was disappeared and there are terraced houses and a primary school. The shops became a supermarket. They build a railway station with car park in the south east. Also there is a roundabout and a new road to the east. The level crossing changed to bridge.

Overall, there are more people live in this area and it has more facility than 1985.`,
        explanation: 'Around Band 5.5: it follows a clear order with some correct compass directions and ends with a reasonable overview. Errors such as "there was large houses", "was disappeared" and "more people live", together with very similar sentence patterns and slight under-length, hold it back.',
      },
      {
        band: 6.5,
        text: `The maps show how a suburban neighbourhood developed between 1985 and 2015.

Overall, the area became much more crowded and urban, with more housing and better transport links, while the farm and the sports field disappeared.

In 1985, large detached houses were located in the north-west, and there was a dairy farm in the north-east. The southern part had a row of small shops on the west side of Oak Avenue and a sports field on the east side.

By 2015, the detached houses had been replaced by blocks of flats, and terraced houses had been built on the farmland, together with a primary school in the corner. A supermarket had taken the place of the local shops.

Transport had also improved. A railway station with a car park had been constructed on the sports field. Furthermore, a roundabout had been added on Oak Avenue, with a new road leading east, and the level crossing had been replaced by a road bridge.`,
        explanation: 'A Band 6.5-7 answer: the overview is effective and grouping the transport changes together shows good organisation. Grammar is accurate, but the structures are mainly repeated passives and linking devices like "also" and "Furthermore" are fairly predictable.',
      },
      {
        band: 8,
        text: `The maps illustrate three decades of change in a suburb bounded to the south by a railway.

Overall, the neighbourhood was developed far more intensively by 2015, losing its open land to housing and transport infrastructure.

North of the centre, the changes were chiefly residential. The spacious detached houses and gardens in the north-west made way for blocks of flats, while the dairy farm opposite was built over with terraced housing, complete with a primary school in the far corner. To serve these new homes, a road was laid eastwards from a new roundabout on Oak Avenue.

The southern part of the area was altered just as markedly. In 1985, it had offered a butcher, a baker and a greengrocer west of the avenue and a sports field to the east. The three shops were subsequently supplanted by a single supermarket, and the playing field by a railway station with its own car park. Finally, the level crossing at the foot of Oak Avenue, once the only feature connected with the line, gave way to a road bridge.`,
        explanation: 'A Band 8 response: the north/south division gives it a logical shape, and the earlier and later states are woven together so that comparison is constant. Verbs such as "made way for", "built over" and "supplanted" show a wide, precise range with no significant errors.',
      },
    ],
  },
  {
    id: 'w1-map-a10',
    task: 1,
    category: 'map',
    prompt: 'The maps below show a coal-mining town in 1970 and the same town today. Summarise the information by selecting and reporting the main features, and make comparisons where relevant.',
    dataDescription: `1970: A coal mine with mine buildings occupies the north of the town. Next to it, in the north-east, is a large waste heap. A railway line runs from the mine south to the southern edge of the town, carrying coal. Miners’ houses stand in rows in the centre, west of the railway. A main street with a few shops and a pub runs from west to east south of the houses. A polluted stream flows from west to east along the southern edge. There is no vegetation of note.

Today: The mine has closed and its main building is now a mining museum. The waste heap has been planted with trees and is now a wooded hill with a walking path to a viewpoint at the top. The railway has been removed and replaced by a cycle path along the same route. The miners’ houses remain, and a new housing development has been built to the west of them. The shops and pub are still on the main street, and a hotel has been added at its eastern end. The stream has been cleaned and now has a fishing area. A business park has been built in the south-west, between the main street and the stream.`,
    minWords: 150,
    timeMinutes: 20,
    sampleAnswers: [
      {
        band: 4.5,
        text: `The maps show a coal mining town in 1970 and today.

In 1970, there is a coal mine in north and a big waste heap. A railway go from mine to south. There are houses for miner and some shops and pub. The stream is very dirty.

Today, the mine is close and it is museum. The waste heap have many trees and people can walking to top. The railway is change to cycle path. There are new houses in west. There is a hotel and a business park. The stream is clean and people can fishing.

I think the town is more beautiful and green today than in the past.`,
        explanation: 'Around Band 4.5-5: it picks out the main transformations, but there is no true overview, only a personal opinion at the end, and it is well under 150 words. Basic verb errors ("is close", "can walking", "is change", "can fishing") are frequent.',
      },
      {
        band: 6,
        text: `The maps show the differences in a coal-mining town between 1970 and today.

Overall, the town is not a mining town any more, and it has become greener with more places for tourists and businesses.

In 1970, there was a coal mine in the north and a large waste heap in the north-east. A railway carried coal from the mine to the south. The miners lived in rows of houses in the centre, and there was a main street with some shops and a pub. The stream in the south was polluted.

Today, the mine is closed and the main building is used as a museum. The waste heap has been covered with trees, and there is a path to a viewpoint. A cycle path has replaced the railway.

The old houses, shops and pub are still there. However, there are some new houses in the west, a hotel on the main street and a business park in the south-west. The stream is now clean and people can fish there.`,
        explanation: 'A Band 6 answer: there is a clear overview, the content is complete and the grammar is largely accurate. It relies on simple clauses and everyday vocabulary ("more places", "still there"), so comparisons between the two periods are not developed much.',
      },
      {
        band: 7.5,
        text: `The maps contrast a coal-mining town in 1970 with its present-day appearance.

Overall, the closure of the mine has allowed an industrial landscape to be turned into a greener place geared towards tourism, business and housing, although the heart of the old community survives.

The clearest changes are to the former industrial sites. In 1970, the north was taken up by the mine and, to its east, a bare waste heap. Today, the principal mine building houses a mining museum, while the heap has been planted to create a wooded hill with a path leading up to a viewpoint. Similarly, the railway that once carried coal southwards has been converted into a cycle route, and the once polluted stream is now clean enough for fishing.

By comparison, the miners’ terraces, shops and pub remain. Around them, however, there has been new construction: a housing development to the west of the old homes, a hotel at the eastern end of the main street and a business park between that street and the stream in the south-west.`,
        explanation: 'A Band 7.5-8 answer: the overview is insightful and the body is split between what was converted and what survived with additions. Comparative devices ("Similarly", "By comparison", "once polluted... now clean enough") are used naturally; the last sentence is dense and a little list-like.',
      },
    ],
  },
  {
    id: 'w1-map-a11',
    task: 1,
    category: 'map',
    prompt: 'The maps below show a town on a river estuary in 1990 and in 2020. Summarise the information by selecting and reporting the main features, and make comparisons where relevant.',
    dataDescription: `In both maps a wide river estuary runs from west to east and divides the area into a north bank and a south bank.

1990: The town is entirely on the north bank. It has a town centre with shops, a hospital to the west of the centre and houses to the east. A ferry crosses the estuary from a landing in the town centre to a landing on the south bank. The south bank has only a small hamlet beside the ferry landing, surrounded by fields and, in the south-east, a wood. A road leads north out of the town.

2020: A road bridge crosses the estuary just west of the town centre, and the ferry service has closed; the old landing on the north bank is now a small marina. The road from the north now continues over the bridge and south across the south bank. The hamlet has grown into a large residential area with a secondary school. An industrial estate has been built south-west of the bridge. The wood in the south-east remains. On the north bank, the town centre shops remain, the hospital has been extended and the houses to the east have been joined by a retail park further east.`,
    minWords: 150,
    timeMinutes: 20,
    sampleAnswers: [
      {
        band: 5,
        text: `The maps show a town near river in 1990 and 2020.

Overall, the south side of the river changed much more than the north side.

In 1990, the town was in the north bank. There were shops, hospital and houses. People used ferry to go to south bank. The south had only small hamlet, fields and a wood.

In 2020, a bridge was build and the ferry was stop. The old ferry place became a marina. In the south, the hamlet became a big residential area and have a secondary school. There is also industrial estate. The wood is still there.

In the north, the shops are same, the hospital is more bigger and there is a new retail park in the east.`,
        explanation: 'Around Band 5-5.5: a useful overview compares the two banks, which is a strength, but the detail is thin and the answer is under 150 words. Errors like "was build", "was stop", "and have" and "more bigger", plus missing articles, limit the score.',
      },
      {
        band: 6.5,
        text: `The maps show the development of a town on a river estuary between 1990 and 2020.

Overall, the construction of a bridge led to considerable growth, particularly on the south bank, which had been mostly rural in 1990.

In 1990, the whole town was on the north bank, with shops in the centre, a hospital to the west and houses to the east. A ferry connected it with a small hamlet on the south bank, where there were mainly fields and a wood.

By 2020, a road bridge had been built to the west of the town centre, and the ferry had stopped running. Its landing on the north side had been turned into a marina.

The south bank had changed a lot. The hamlet had grown into a large residential area with a secondary school, and an industrial estate had been built south-west of the bridge. Only the wood remained the same. On the north side, the hospital had been extended and a retail park had appeared in the east.`,
        explanation: 'A Band 6.5-7 response: the overview links the bridge to the growth, and positions and tenses are handled accurately. To reach a higher band it would need more varied phrasing than "had been built" and "changed a lot", and fuller treatment of the new road route south of the bridge.',
      },
      {
        band: 8,
        text: `The two maps illustrate how a town on an estuary expanded between 1990 and 2020.

Overall, the replacement of a ferry by a road bridge coincided with the town spreading across the water, so that the once rural south bank saw far more change than the established north.

In 1990, urban life was confined to the north side, where a central shopping area was flanked by a hospital to the west and housing to the east. The south bank, reached only by boat, consisted of little more than a hamlet amid fields, with woodland in the south-east.

Thirty years on, a bridge just west of the centre carried the road from the north straight across the estuary and onwards to the south. Alongside it, the hamlet had swelled into a sizeable residential district with its own secondary school, and an industrial estate had sprung up to the south-west of the crossing, leaving the wood as the main survivor of the old landscape.

North of the water, changes were modest: the hospital was enlarged, a retail park was added at the eastern edge, and the redundant ferry landing became a marina.`,
        explanation: 'A Band 8 answer: the overview compares the two banks and words the connection with the bridge carefully ("coincided with"), and each bank is then treated in turn. The language is fluent and varied ("confined to", "swelled into", "sprung up", "redundant") with well-controlled complex sentences.',
      },
    ],
  },
];

export default items;
