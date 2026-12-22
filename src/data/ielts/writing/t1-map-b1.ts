import type { IeltsWritingQuestion } from '../../ieltsWriting';

const items: IeltsWritingQuestion[] = [
  {
    id: 'w1-map-b01',
    task: 1,
    category: 'map',
    prompt: 'The maps below show the ground floor of a public library in 2005 and the same floor today. Summarise the information by selecting and reporting the main features, and make comparisons where relevant.',
    dataDescription: `Both plans show a rectangular ground floor with the main entrance in the middle of the south wall.

2005: The enquiry desk stands just inside the entrance, in the centre. Adult fiction shelves run along the whole west wall. Non-fiction shelves run along the east wall. The reference room occupies the north-east corner. The north-west corner is a newspaper reading area with armchairs. The children's section is a small area in the south-east corner. The south-west corner is a staff office. Rows of study tables fill the middle of the floor, north of the desk.

Today: The entrance is unchanged. The enquiry desk has been replaced by two self-service machines beside the door, and a small information point is in the centre. The south-west corner, formerly the office, is now a café. Adult fiction remains on the west wall, and non-fiction remains on the east wall. The reference room in the north-east corner has become a computer room. The newspaper area in the north-west has been converted into an enlarged children's section with a story corner. The old children's area in the south-east is now a meeting room. The study tables in the middle have been replaced by sofas and a few small tables.`,
    minWords: 150,
    timeMinutes: 20,
    sampleAnswers: [
      {
        band: 5,
        text: `The maps show the ground floor of a library in 2005 and now.

In 2005, there is enquiry desk near the entrance. Fiction books is in the west and non-fiction is in the east. There is reference room in north-east and newspaper area in north-west. Children section is small in south-east and staff office is in south-west.

Now, the library have many changes. The desk is remove and there are two self-service machine. The office become a café. The reference room change to computer room. Children section move to north-west and it is more big. The old children place is meeting room. In the middle have sofas, not study tables.

But fiction and non-fiction books are same place. The entrance also same.

Overall the library is more modern and comfortable for people.`,
        explanation: 'Around Band 5: most changes are listed with basic compass directions and there is a short overview at the end. Frequent errors ("books is", "is remove", "more big", "In the middle have") and very simple sentences with little comparison keep it at this level.',
      },
      {
        band: 6.5,
        text: `The two plans compare the ground floor of a public library in 2005 with its layout today.

Overall, the library has been modernised and now offers more services than before, although the main bookshelves and the entrance have stayed where they were.

In 2005, visitors entered from the south and found an enquiry desk in front of them. Adult fiction was on the west wall and non-fiction on the east. There was a reference room in the north-east corner, a newspaper area in the north-west, a children's section in the south-east and a staff office in the south-west. Study tables filled the middle.

Today, the desk has been replaced by self-service machines near the door and a small information point. The office has been turned into a café, while the reference room is now a computer room. The children's section has moved to the north-west corner, where it is larger and has a story corner. Its old space has become a meeting room. Finally, the study tables have been removed and sofas and small tables have been put there instead.`,
        explanation: 'A Band 6.5 response: there is a clear overview, all key features are covered and passive forms of change are mostly accurate. It describes 2005 and today in two separate lists, so the reader has to do much of the comparing, which limits coherence.',
      },
      {
        band: 8,
        text: `The plans illustrate how the ground floor of a public library has been reorganised since 2005.

Overall, the space has shifted from a fairly traditional place for reading and study towards a more social and technology-friendly one. The bookshelves along the side walls and the southern entrance are the only major features to have survived unchanged.

The most striking changes are in the corners. In the north-west, the newspaper reading area has given way to an enlarged children's section complete with a story corner, while the much smaller area previously used by children, in the south-east, now serves as a meeting room. Across the building, the north-east reference room has been converted into a computer room, and the staff office in the south-west has been replaced by a café.

The centre has also been transformed. Where rows of study tables once stood, there are now sofas and a handful of small tables. In addition, the enquiry desk facing the entrance has been removed, its role being divided between two self-service machines beside the door and a modest information point in the middle of the floor.`,
        explanation: 'A Band 8 response: the overview identifies a genuine trend, and the body is organised by area (corners, then centre) so that each change is compared directly. Vocabulary of change is varied and precise ("given way to", "serves as", "converted into") with almost no errors.',
      },
    ],
  },
  {
    id: 'w1-map-b02',
    task: 1,
    category: 'map',
    prompt: 'The maps below show a university campus in 2000 and the same campus in 2022. Summarise the information by selecting and reporting the main features, and make comparisons where relevant.',
    dataDescription: `Both maps show a campus with the main gate on the south side and a straight central path running north from the gate to the library.

2000: The library stands at the north end of the central path. To the west of the path are the science building (north) and a large car park (south-west). To the east are the arts building (north) and a sports field (south-east). A single block of student accommodation lies in the north-west corner. A wooded area covers the north-east corner.

2022: The library has been extended eastwards. The science building remains, with a new laboratory wing on its west side. The car park in the south-west has been replaced by a student centre with a café, and a new multi-storey car park stands outside the western boundary. The arts building is unchanged. The sports field in the south-east has been reduced to half its size, and an indoor sports hall occupies the other half. There are now two accommodation blocks in the north-west. Half of the wooded area in the north-east has been cleared for a third accommodation block. The central path has been lined with trees and closed to cars.`,
    minWords: 150,
    timeMinutes: 20,
    sampleAnswers: [
      {
        band: 5,
        text: `The two maps show a university campus in 2000 and 2022. There are many changing.

In 2000, the library is in north. Science building and car park are in west side. Arts building and sports field are in east side. Also have one student accommodation in north-west and trees in north-east.

In 2022, library is bigger. Science building have new laboratory. The car park changed to student centre with café and new car park is outside campus in west. Sports field is small now because there is indoor sports hall. There is two accommodation in north-west and another one in north-east, so trees is less.

The arts building do not change. The path have many trees and car cannot go.

In conclusion, university build many new things for students.`,
        explanation: 'Around Band 5: the main features are reported in a sensible order with a basic summary. Errors such as "many changing", "Also have" and "trees is" are frequent, and there is little linking or comparison beyond "bigger" and "small".',
      },
      {
        band: 6.5,
        text: `The maps show the changes made to a university campus between 2000 and 2022.

Overall, the campus now has many more facilities and student rooms, and this has been achieved partly by using land that was previously open space or a car park.

In 2000, the library was at the north end of a path running from the main gate in the south. The science building and a car park were on the west, while the arts building and a sports field were on the east. There was also one accommodation block in the north-west and woodland in the north-east.

By 2022, the library had been extended to the east and a laboratory wing had been added to the science building. The car park had been replaced by a student centre with a café, and a multi-storey car park had been built outside the western boundary. Half of the sports field was now an indoor sports hall. The number of accommodation blocks had risen to three, with the new one in the north-east taking up half of the woodland. The central path was lined with trees and closed to cars, but the arts building was unchanged.`,
        explanation: 'A Band 6.5 report with a relevant overview, accurate figures such as "half" and "three", and correct use of the past perfect passive. Information is complete but presented as a sequence of items with limited grouping, and several sentences follow the same pattern.',
      },
      {
        band: 8,
        text: `The maps compare the layout of a university campus in 2000 with that of 2022.

Overall, the site has been developed considerably to accommodate more students and offer them better facilities, largely at the expense of green space and on-campus parking. Its basic structure, organised around a central path from the southern gate to the library, has nevertheless been retained.

Residential provision has expanded markedly. The single accommodation block in the north-west has been joined by a second, and a third now occupies land cleared from half of the woodland in the north-east. Academic buildings have also grown: the library has been extended eastwards and the science building has gained a laboratory wing on its western side, although the arts building remains as it was.

The southern half of the campus has changed the most. In the south-west, a student centre with a café has replaced the car park, which has effectively been relocated to a multi-storey structure just beyond the western boundary. Opposite, the sports field has been halved to make room for an indoor sports hall. Finally, the central path is now tree-lined and closed to vehicles.`,
        explanation: 'A Band 8 response: changes are grouped by function and location, and the overview captures both what changed and what stayed. It uses flexible structures ("at the expense of", "has been joined by") accurately and links paragraphs smoothly.',
      },
    ],
  },
  {
    id: 'w1-map-b03',
    task: 1,
    category: 'map',
    prompt: 'The maps below show a city park as it is now and the plans for its redevelopment. Summarise the information by selecting and reporting the main features, and make comparisons where relevant.',
    dataDescription: `Both maps show a square park with gates in the middle of the north and south sides.

Now: A straight path runs from the north gate to the south gate. A circular fountain sits in the centre, on the path. The north-west quarter is an open lawn. The north-east quarter contains a rose garden. The south-west quarter has a children's playground with swings. The south-east quarter is a tennis court area with two courts. Benches line the central path. Trees grow along the western boundary only.

Planned: The two gates remain and a third gate is added in the middle of the east side. The straight path is replaced by a curving path linking all three gates. The fountain is removed and replaced by an open-air stage in the centre. The lawn in the north-west is kept, with picnic tables added. The rose garden in the north-east becomes a pond with a wooden bridge. The playground moves from the south-west to the south-east, replacing the tennis courts, and gains a climbing frame. The south-west becomes a skate park. A café is built next to the north gate, on its west side. Trees are planted around the entire boundary.`,
    minWords: 150,
    timeMinutes: 20,
    sampleAnswers: [
      {
        band: 5,
        text: `The maps show a park now and in the future after redevelopment.

Now the park have two gates in north and south. There is a straight path and fountain in the middle. In north-west is lawn and north-east is rose garden. South-west is playground and south-east has two tennis court.

In the future, there will be three gates, one new in the east. The path will be curve. The fountain will remove and have a stage. The lawn still same but have picnic tables. Rose garden will change to pond with bridge. Playground will move to south-east, so no more tennis. Skate park will be in south-west. Also a café near north gate and more trees around park.

Overall the park will have many new things and people can enjoy more.`,
        explanation: 'Around Band 5: all the main changes appear and future forms are attempted. Errors ("the park have", "will remove", "will be curve") and a chain of short sentences with little comparison or grouping limit the score.',
      },
      {
        band: 6.5,
        text: `The maps show the current layout of a city park and how it will look after a planned redevelopment.

Overall, the park will offer a wider range of activities and will have a less formal design, though the lawn will be kept.

At present, there are gates on the north and south sides, joined by a straight path with a fountain in the middle. The park is divided into four parts: a lawn in the north-west, a rose garden in the north-east, a playground in the south-west and two tennis courts in the south-east.

According to the plans, a new gate will be added on the east side, and a curved path will connect all three gates. The fountain will be replaced by an open-air stage. Picnic tables will be put on the lawn, and the rose garden will become a pond with a wooden bridge. The playground will be moved to where the tennis courts are now and will get a climbing frame, while a skate park will take its old place. There will also be a café next to the north gate and trees all around the park.`,
        explanation: 'A Band 6.5 answer: it has a clear overview, uses "will be" passives accurately and covers every feature. The structure is logical but mechanical, and vocabulary such as "put", "get" and "become" is fairly basic.',
      },
      {
        band: 8,
        text: `The two maps contrast a city park in its present form with a proposed redesign.

Overall, the plans would turn a rather conventional, symmetrical park into a more varied recreational space aimed at a broader range of visitors. Apart from the lawn and the existing gates, very little would be left untouched.

One major change concerns access and movement. A third entrance is to be created on the eastern side, and the straight north-south path will give way to a winding one linking all three gates. A café will be built just west of the north gate, and the trees that currently line only the western edge will be planted around the entire boundary.

Within the park, the central fountain is due to make way for an open-air stage. In the northern half, picnic tables will be added to the lawn, whereas the rose garden in the north-east will be replaced by a pond crossed by a wooden bridge. The southern half will be rearranged: the playground, equipped with a new climbing frame, will move across to the south-east at the expense of the tennis courts, freeing the south-west for a skate park.`,
        explanation: 'A Band 8 response: it gives an insightful overview and groups the details into access and internal features. A good range of future forms ("is to be created", "is due to make way for") and precise participial clauses are used naturally and accurately.',
      },
    ],
  },
  {
    id: 'w1-map-b04',
    task: 1,
    category: 'map',
    prompt: 'The map below shows a large park and two proposed sites, A and B, for a new café. Summarise the information by selecting and reporting the main features, and make comparisons where relevant.',
    dataDescription: `The map shows a rectangular park bounded by a busy main road to the south and a quiet residential street to the north. The main entrance and a car park are in the south, next to the main road; the car park is just east of the entrance. A second, smaller entrance is on the north side. A large lake occupies the centre of the park. A children's playground is in the north-east, near the north entrance. Sports pitches fill the west side. A woodland area covers the south-east corner. A footpath circles the lake and connects both entrances.

Site A is in the south of the park, between the main entrance and the southern shore of the lake, close to the car park and the main road.

Site B is in the north-east, between the lake and the playground, near the north entrance and the residential street, with a view over the lake and next to the woodland's northern edge. It is far from the car park.`,
    minWords: 150,
    timeMinutes: 20,
    sampleAnswers: [
      {
        band: 5,
        text: `The map show a park and two places A and B for new café.

The park have main road in south and residential street in north. There is main entrance and car park in south. Another small entrance is in north. In the centre have a big lake. Playground is in north-east, sport pitches in west and woodland in south-east. A footpath go around the lake.

Site A is in south, near main entrance and car park. It is between entrance and lake. People with car can go easy. But it is near main road so maybe noisy.

Site B is in north-east, near playground and north entrance. It is good for children and family. People can see the lake. It is far from car park.

Overall, site A is convenient and site B is more quiet and beautiful.`,
        explanation: 'Around Band 5: the park and both sites are described and a simple comparison is made. Grammar slips ("map show", "have a big lake", "can go easy") recur and the vocabulary of location is narrow.',
      },
      {
        band: 6.5,
        text: `The map shows the layout of a large park and two possible locations for a new café.

Overall, Site A would be easier to reach, especially by car, whereas Site B would be in a quieter and more attractive spot.

The park lies between a main road to the south and a residential street to the north. There is a large lake in the middle, surrounded by a footpath which connects the main entrance in the south with a smaller one in the north. Sports pitches take up the western side, there is a playground in the north-east and woodland in the south-east.

Site A is located between the main entrance and the lake, very close to the car park. This means that drivers and people coming from the main road could get to it quickly, although traffic might make it noisy.

Site B, on the other hand, is in the north-east, between the lake and the playground. It would be convenient for families and local residents using the north entrance, and customers could enjoy a view of the water. However, it is quite far from the car park.`,
        explanation: 'A Band 6.5 response: both sites are compared clearly and location language is accurate. The comparison is mostly confined to the two site paragraphs, and some ideas are expressed in general terms ("get to it quickly", "quite far").',
      },
      {
        band: 8,
        text: `The map illustrates two potential locations for a café within a large park bordered by a busy road to the south and a quiet residential street to the north.

Overall, the choice appears to be one between accessibility and surroundings: Site A is better placed for visitors arriving by car, while Site B offers a calmer setting closer to the playground.

The park is centred on a sizeable lake, encircled by a footpath that links the main southern entrance with a smaller one to the north. Sports pitches occupy the western side, and woodland fills the south-eastern corner.

Site A would sit between the main entrance and the southern shore of the lake. Its proximity to the car park, which is immediately east of the entrance, would make it convenient for drivers and passers-by, though noise from the main road could be a drawback.

Site B, by contrast, is in the north-east, sandwiched between the lake and the playground and just north of the woodland. Parents could keep an eye on their children from here, and residents could walk in through the north entrance, but anyone who had parked would face a considerably longer walk.`,
        explanation: 'A Band 8 response: the overview frames the central trade-off and each site is weighed against the other with specific spatial detail. Language is precise and varied ("encircled by", "sandwiched between", "by contrast") with natural, accurate grammar.',
      },
    ],
  },
  {
    id: 'w1-map-b05',
    task: 1,
    category: 'map',
    prompt: 'The plans below show the ground floor of an art museum at present and after a proposed renovation. Summarise the information by selecting and reporting the main features, and make comparisons where relevant.',
    dataDescription: `Both plans show a rectangular building with the entrance in the centre of the south wall.

Present: A lobby with a ticket desk is immediately inside the entrance. A cloakroom is to the west of the lobby (south-west corner) and a gift shop to the east (south-east corner). North of the lobby is a large central hall used for sculpture. Gallery 1 runs along the west side and Gallery 2 along the east side. Across the north end are a storeroom (north-west) and staff offices (north-east). Stairs to the upper floor are at the north side of the central hall.

Proposed: The entrance stays in the same place and the ticket desk remains in the lobby. The cloakroom in the south-west is replaced by lockers in a smaller space, with the rest of that corner becoming toilets. The gift shop stays in the south-east but is enlarged, extending north into the southern part of Gallery 2. The central sculpture hall is unchanged. Gallery 1 is unchanged. The northern part that remains of Gallery 2 becomes a digital art room. The storeroom in the north-west becomes an education room for children. The staff offices in the north-east are turned into a café, which opens onto a new outdoor terrace beyond the north-east wall. A lift is installed next to the stairs.`,
    minWords: 150,
    timeMinutes: 20,
    sampleAnswers: [
      {
        band: 5,
        text: `The plans show an art museum now and after renovation.

At present, there is lobby and ticket desk near the entrance. Cloakroom is in south-west and gift shop is in south-east. In the middle is sculpture hall. Gallery 1 is in west and Gallery 2 is in east. In the north have storeroom and staff office. There is stairs.

After renovation, the gift shop will be more big and take some of Gallery 2. The other part of Gallery 2 become digital art room. Cloakroom will change to lockers and toilets. Storeroom will be education room for children. The office will be café with terrace outside. Also they put a lift near stairs.

Sculpture hall and Gallery 1 are not change.

Overall the museum will be better for visitors.`,
        explanation: 'Around Band 5: the key changes and unchanged areas are identified. Errors ("more big", "In the north have", "are not change") and simple, list-like sentences with weak tense control hold the score down.',
      },
      {
        band: 6.5,
        text: `The two plans show the ground floor of an art museum now and how it is expected to look after renovation.

Overall, the museum will have more facilities for visitors, mainly by using the space that is now for staff and storage. The central hall and Gallery 1 will not change.

Currently, visitors come in from the south into a lobby with a ticket desk, with a cloakroom on the left and a gift shop on the right. There is a sculpture hall in the centre, with a gallery on each side. At the north end there is a storeroom and some staff offices.

In the new plan, the cloakroom will be replaced by lockers and toilets. The gift shop will be made bigger and will take over part of Gallery 2, while the rest of this gallery will be a digital art room. In the north-west, the storeroom will become an education room for children. The offices in the north-east will be changed into a café with an outdoor terrace. Finally, a lift will be added beside the stairs.`,
        explanation: 'A Band 6.5 report with a sound overview, full coverage and mostly accurate future passives. Use of "left" and "right" alongside compass points and repeated simple linkers keep it from the higher bands.',
      },
      {
        band: 8,
        text: `The plans depict the current ground floor of an art museum and the changes proposed for it.

Overall, the renovation would significantly improve visitor amenities, chiefly by opening up areas currently reserved for staff and storage, while the exhibition space would be reorganised rather than enlarged. The entrance, sculpture hall and western gallery are to remain as they are.

The biggest transformation is planned for the northern end. The storeroom in the north-west will be converted into an education room for children, and the staff offices opposite will give way to a café opening onto a new terrace outside the building. A lift will also be installed beside the stairs, presumably improving access to the upper floor.

Elsewhere, the eastern side will be considerably altered. The gift shop in the south-east corner is set to expand northwards into Gallery 2, the remainder of which will be devoted to digital art. In the opposite corner, the cloakroom will be divided into toilets and a more compact locker area, whereas the lobby with its ticket desk will be left unchanged.`,
        explanation: 'A Band 8 response: it selects the main thrust of the renovation and organises detail by part of the building. Sophisticated but natural phrasing ("is set to expand", "the remainder of which") and accurate future forms show a wide range.',
      },
    ],
  },
];

export default items;
