import type { IeltsWritingQuestion } from '../../ieltsWriting';

const items: IeltsWritingQuestion[] = [
  {
    id: 'w1-map-b06',
    task: 1,
    category: 'map',
    prompt: 'The maps below show the grounds of a secondary school in 2010 and the same grounds today. Summarise the information by selecting and reporting the main features, and make comparisons where relevant.',
    dataDescription: `Both maps show a school site with its entrance gate on the east side, facing a road.

2010: The main classroom building is in the centre. An assembly hall stands to the north of it. A car park is just inside the gate, to the south of the entrance drive. A large playing field occupies the whole western side. A small library is a separate building to the south of the classroom building. A vegetable garden is in the north-east corner. There are bicycle racks to the north of the entrance drive. The school has 600 pupils.

Today: The classroom building has been extended with a new wing on its south side, which has taken the place of the library. The library has moved into the old assembly hall in the north. A new, larger hall that doubles as a gym has been built in the north-west corner, on part of the playing field. The rest of the field remains, with a running track added around it. The car park has been doubled in size, extending into the south-east corner. The bicycle racks are unchanged. The vegetable garden in the north-east has been replaced by a science block. The school now has 900 pupils.`,
    minWords: 150,
    timeMinutes: 20,
    sampleAnswers: [
      {
        band: 5,
        text: `The maps show a secondary school in 2010 and today.

In 2010, the school have 600 pupils. The classroom building is in centre and hall is in north. Library is in south. There is car park near the gate in east. The playing field is big in the west. Vegetable garden is in north-east.

Today, the school has 900 pupils. The classroom building have new wing in south where library was before. Library move to the old hall. New hall and gym is builded in north-west on the field. The field now has running track. Car park is two times bigger. The vegetable garden is changed to science block. Bicycle racks are still same.

Overall, the school has more buildings because there are more students.`,
        explanation: 'Around Band 5: the response covers the main changes and uses the pupil numbers to make a simple point. Errors such as "school have", "is builded" and "two times bigger", with mostly short unlinked sentences, keep it at this level.',
      },
      {
        band: 6.5,
        text: `The two maps show how the grounds of a secondary school have changed since 2010.

Overall, the school has been expanded with several new or larger buildings, probably because the number of pupils has risen from 600 to 900. Some of the open space has been lost.

In 2010, the classroom building was in the middle of the site, with an assembly hall to the north and a small library to the south. There was a large playing field on the west side, a vegetable garden in the north-east, and a car park and bicycle racks near the gate in the east.

Today, a new wing has been added to the classroom building where the library used to be, and the library has been moved into the old hall. A bigger hall, which is also a gym, has been built in the north-west corner of the field, and a running track has been put around the rest. In the east, a science block has replaced the vegetable garden and the car park is twice as large. Only the bicycle racks have not changed.`,
        explanation: 'A Band 6.5 answer with a clear overview, correct present perfect passives and all key information. The comparison is competent but linear, and linking relies mainly on "and".',
      },
      {
        band: 8,
        text: `The maps illustrate the development of a secondary school site between 2010 and the present day.

Overall, the school has undergone substantial expansion to cater for a 50% increase in enrolment, from 600 to 900 pupils, with new construction coming at the cost of some open ground, notably the vegetable garden.

The most interesting changes involve a reshuffling of existing buildings. The library, once a separate structure south of the main classroom block, has made way for a new southern wing of that block, and has itself been rehoused in what used to be the assembly hall to the north. A larger replacement hall, which also serves as a gym, now occupies the north-western corner of the playing field.

The remainder of the field has been upgraded with a running track around it. On the opposite side of the site, near the road, the vegetable garden in the north-east has given way to a science block, while the car park has been doubled in size, spreading into the south-east corner. The bicycle racks just north of the entrance drive are the only feature near the gate to remain as before.`,
        explanation: 'A Band 8 report: the overview links the changes to the rise in numbers, and the "reshuffle" of library and hall is explained with real clarity. Wide-ranging, accurate language ("cater for", "has itself been rehoused", "at the cost of") and logical paragraphing.',
      },
    ],
  },
  {
    id: 'w1-map-b07',
    task: 1,
    category: 'map',
    prompt: 'The plans below show one floor of a company’s office building before and after it was refurbished. Summarise the information by selecting and reporting the main features, and make comparisons where relevant.',
    dataDescription: `Both plans show a rectangular floor with the lifts and stairs in the middle of the south side, which is the only way in.

Before: A reception desk faces the lifts. A long corridor runs from west to east across the middle of the floor. North of the corridor are six small private offices of equal size in a row. South of the corridor, on the west side, is a large meeting room; to the east of the lifts is a room of filing cabinets (the archive). A small kitchen is in the south-east corner. Toilets are in the south-west corner.

After: The lifts, stairs, reception desk and toilets are unchanged. The corridor and the six offices have been removed, creating one large open-plan work area across the north side, with two manager's offices remaining at the north-east end. The large meeting room in the south-west has been divided into two smaller meeting rooms. The archive has been removed and replaced by a lounge with sofas. The kitchen has been enlarged, taking some of the former archive space, and now includes dining tables. Three soundproof phone booths have been installed along the west wall of the open-plan area. Plants are used to divide the desks into groups.`,
    minWords: 150,
    timeMinutes: 20,
    sampleAnswers: [
      {
        band: 5,
        text: `The plans show a office floor before and after refurbish.

Before, there are six small offices in north and a long corridor in middle. In south-west there is a big meeting room and toilets. In south-east have kitchen and a room for files. Reception is near the lifts.

After, the office are very different. The corridor and offices are removed and now is one open-plan area. There is only two manager offices. The meeting room become two small rooms. The file room change to a lounge with sofas. Kitchen is larger and have tables for eating. Also there are three phone booths and many plants.

Lifts, stairs, toilets and reception are same.

Overall the office is more open and staff can talk together easy.`,
        explanation: 'Around Band 5: the main differences and the unchanged items are reported, with a basic overview. Article and agreement errors ("a office", "the office are", "In south-east have") and limited sentence variety are typical of this band.',
      },
      {
        band: 6.5,
        text: `The two plans show one floor of an office building before and after refurbishment.

Overall, the floor has changed from a closed layout with many separate rooms to a more open one, with better areas for staff to relax.

Before the work, there was a corridor running across the floor from west to east, with six small private offices on its north side. To the south, there was a large meeting room in the west and an archive with filing cabinets in the east, as well as a kitchen in the south-east corner and toilets in the south-west.

After the refurbishment, the corridor and most of the offices were removed to make an open-plan area, where plants separate the groups of desks and three phone booths stand by the west wall. Only two offices for managers are left in the north-east. The meeting room was split into two, and the archive was replaced by a lounge. The kitchen was also made bigger and now has dining tables. The lifts, reception and toilets stayed the same.`,
        explanation: 'A Band 6.5 response: the overview is apt and the information is accurate and complete. Grammar is mostly correct, though the structure is a straightforward before-then-after account with limited direct comparison.',
      },
      {
        band: 8,
        text: `The plans compare the layout of an office floor before and after a refurbishment.

Overall, a compartmentalised workplace of corridors and private rooms has been turned into a largely open one, with noticeably more space devoted to collaboration and breaks. The service elements on the south side, namely the lifts, stairs, reception desk and toilets, were left untouched.

The northern half saw the most radical change. The six identical offices and the corridor serving them were stripped out to create a single open-plan work area, in which plants now divide desks into clusters. Private space has not vanished altogether: two managers’ offices survive at the north-eastern end, and three soundproof phone booths have been fitted along the western wall.

In the southern half, the large meeting room has been partitioned into two smaller ones. To the east of the lifts, the archive of filing cabinets has disappeared, its space being shared between a new lounge furnished with sofas and an expanded kitchen, which now doubles as a dining area.`,
        explanation: 'A Band 8 response: a perceptive overview, sensible division into north and south, and details chosen to show contrast. Vocabulary is precise ("compartmentalised", "partitioned", "stripped out") and complex structures are handled accurately.',
      },
    ],
  },
  {
    id: 'w1-map-b08',
    task: 1,
    category: 'map',
    prompt: 'The map below shows a university campus and two possible sites, S1 and S2, for a new health centre. Summarise the information by selecting and reporting the main features, and make comparisons where relevant.',
    dataDescription: `The map shows a campus with a main road along its eastern edge and a river along its western edge.

The main entrance is on the east side, from the main road, with a bus stop outside it. A central square lies in the middle of the campus. The lecture halls are north of the square and the library is south of it. Student halls of residence are in the north-west, near the river. Sports fields are in the south-west. The administration building is in the south-east. A large car park is in the north-east corner. A footbridge crosses the river in the north-west.

Site S1 is in the north-west, between the halls of residence and the central square. It is close to where students live and next to a footpath, but there is no road access, so ambulances could not reach it easily. It is currently a small garden.

Site S2 is on the east side, just north of the main entrance and south of the car park. It is beside the main road and the bus stop, giving easy access for vehicles and the public, but it is a long way from the student halls. It is currently an empty plot, larger than S1.`,
    minWords: 150,
    timeMinutes: 20,
    sampleAnswers: [
      {
        band: 5,
        text: `The map show a university and two sites for a new health centre.

The campus have main road in east and river in west. In middle is central square. Lecture halls are north and library is south. Student halls are in north-west and sport fields in south-west. Car park is in north-east.

S1 is near student halls. It is good for students because they can walk to there. But there is no road, so ambulance can not come. Now it is a small garden.

S2 is in east near main entrance and bus stop. It is easy for car and bus. It is bigger than S1 and now empty. But it is far from student halls.

Overall, S1 is near students but S2 have better transport.`,
        explanation: 'Around Band 5: the campus and both sites are covered and compared in a basic way. Errors such as "map show", "walk to there" and "S2 have" and plain sentence patterns limit the range and accuracy.',
      },
      {
        band: 6.5,
        text: `The map shows a university campus and two places where a new health centre could be built.

Overall, S1 is more convenient for students living on campus, while S2 has much better access for vehicles and visitors.

The campus is located between a main road in the east and a river in the west. In the middle there is a central square, with lecture halls to the north and the library to the south. Students live in halls in the north-west, and there are sports fields in the south-west. The administration building and a large car park are on the eastern side.

The first site, S1, is between the student halls and the square. It is now a small garden. Students could walk there easily, but because there is no road, it would be difficult for ambulances to reach it.

The second site, S2, is an empty and larger area just north of the main entrance. It is next to the main road, the bus stop and the car park, but it is quite far from where students live.`,
        explanation: 'A Band 6.5 answer: there is a clear comparative overview and both sites are described with their advantages and drawbacks. Language is accurate but fairly simple, and the general campus description is a little list-like.',
      },
      {
        band: 8,
        text: `The map identifies two candidate locations for a health centre on a university campus bounded by a river to the west and a main road to the east.

Overall, the decision rests on a trade-off between proximity to residents and ease of access: S1 sits close to student accommodation, whereas S2 is far better connected to transport and offers more room.

The campus is arranged around a central square, with lecture halls to its north and the library to its south. Student halls occupy the north-west, sports fields the south-west, and the administration building and a sizeable car park lie towards the east.

S1, currently a small garden, is wedged between the halls of residence and the square. Its position next to a footpath would allow students to reach it on foot within a short time, but the absence of any road would be a serious obstacle for ambulances.

S2, by contrast, is a larger vacant plot just north of the main entrance, immediately south of the car park. Patients could arrive by car or bus with little difficulty, although those living in the north-west would have to cross much of the campus.`,
        explanation: 'A Band 8 response: the overview states the central trade-off, and each site is evaluated using only what the map supports. It shows flexible, accurate grammar and strong location vocabulary ("wedged between", "immediately south of").',
      },
    ],
  },
  {
    id: 'w1-map-b09',
    task: 1,
    category: 'map',
    prompt: 'The plans below show a sports and fitness centre as it was in 2012 and as it is now. Summarise the information by selecting and reporting the main features, and make comparisons where relevant.',
    dataDescription: `Both plans show a single-storey centre with its entrance in the middle of the west side.

2012: A reception desk is just inside the entrance. A 25-metre swimming pool occupies the eastern half of the building. Changing rooms lie between the reception and the pool. Two squash courts are in the north-west corner. A gym is in the south-west corner. Outside, to the south of the building, are two outdoor tennis courts, and to the north is a car park.

Now: The entrance and reception are unchanged, but a juice bar has been added next to the reception. The 25-metre pool remains, and a small children's pool has been built at its southern end by extending the building eastwards. The changing rooms are in the same place. The two squash courts have been converted into a dance studio. The gym in the south-west has been extended southwards and is now twice its former size, taking the place of one tennis court. The other tennis court has been covered with a roof so it can be used all year. The car park in the north has been enlarged, and bicycle parking has been added beside the entrance.`,
    minWords: 150,
    timeMinutes: 20,
    sampleAnswers: [
      {
        band: 5,
        text: `The plans show a sport centre in 2012 and now.

In 2012, the entrance is in west. There is reception, changing rooms and a swimming pool in east. Squash courts are in north-west and gym in south-west. Outside have two tennis courts in south and car park in north.

Now, the centre have some new things. There is juice bar near reception. They build a children pool next to big pool. The squash courts change into dance studio. The gym is bigger two times, so only one tennis court now. This court have roof. The car park is more large and there is bicycle parking.

The entrance and changing rooms not change.

Overall, the centre improve a lot and have more activities for people.`,
        explanation: 'Around Band 5: every major change is mentioned and there is a simple overview. Tense errors ("They build", "the centre improve"), "bigger two times" and "more large" show limited control.',
      },
      {
        band: 6.5,
        text: `The two plans show the changes to a sports and fitness centre between 2012 and now.

Overall, the centre has become larger and offers more activities, although it no longer has squash courts and has only one tennis court.

In 2012, there was a reception area by the western entrance, with changing rooms between it and a 25-metre pool in the east. There were two squash courts in the north-west and a gym in the south-west. Outside, there were two tennis courts to the south and a car park to the north.

Since then, a juice bar has been added next to the reception. The building has been extended to the east to make room for a children's pool beside the main one. The squash courts have been changed into a dance studio, and the gym has doubled in size, replacing one of the tennis courts. The other court now has a roof so that people can play all year. The car park is bigger and there is new bicycle parking near the entrance.`,
        explanation: 'A Band 6.5 report: it has a balanced overview and accurate tense use for both periods. It covers everything competently but mostly in the order of the plans, with little grouping by gains and losses.',
      },
      {
        band: 8,
        text: `The plans compare the layout of a sports and fitness centre in 2012 with its current design.

Overall, the facility has been both enlarged and diversified, catering now to young children and dancers as well as swimmers and gym users, though squash has been dropped entirely. The entrance, reception, main pool and changing rooms are where they always were.

The building itself has grown in two directions. To the east, an extension houses a new children’s pool at the southern end of the 25-metre one, while to the south the gym has expanded to double its original size. This has come at the expense of one of the two outdoor tennis courts; the surviving court, however, has been roofed over, allowing play throughout the year.

On the western and northern sides, the changes are more modest but still notable. The two squash courts in the north-west have been converted into a dance studio, and a juice bar now adjoins the reception. Access has also been improved, with a larger car park and new bicycle parking beside the entrance.`,
        explanation: 'A Band 8 response: the overview captures gains, the one loss and what has stayed, and paragraphs are organised by the direction of change. Cohesion is smooth and the lexis ("diversified", "roofed over", "adjoins") is precise.',
      },
    ],
  },
  {
    id: 'w1-map-b10',
    task: 1,
    category: 'map',
    prompt: 'The plans below show the ground floor of a family house before and after building work. Summarise the information by selecting and reporting the main features, and make comparisons where relevant.',
    dataDescription: `Both plans show a house with the front door on the south side and a garden to the north.

Before: The front door opens into a narrow hallway with stairs on its east side. The living room is in the south-west. The dining room is in the north-west, behind the living room. A small kitchen is in the north-east, with a back door to the garden. A garage is attached to the east side of the house.

After: The front door, hallway, stairs and living room are unchanged. The wall between the kitchen and the dining room has been removed, creating one large kitchen-diner across the north of the house, with a kitchen island in the middle. The house has been extended northwards into the garden to add a sunroom with glass doors, so the garden is smaller. The back door has gone; the garden is now reached through the sunroom. The garage has been converted: its southern part is a study and its northern part is a utility room with a shower room. A small toilet has been fitted under the stairs.`,
    minWords: 150,
    timeMinutes: 20,
    sampleAnswers: [
      {
        band: 5,
        text: `The plans show a house before and after building work.

Before the work, the house have a hallway and stairs. Living room is in south-west and dining room is in north-west. The kitchen is small and it is in north-east with a door to garden. There is garage in east side.

After the work, the kitchen and dining room become one big room with island in middle. They make a sunroom in north, so garden is smaller. The garage is not garage now, it is study, utility room and shower. Also there is a toilet under the stairs.

The living room, front door and stairs do not changed.

Overall, the house has more rooms and more space for the family.`,
        explanation: 'Around Band 5: the essential changes are reported with basic location words and a short overview. Errors such as "the house have" and "do not changed", and very plain vocabulary ("make", "not garage now"), restrict the score.',
      },
      {
        band: 6.5,
        text: `The two plans show the ground floor of a family house before and after some building work.

Overall, the house has gained more living space, mainly by extending into the garden and converting the garage.

Before the work, there was a narrow hallway with stairs inside the front door on the south side. The living room was in the south-west, with the dining room behind it, and there was a small kitchen in the north-east which had a back door to the garden. A garage was joined to the east side of the house.

After the work, the wall between the kitchen and dining room was knocked down to create a large kitchen-diner with an island. A sunroom with glass doors was built on the north side, and it is now the way into the garden. The garage was changed into a study at the front and a utility room with a shower at the back. A small toilet was also added under the stairs. The living room and hallway remained the same.`,
        explanation: 'A Band 6.5 answer: the overview is clear, past tenses and passives are used well and nothing important is omitted. Comparison is implicit rather than developed, and the organisation simply follows before then after.',
      },
      {
        band: 8,
        text: `The plans illustrate how the ground floor of a family house was altered by building work.

Overall, the alterations produced considerably more usable and more open living space, at the price of the garage and part of the garden. The front of the house, comprising the entrance, hallway, stairs and living room, was essentially left alone.

At the rear, the small kitchen in the north-east and the adjoining dining room to its west were merged into a spacious kitchen-diner by removing the dividing wall, and an island was installed in the centre. Beyond this, a glazed sunroom was added, projecting northwards into the garden. As a result, the old back door disappeared, and the garden is now accessed through this new room.

The eastern side was also transformed. The attached garage was split into two, with a study occupying the southern section and a utility room with shower facilities the northern one. A further convenience was gained by fitting a compact toilet into the previously unused space beneath the stairs.`,
        explanation: 'A Band 8 response: the overview weighs what was gained against what was lost, and the body is grouped by rear and side of the house. Precise, natural phrasing ("merged into", "projecting northwards", "at the price of") with consistently accurate grammar.',
      },
    ],
  },
];

export default items;
