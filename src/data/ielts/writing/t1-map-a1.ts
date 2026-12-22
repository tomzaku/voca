import type { IeltsWritingQuestion } from '../../ieltsWriting';

const items: IeltsWritingQuestion[] = [
  {
    id: 'w1-map-a01',
    task: 1,
    category: 'map',
    prompt: 'The maps below show the changes that took place in a coastal fishing village between 1990 and the present day. Summarise the information by selecting and reporting the main features, and make comparisons where relevant.',
    dataDescription: `In both maps the sea lies to the south, and a coast road runs from west to east just inland of the shore.

1990: A wooden jetty with small fishing boats extends south into the sea at the centre of the shoreline. A fish market stands directly north of the jetty, between the shore and the coast road. Fishermen’s cottages line the north side of the road in the centre. To the west of the village is a sandy beach backed by sand dunes. To the east is an area of salt marsh. The land north of the cottages is farmland, and a small shop stands at the western end of the row of cottages.

Present day: The jetty has been replaced by a larger marina with yachts. The fish market has become a row of seafood restaurants. The cottages remain but have been converted into holiday homes, and the shop is now a café. The sand dunes west of the village have been removed and a large hotel stands in their place, facing the beach, which is unchanged. The salt marsh to the east has been drained and is now a car park. Part of the farmland to the north has become a housing estate, linked to the coast road by a new road running north to south; the rest is still farmland.`,
    minWords: 150,
    timeMinutes: 20,
    sampleAnswers: [
      {
        band: 5,
        text: `The maps show a fishing village in 1990 and now. It is near the sea.

In 1990, the village have a jetty for fishing boat and a fish market. There are some cottages of fishermen and a shop. In the west there is beach and sand dunes. In the east is salt marsh and in the north is farm.

Now the village is very different. The jetty changed to a marina with yachts. The fish market is become restaurants. The cottages are holiday homes now and the shop is a café. A big hotel was build in the west where the sand dunes. The salt marsh is now car park. There are also many new houses in the north and a new road.

In conclusion, the village changed from fishing to tourism and it is more modern than before.`,
        explanation: 'Around Band 5: the main changes are all there and the closing line spots the move from fishing to tourism, but there is no separate overview near the start and the answer is under 150 words. It mostly lists 1990 and then the present in simple sentences, with repeated errors such as "the village have", "is become", "was build" and "where the sand dunes".',
      },
      {
        band: 6.5,
        text: `The two maps illustrate how a coastal fishing village has developed since 1990.

Overall, the village has been transformed from a fishing community into a tourist destination, with several new buildings and facilities replacing natural areas.

In 1990, there was a wooden jetty on the south coast, with a fish market just north of it. A row of fishermen’s cottages and a small shop stood beside the coast road. There were sand dunes to the west, a salt marsh to the east and farmland to the north.

Today, the jetty has been replaced by a larger marina for yachts, and seafood restaurants have taken the place of the fish market. The cottages have been converted into holiday homes, while the shop is now a café.

There have also been big changes around the village. A large hotel has been built on the former sand dunes next to the beach, and the salt marsh has been turned into a car park. In addition, part of the farmland has become a housing estate, which is connected to the coast road by a new road.`,
        explanation: 'A solid Band 6.5: there is a clear overview, every change is covered, and passives such as "has been converted" and "has been turned into" are used accurately. It stops short of Band 7 because the body follows a description of 1990 and then a list of changes, with limited comparison and little mention of what stayed the same, such as the beach and the remaining farmland.',
      },
      {
        band: 8,
        text: `The maps compare a seaside fishing village as it was in 1990 with its appearance today.

Overall, the settlement has shifted decisively from fishing towards tourism, and it has expanded at the expense of its natural surroundings. Its basic layout, however, with the coast road running parallel to the southern shore, is still recognisable.

The most striking changes are along the seafront. The modest wooden jetty used by fishing boats has given way to a larger marina for yachts, while the fish market behind it has been replaced by a row of seafood restaurants. Just across the road, the fishermen’s cottages survive, although they are now holiday homes, and the neighbouring shop has become a café.

Development has also spread outwards. To the west, the sand dunes have been cleared to make way for a large hotel overlooking the beach, which itself remains unchanged. On the opposite side of the village, the salt marsh has been drained and converted into a car park. Finally, a housing estate now occupies part of the farmland to the north, linked to the coast road by a newly built road, although the rest of the fields are still cultivated.`,
        explanation: 'A Band 8 answer: the overview captures both the main trend and what has persisted, and the details are grouped by area (seafront, then west, east and north) instead of by year. Vocabulary for change is varied and precise ("given way to", "cleared to make way for", "drained and converted"), and complex sentences are handled without error.',
      },
    ],
  },
  {
    id: 'w1-map-a02',
    task: 1,
    category: 'map',
    prompt: 'The maps below show a small island in 2005 and the same island after it was developed for tourism. Summarise the information by selecting and reporting the main features, and make comparisons where relevant.',
    dataDescription: `2005: The island is roughly oval, longer from west to east. It is uninhabited, with no buildings or paths. A sandy beach runs along the west coast. Palm trees are scattered across the western half, dense forest covers the eastern half, and there is a small freshwater lake in the centre. Rocky cliffs form the north coast.

After development: A pier has been built on the south coast, where boats can dock. A footpath runs north from the pier to a reception building south of the lake. From reception, one path leads west to a group of guest bungalows among the palm trees near the beach, which is now used for swimming. A restaurant stands north of reception, beside the western edge of the lake. A small solar power station has been built in the north-east, on cleared forest land. The rest of the eastern forest remains, with a walking trail looping through it from reception. The lake and the northern cliffs are unchanged.`,
    minWords: 150,
    timeMinutes: 20,
    sampleAnswers: [
      {
        band: 4.5,
        text: `The picture show a island before and after tourism.

Before, island have no people. There is beach in west, many palm tree, a lake in middle and forest in east. In north has cliffs.

After, people build many thing. There is a pier in south for boat come. There is reception near the lake. Tourist can walk to bungalows in west and swim in beach. Also has restaurant near the lake. In the north east has solar power. There is a walking trail in forest.

The lake and cliff is same. The island is change very much and now many tourist can visit and enjoy it.`,
        explanation: 'Around Band 4.5-5: most features are mentioned and there is a basic before-and-after structure, but the response is well short of 150 words and has no real overview. Errors are frequent and repetitive ("a island", "has cliffs", "for boat come", "is change"), and location language stays very basic.',
      },
      {
        band: 6,
        text: `The maps show a small island in 2005 and after it was developed for tourists.

Overall, the island changed from an empty place into a tourist resort with accommodation and other facilities, although some natural features stayed the same.

In 2005, there were no buildings on the island. There was a beach on the west coast, palm trees in the west, a forest in the east and a lake in the middle. The north coast had rocky cliffs.

After the development, a pier was built on the south coast. A footpath goes from the pier to a reception building, which is south of the lake. To the west of reception, there are some bungalows near the beach, where people can swim. There is also a restaurant next to the lake.

In the north-east, part of the forest was cut down to build a solar power station. However, the rest of the forest is still there and it has a walking trail. The lake and the cliffs did not change.`,
        explanation: 'A Band 6 response: it has a relevant overview, accurate locations and covers both changed and unchanged features. Grammar is mostly correct but plain, with many "there is/there was" sentences and a mix of past and present for the developed island, and linking is limited to simple words such as "also" and "however".',
      },
      {
        band: 7.5,
        text: `The two maps depict a small oval island in 2005 and following its development as a tourist destination.

Overall, a previously uninhabited island has been equipped with accommodation, transport access and services, yet much of its natural landscape has been preserved.

In 2005, the island had no buildings or paths. Palm trees dotted its western half, which was fringed by a sandy beach, while dense forest covered the east. There was a freshwater lake in the centre and a line of rocky cliffs along the northern shore.

Visitors now arrive at a new pier on the south coast, from which a footpath leads north to a reception building just below the lake. A branch heads west to a cluster of guest bungalows set among the palms, giving easy access to the beach, now used for swimming. A restaurant has also been added on the western edge of the lake.

The east has been altered less dramatically. Although some forest in the north-east has been cleared to accommodate a solar power station, the remainder is intact and can be explored on a looped trail. The lake and cliffs are unchanged.`,
        explanation: 'A Band 7.5 answer: the overview balances development against preservation, and the description follows a logical route from the pier through the western facilities to the east. Phrases such as "from which a footpath leads north" and "Although some forest... has been cleared" show good range, though the 2005 paragraph is still a fairly straightforward inventory, which keeps it from the very top band.',
      },
    ],
  },
  {
    id: 'w1-map-a03',
    task: 1,
    category: 'map',
    prompt: 'The maps below show a riverside district of a city in 1980 and in 2020. Summarise the information by selecting and reporting the main features, and make comparisons where relevant.',
    dataDescription: `In both maps a river flows from west to east across the south of the district, and a main road runs from west to east across the north.

1980: A single road bridge in the west crosses the river and runs north to the main road. Along the north bank there are, from west to east, a row of warehouses, a large textile factory and a coal yard. A railway line runs along the northern side of these industrial sites, south of the main road, to serve them. North of the main road are terraced houses in the west and a primary school in the east. There is no public access to the riverbank.

2020: The warehouses have been converted into apartments. The textile factory has become an arts centre. The coal yard has been cleared to create a public park. The railway line has been replaced by a tram line along the same route. A riverside walkway runs the whole length of the north bank, and a new footbridge crosses the river from the park in the east. The road bridge remains. North of the main road, the terraced houses and the school are still there, and the school has been extended to the east.`,
    minWords: 150,
    timeMinutes: 20,
    sampleAnswers: [
      {
        band: 5,
        text: `The maps show a district near river in 1980 and 2020.

Overall, the district have many changes, the industry is disappear.

In 1980, there were warehouses, a textile factory and coal yard next to the river. There was a railway and a road bridge. In the north of main road there were houses and a primary school.

In 2020, the warehouses became to apartments and the factory became to art centre. The coal yard was removed and there is a park. The railway changed to tram line. Also they built a walkway along river and a footbridge.

The houses and school are still same, but the school is bigger. The road bridge is also same. I think the district is better for living now because it has more green space.`,
        explanation: 'Around Band 5-5.5: there is a short overview and the key changes are reported, but details of position (west, east, north bank) are mostly missing and the final opinion does not belong in Task 1. Errors such as "is disappear" and "became to" are noticeable, and the response is slightly under length.',
      },
      {
        band: 6.5,
        text: `The maps illustrate the changes in a riverside district of a city between 1980 and 2020.

Overall, the area changed from an industrial zone into a place for living and leisure, while the part north of the main road remained largely the same.

In 1980, the north bank of the river was occupied by warehouses in the west, a textile factory in the middle and a coal yard in the east. A railway line ran behind them, and there was one road bridge in the west.

By 2020, all of the industrial buildings had disappeared or changed their use. The warehouses had been converted into apartments, and the textile factory had become an arts centre. The coal yard had been cleared to make a public park. Moreover, the railway line had been replaced by a tram line.

People could also use the riverbank, because a walkway had been built along it, and there was a new footbridge near the park. North of the main road, the terraced houses and the primary school still existed, although the school had been extended.`,
        explanation: 'A Band 6.5 answer: it has a clear overview, correct west-to-east positioning and consistent use of the past perfect after "By 2020". The information is well covered but presented one item at a time, and linking such as "Moreover" and "also" is a little mechanical.',
      },
      {
        band: 8,
        text: `The maps show how a district on the north bank of a river was redeveloped between 1980 and 2020.

Overall, heavy industry was swept away in favour of housing, culture and recreation, and the waterfront was opened up to the public. By contrast, the neighbourhood north of the main road changed very little.

In 1980, the riverside was entirely industrial, with warehouses, a large textile factory and a coal yard arranged from west to east, all served by a railway line. The public had no access to the water, and the only crossing was a road bridge at the western end.

Forty years later, two of these sites had been given a new purpose: the warehouses now housed apartments and the factory an arts centre. The coal yard, on the other hand, had been cleared entirely and laid out as a park. A tram line followed the route of the old railway, while a walkway ran the full length of the bank, complemented by a new footbridge leading from the park.

North of the main road, the terraced houses and primary school survived, the only alteration being an eastward extension to the school. The road bridge was also retained.`,
        explanation: 'A Band 8 response: the overview contrasts the redeveloped waterfront with the stable north, and sites are grouped by the kind of change (reused versus cleared), which is real comparison and not just listing. Constructions such as "the factory an arts centre" and "the only alteration being" demonstrate flexible, accurate grammar.',
      },
    ],
  },
  {
    id: 'w1-map-a04',
    task: 1,
    category: 'map',
    prompt: 'The maps below show a village in a mountain valley in 1960 and in 2010, after a dam was constructed. Summarise the information by selecting and reporting the main features, and make comparisons where relevant.',
    dataDescription: `In both maps mountains rise on the western and eastern sides of the valley, and a river flows from north to south through it.

1960: The village stands on the west bank of the river in the middle of the valley, with houses, a church and a mill beside the water. A stone bridge links the village to rice fields on the east bank. A dirt road runs from the village south out of the valley. The lower slopes of both mountains are covered with forest. There is nothing at the northern end of the valley except the river.

2010: A dam has been built across the southern end of the valley, creating a large reservoir that covers the old village, the mill, the bridge and the rice fields. A new village has been built higher up on the eastern slope, on land cleared of forest, with houses, a school and a church. A hydroelectric power station stands just south of the dam. The dirt road has been replaced by a paved road running along the eastern side of the reservoir to the new village. A fish farm has been set up at the northern end of the reservoir. The forest on the western slope is unchanged.`,
    minWords: 150,
    timeMinutes: 20,
    sampleAnswers: [
      {
        band: 4.5,
        text: `The maps show a village in valley in 1960 and 2010.

In 1960 the village is next to river. It has houses, church and mill. There is a stone bridge go to rice field. There are forest in mountains. A dirt road go to south.

In 2010 they make a dam and the valley have a big lake. The old village and rice field are under water. People move to new village in east mountain. New village has house, school and church. There is power station near the dam and a fish farm. Road is better now.

The village changed a lot because of the dam.`,
        explanation: 'Around Band 4.5-5: the central change (flooding and relocation) is understood, but the response is well under 150 words and has only a one-line summary at the end. Present tense is used for 1960, subject-verb agreement is often wrong ("a dirt road go", "the valley have") and articles are frequently missing.',
      },
      {
        band: 6,
        text: `The two maps show the changes to a village in a mountain valley between 1960 and 2010.

Overall, the building of a dam flooded the original village, and a new village was built on higher ground with some new facilities.

In 1960, the village was located on the west side of the river. There were houses, a church and a mill. A stone bridge connected the village with rice fields on the east bank. There was forest on both mountains and a dirt road went to the south.

In 2010, a dam had been built in the south of the valley. Because of this, a big reservoir covered the old village, the bridge and the rice fields. The new village was on the eastern slope, where some trees were cut down. It had houses, a church and also a school.

There were other new things as well. A power station was built south of the dam, a fish farm was set up in the north of the reservoir, and a paved road replaced the dirt road.`,
        explanation: 'A Band 6 answer: it gives an overview, organises the two years clearly and reports the important features accurately. Sentences are mostly short with "There was/There were", and vocabulary such as "a big reservoir" and "other new things" is adequate but limited.',
      },
      {
        band: 7.5,
        text: `The maps illustrate the impact of a dam on a village in a mountain valley over the fifty years from 1960 to 2010.

Overall, the valley floor was completely submerged, forcing the settlement to move uphill, and the area gained new economic activities based on the water.

In 1960, the village lay on the west bank of a river that flowed southwards through the valley. It comprised houses, a church and a mill, and was joined by a stone bridge to rice fields on the opposite side. Forest covered the lower slopes, and a dirt road provided the route out to the south.

By 2010, a dam had been constructed across the southern end of the valley, creating a large reservoir which swallowed the village, the bridge and the farmland. A replacement village, complete with a church and a new school, had been established on the eastern slope, where part of the forest had been cleared. It was served by a paved road skirting the reservoir.

In addition, a hydroelectric power station now stood below the dam, and a fish farm operated at the northern end, while the western forest remained untouched.`,
        explanation: 'A Band 7.5 answer: a strong overview identifies the two big consequences, and the detail paragraphs are well sequenced with precise verbs ("submerged", "swallowed", "skirting"). The past perfect is used correctly for completed changes; the final paragraph is slightly more of a list than the rest.',
      },
    ],
  },
  {
    id: 'w1-map-a05',
    task: 1,
    category: 'map',
    prompt: 'The maps below show the central district of a city in 1975 and today. Summarise the information by selecting and reporting the main features, and make comparisons where relevant.',
    dataDescription: `In both maps two streets cross at the centre: High Street runs from west to east and Station Road runs from north to south.

1975: Both streets are open to cars. The town hall stands in the north-west corner of the crossroads. Small independent shops line both sides of High Street to the east. A large surface car park occupies the south-east corner. A cinema is in the south-west corner. A bus station is at the northern end of Station Road, and a petrol station is at the western end of High Street.

Today: High Street is pedestrianised and planted with trees; Station Road is still open to traffic. The town hall is now a museum. The independent shops east of the crossroads have been replaced by one large shopping mall on the north side, while the shops on the south side remain. The surface car park has been replaced by a multi-storey car park with a public square in front of it, next to the crossroads. The cinema is still in the south-west corner. The bus station remains at the northern end of Station Road. The petrol station has been replaced by a library.`,
    minWords: 150,
    timeMinutes: 20,
    sampleAnswers: [
      {
        band: 5,
        text: `The maps show the city centre in 1975 and today.

In general, there are many changes and the city centre is better for walking people.

In 1975, cars can drive on High Street and Station Road. There was a town hall, many small shops, a car park, a cinema, a bus station and a petrol station.

Today, High Street is only for pedestrian and has many trees. The town hall changed into museum. Some small shops was replaced by a big shopping mall. The car park now is multi-storey and there is a square. The petrol station became library.

However, the cinema and bus station are not change. Station Road is also still have cars. So some places are same but most places are different.`,
        explanation: 'Around Band 5-5.5: there is an overview and both changed and unchanged features are noted, but almost no locations are given, so a reader could not picture the layout. There are recurring errors ("cars can drive" for the past, "shops was replaced", "are not change") and the answer is under length.',
      },
      {
        band: 6.5,
        text: `The maps compare the centre of a city in 1975 with the same area today.

Overall, the district has become more pedestrian-friendly and offers more cultural and public facilities, although the main street layout has not changed.

In 1975, cars could use both High Street and Station Road. The town hall was in the north-west corner of the crossroads, and the cinema was in the south-west. To the east, there were small shops on both sides of High Street and a large car park in the south-east corner.

Today, High Street is closed to cars and has been planted with trees. The town hall has been turned into a museum, and the shops on the north side have been replaced by a large shopping mall. However, the shops on the south side are still there. The car park is now a multi-storey building with a public square in front of it.

There is also a library where the petrol station used to be. The cinema and the bus station remain in the same places.`,
        explanation: 'A Band 6.5-7 response: the overview is clear, locations are precise and tense switches between past and present perfect are handled correctly. Comparison is mostly limited to "However" and "remain", and the structure is a simple 1975-then-today sequence.',
      },
      {
        band: 8,
        text: `The maps trace the evolution of a city’s central district from 1975 to the present.

Overall, the area has been reshaped in favour of pedestrians, shoppers and cultural use, while the crossroads formed by High Street and Station Road, together with a few established landmarks, has stayed put.

The most fundamental change concerns High Street, once a through route for cars but now a tree-lined pedestrian zone; Station Road, by contrast, still carries traffic. East of the junction, the independent shops on the northern side have been swept away to make room for a single large shopping mall, although those opposite have survived. In the south-east corner, the sprawling surface car park has been condensed into a multi-storey one, freeing space for a public square beside the crossroads.

To the west, two buildings have taken on civic or cultural roles: the town hall now serves as a museum, and a library stands on the former site of a petrol station. The cinema in the south-west corner and the bus station at the northern end of Station Road are just as they were.`,
        explanation: 'A Band 8 answer: features are selected and grouped by zone, and each paragraph makes comparisons instead of listing the two maps separately. Lexis such as "swept away", "condensed into" and "freeing space for" is precise and natural, with a confident range of sentence structures.',
      },
    ],
  },
  {
    id: 'w1-map-a06',
    task: 1,
    category: 'map',
    prompt: 'The maps below show a stretch of coastline in 1950 and in 2020. Summarise the information by selecting and reporting the main features, and make comparisons where relevant.',
    dataDescription: `In both maps the sea lies to the east and the coast runs from north to south.

1950: A wide sandy beach stretches along the whole coast. At the northern end there is a headland with a lighthouse near its tip. South of the headland, a small village with a church sits close to the shore. A coastal road runs from north to south just behind the beach. A river enters the sea in the south, and there is wetland on both sides of its mouth. Farmland lies to the west.

2020: Erosion has made the beach much narrower, and the coastline near the village has moved west. The lighthouse has been moved inland, west of its original position on the headland. A concrete sea wall protects the village, and several wooden barriers (groynes) run from the beach into the sea in front of it. The old coastal road has been lost to the sea and a new road has been built further west, across the farmland. The church and village remain, and the village has expanded westward. The wetland north of the river mouth has become a nature reserve with a visitor centre, while the wetland to the south is unchanged.`,
    minWords: 150,
    timeMinutes: 20,
    sampleAnswers: [
      {
        band: 4.5,
        text: `The maps show the coast in 1950 and 2020.

In 1950, there is a big beach. In north is a lighthouse. There is village with church near the sea and a road. In south has river and wetland. West is farm.

In 2020, the beach is very small because erosion. The lighthouse move to inside. They build a sea wall for protect the village and some wood barrier in the sea. The road is disappear and new road is in west. Village is more bigger. One wetland is nature reserve with visitor centre.

In the end, the sea came more close to the village and people need to protect it.`,
        explanation: 'Around Band 4.5-5: the key ideas of erosion and protection come through, but the response is far short of 150 words and locations are vague. Frequent basic errors ("because erosion", "for protect", "is disappear", "more bigger") make some sentences awkward to read.',
      },
      {
        band: 6.5,
        text: `The two maps show how a section of coast changed between 1950 and 2020.

Overall, the coastline was badly affected by erosion, which led to the construction of sea defences and the movement of some structures further inland.

In 1950, there was a wide sandy beach along the coast, with a lighthouse on a headland in the north. A village with a church was located close to the shore, and a road ran behind the beach. In the south, there was a river with wetland on both sides, and farmland lay to the west.

By 2020, the beach had become much narrower. To protect the village, a sea wall and several wooden groynes had been built. The lighthouse had been moved further west, and the old road had been lost to the sea, so a new one was built across the farmland.

Other changes included the expansion of the village towards the west and the creation of a nature reserve with a visitor centre on the wetland north of the river.`,
        explanation: 'A Band 6.5-7 answer: a clear overview links erosion to the responses to it, and all main features are reported with good topic vocabulary ("headland", "sea defences", "groynes"). It could go higher with more varied sentence patterns and a note of what did not change, such as the church and the southern wetland.',
      },
      {
        band: 8,
        text: `The maps depict a north-south stretch of coastline, with the sea to the east, in 1950 and again seventy years later.

Overall, the sea has encroached considerably on the land, prompting both defensive measures and a general retreat westwards. At the same time, part of the southern wetland has gained protected status.

In 1950, a broad sandy beach ran the length of the coast, backed by a road and a small village. A lighthouse stood near the tip of the northern headland, and farmland extended inland.

By 2020, erosion had reduced the beach to a much narrower strip. The shoreline by the village had advanced westwards to such an extent that the coastal road had disappeared, necessitating a replacement across the fields. The lighthouse had likewise been relocated inland. The village itself, however, was still standing, shielded by a concrete sea wall and a series of groynes, and had even expanded to the west.

Further south, the wetland on the northern side of the river mouth had been designated a nature reserve, complete with a visitor centre, whereas its southern counterpart remained as before.`,
        explanation: 'A Band 8 response: the overview identifies the unifying pattern (westward retreat) and the details are organised to show cause and effect. Cohesion is natural ("necessitating a replacement", "likewise", "whereas its southern counterpart") and complex structures are accurate throughout.',
      },
    ],
  },
];

export default items;
