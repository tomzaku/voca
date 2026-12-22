import type { IeltsWritingQuestion } from '../../ieltsWriting';

const items: IeltsWritingQuestion[] = [
  {
    id: 'w1-letter-a01',
    task: 1,
    category: 'letter',
    prompt: 'The water heater in the flat you rent has stopped working, and the problem has not yet been fixed. Write a letter to your landlord. In your letter: describe the problem, explain how it is affecting you, say what you want the landlord to do.',
    minWords: 150,
    timeMinutes: 20,
    sampleAnswers: [
      {
        band: 5,
        text: `Dear Sir,

I am the person who rent your flat at 24 Le Loi street. I write to you because the water heater is broken and I am very unhappy.

The heater stopped to work since last Monday. When I turn on, there is only cold water. Also it make a strange noise and the light on it is red. I called you two times but you did not answer the phone.

This problem affect my life very much. Now is winter and it is cold, so I cannot take shower. My small daughter got sick because of cold water. I must boil water in the kitchen every night and it take many time and money for electric.

I want you send a worker to repair it as soon as possible, in this week. If it cannot repair, please buy a new one. Also I think you should reduce the rent of this month because we do not have hot water.

I hope you will answer me soon.

Thank you,

Minh`,
        explanation: 'Around Band 5: all three points are covered with relevant detail, such as the red light and the daughter falling ill. Frequent basic errors ("who rent", "stopped to work", "it take many time", "I want you send") are very noticeable, and the tone slips into blunt complaint ("I am very unhappy"). "Dear Sir" with "Thank you" is also not a proper formal pairing.',
      },
      {
        band: 6.5,
        text: `Dear Mr Harris,

I am writing to inform you that the water heater in my flat, Flat 3 at 24 Green Street, has stopped working.

The problem started last Monday. When I turn on the hot tap, the water stays completely cold, and the red warning light on the heater is flashing. I have tried switching it off and on again several times, but this has not made any difference.

This situation is causing serious difficulties for my family. The weather is very cold at the moment, so it is almost impossible to have a shower. We have to boil water in a kettle to wash ourselves and to clean the dishes, which takes a lot of time and increases our electricity bill. My young daughter has also caught a cold.

I would be grateful if you could arrange for a technician to visit the flat as soon as possible. I am at home every evening after 6 p.m. If the heater cannot be repaired, I think it should be replaced with a new one.

I look forward to hearing from you soon.

Yours sincerely,

Daniel Tran`,
        explanation: 'A solid Band 6.5 letter: the three points are clearly paragraphed, the register is consistently polite, and there are few errors. The language is accurate but fairly predictable ("causing serious difficulties", "as soon as possible"), and the request does not mention any deadline or earlier contact that would give it more force.',
      },
      {
        band: 8,
        text: `Dear Mr Harris,

I am writing about the water heater at Flat 3, 24 Green Street, which has been out of order since Monday 8 January despite my two telephone messages.

The unit no longer produces any hot water at all. A red warning light flashes continuously, and it makes a loud clicking noise whenever a tap is turned on. I have checked the fuse box and restarted the system, as the manual advises, but to no avail.

As you can imagine, this has made daily life extremely difficult, particularly during such a cold spell. We are boiling kettles in order to wash, and my three-year-old daughter, who is recovering from a chest infection, cannot be bathed properly.

I would therefore be grateful if you could send a qualified engineer by this Friday at the latest. I can let him in at any time after 5.30 p.m. Should the heater prove to be beyond repair, I trust that you will replace it promptly. In addition, I hope you will consider a modest reduction in this month's rent to reflect the inconvenience.

I look forward to your reply.

Yours sincerely,

Daniel Tran`,
        explanation: 'A strong Band 8 letter: each point is developed with precise detail (the date, the clicking noise, the checks already made) and the request comes with a clear deadline. It is firm but courteous, using flexible formal structures such as "Should the heater prove to be beyond repair" and "to no avail" accurately.',
      },
    ],
  },
  {
    id: 'w1-letter-a02',
    task: 1,
    category: 'letter',
    prompt: 'There is a busy road outside a primary school in your area, and you think it is dangerous for children to cross. Write a letter to your local council. In your letter: describe the situation, explain why it is dangerous, suggest what the council should do about it.',
    minWords: 150,
    timeMinutes: 20,
    sampleAnswers: [
      {
        band: 5,
        text: `Dear Sir or Madam,

I am writing about the road in front of Nguyen Du primary school. I live near there and my son study in this school, so I very worry.

The road is very busy. There are many motorbike, car and truck, especially in the morning and at 4 o'clock when the school finish. There is no traffic light and no line for walking. Children must run across the road.

It is very dangerous because drivers go very fast and they don't stop for children. Children are small so drivers cannot see them. Last month one girl was hit by motorbike and she break her arm. Many parents are scare.

I think the council should put a traffic light in there. You also can paint a crossing line and put a sign "School, slow down". Another way is a police stand there in the morning. Please do something quickly before have more accident.

I am waiting your answer.

Yours faithfully,

Tran Thi Lan`,
        explanation: 'About Band 5: the situation, the danger and several solutions are all present, and the injured girl is a useful piece of support. Errors are frequent ("my son study", "I very worry", "Many parents are scare", "before have more accident"), and the sentences are mostly short and simple, though the meaning is always clear.',
      },
      {
        band: 6,
        text: `Dear Sir or Madam,

I am writing to express my concern about the road outside Hillside Primary School on Park Road, where my son is a pupil.

At the moment, this road is extremely busy, especially between 7.30 and 8.30 in the morning and again in the afternoon. A large number of cars and lorries use it, and there is no pedestrian crossing near the school gate.

This is very dangerous for several reasons. First, many drivers go much too fast, even when children are waiting at the side of the road. Second, parents often park their cars in front of the school, so drivers cannot see the children until they step out. Last month, a young girl was knocked down and broke her arm.

I would like to suggest that the council builds a crossing with traffic lights as soon as possible. It would also be helpful to reduce the speed limit to 30 kilometres per hour and to stop people parking near the entrance.

I hope you will consider these ideas. I look forward to your reply.

Yours faithfully,

Lan Tran`,
        explanation: 'A clear Band 6 letter: the three points are well organised, the opening and closing are appropriate, and errors are rare. The structure is mechanical ("First", "Second") and the vocabulary stays general ("very dangerous", "these ideas"), so it does not show the range needed for a higher band.',
      },
      {
        band: 8,
        text: `Dear Sir or Madam,

I wish to draw your attention to a serious hazard on Park Road, directly outside Hillside Primary School, which my seven-year-old son attends.

The road has become a popular short cut to the new industrial estate, and at the start and end of the school day it carries a constant stream of cars, vans and heavy lorries. Remarkably, there is no crossing of any kind within 300 metres of the gate.

The danger is compounded by the bend just before the school, which leaves drivers very little time to react, and by parked cars that hide small children until they are already in the road. Only last month, a girl in Year 2 was struck by a motorcycle and suffered a broken arm. It could easily have been far worse.

I would urge the council to install a signal-controlled crossing opposite the main entrance. As this may take some months, I suggest that in the meantime you introduce a 30 km/h limit, ban parking near the gate and employ a crossing patrol at peak times.

I very much hope that action will be taken before another child is hurt.

Yours faithfully,

Lan Tran`,
        explanation: 'A strong Band 8 letter: the danger is analysed rather than simply asserted, with the bend, the parked cars and the short-cut traffic all explained. The distinction between a long-term fix and interim measures is well handled, and the formal vocabulary ("draw your attention to", "compounded by", "I would urge") is precise and natural.',
      },
    ],
  },
  {
    id: 'w1-letter-a03',
    task: 1,
    category: 'letter',
    prompt: 'You have seen an advertisement for a part-time job as an assistant at your local public library. Write a letter to the head librarian to apply for the job. In your letter: explain why you are interested in the job, describe your relevant skills and experience, say when you are available to work.',
    minWords: 150,
    timeMinutes: 20,
    sampleAnswers: [
      {
        band: 4.5,
        text: `Dear Sir or Madam,

I saw your advertise about part-time job in library and I want to apply it. I am 20 years old and I am student of university.

I interested in this job because I very like book. Since I am child I often go to library. Also I need money for pay my school fee. Library is quiet place so I think it is good for me.

About experience, I worked in a coffee shop for one year. I can talk with customer and use computer good. I am hard-working and friendly person. In high school I helped my teacher to arrange the books in class.

I can work on Monday, Wednesday and weekend. In the morning I have class so only afternoon and evening is okay.

Please give me this job. I hope to hear from you.

Yours faithfully,

Pham Quoc Huy`,
        explanation: 'Around Band 4.5: all three points are attempted and the message is understandable, but the letter is short and thinly developed. Errors are systematic ("your advertise", "I interested", "I very like book", "for pay my school fee"), and "Please give me this job" is too direct for an application.',
      },
      {
        band: 6.5,
        text: `Dear Sir or Madam,

I am writing to apply for the position of part-time library assistant, which I saw advertised on your website last week.

I am very interested in this job because I have been a member of the library since I was a child and I really enjoy reading. I am currently studying education at university, so I would welcome the chance to work in a place that helps people to learn.

I believe I have the skills you need. For the past year, I have worked at a coffee shop, where I have learned to deal with customers politely and to stay calm when it is busy. I am also confident with computers and I am a well-organised person. In addition, I volunteered in my school library for two terms, where I returned books to the shelves.

I am available on Monday and Wednesday afternoons and all day at weekends. I could start at the beginning of next month.

I would be happy to attend an interview at any time. I look forward to hearing from you.

Yours faithfully,

Huy Pham`,
        explanation: 'A sound Band 6.5 application: it answers every point fully, is logically paragraphed and keeps a suitably formal tone. The phrasing is correct but relies on stock expressions, and qualities such as "well-organised" are stated without an example to back them up.',
      },
      {
        band: 8,
        text: `Dear Sir or Madam,

I am writing to apply for the post of part-time library assistant advertised on your website on 3 May.

The library has been part of my life since I first attended the Saturday story sessions at the age of six. Now that I am in my second year of an education degree, I am keen to contribute to a service that does so much to encourage reading in our community, particularly among children.

I believe my experience would equip me well for the role. A year behind the counter of a busy coffee shop has taught me to handle enquiries patiently, even when there is a queue. As a volunteer in my school library, I reshelved returns and helped to catalogue some 400 donated books, so I am familiar with the Dewey system. I am also comfortable with databases and spreadsheets.

I am free on Monday and Wednesday afternoons from 1 p.m. and throughout the weekend, and I could offer additional hours during university holidays. I am able to start from 1 June.

I would welcome the opportunity to discuss my application at an interview.

Yours faithfully,

Huy Pham`,
        explanation: 'A strong Band 8 letter: every claim is supported with something specific, such as the 400 donated books and the Dewey system, which makes the application persuasive. The tone is confident without boasting, and structures like "Now that I am..." and "A year behind the counter... has taught me" show flexible control.',
      },
    ],
  },
  {
    id: 'w1-letter-a04',
    task: 1,
    category: 'letter',
    prompt: 'On a recent flight, your suitcase was badly damaged. Write a letter to the airline. In your letter: give details of your flight, describe the damage to your suitcase and its contents, say what you expect the airline to do.',
    minWords: 150,
    timeMinutes: 20,
    sampleAnswers: [
      {
        band: 5,
        text: `Dear Sir or Madam,

I am writing to complain about my suitcase. It was broken when I flied with your company.

My flight was from Ho Chi Minh City to Da Nang on 12 March, the flight number is VJ 624. When I arrived, I waited my suitcase very long time. When it came, I was very shock. One wheel was lost and there is a big hole in the side. The lock also broke.

Inside the suitcase, my clothes were wet and dirty. I bought a present for my mother, it is a ceramic cup, and it was broke into pieces. I am very angry because this suitcase is new, I buy it only two months ago with 1,500,000 dong.

I want your company pay money for the suitcase and the cup. Total is 2,000,000 dong. I send you the photos and the ticket. Please solve this problem quickly, if not I will never fly with you again.

Yours faithfully,

Nguyen Van Nam`,
        explanation: 'About Band 5: the flight details, damage and demand are all there, with useful figures. However, past-tense and verb-form errors recur ("flied", "was very shock", "was broke", "I buy it"), sentences are joined with commas, and the closing threat is too aggressive for a formal complaint.',
      },
      {
        band: 6.5,
        text: `Dear Sir or Madam,

I am writing to complain about the damage to my suitcase on a recent flight with your airline.

I travelled from Ho Chi Minh City to Da Nang on 12 March on flight VJ 624. When I collected my luggage, I was very disappointed to see that it had been badly damaged.

One of the wheels was missing, there was a large crack in one side and the lock was broken. As it was raining that day, water had got into the case and most of my clothes were wet. Unfortunately, a ceramic cup that I had bought as a present for my mother was also broken into pieces.

I reported the problem at the baggage desk and received a report form. The suitcase was only two months old and cost 1,500,000 dong, and the cup cost 500,000 dong. I would therefore like you to pay me 2,000,000 dong in compensation. I have attached photographs, the receipts and a copy of my boarding pass.

I look forward to receiving your reply soon.

Yours faithfully,

Nam Nguyen`,
        explanation: 'A good Band 6.5 complaint: information is presented in a logical order, the compensation figure is clearly justified and the tone stays controlled. Grammar is largely accurate, but the range is modest, with several simple linked clauses and repetition of "broken" and "damaged".',
      },
      {
        band: 8,
        text: `Dear Sir or Madam,

I am writing to seek compensation for damage to my luggage during flight VJ 624 from Ho Chi Minh City to Da Nang on 12 March (booking reference QK7T2M).

My hard-shell suitcase, which I had checked in in perfect condition, arrived on the carousel with a wheel torn off, a crack some 20 centimetres long down one side and a lock that no longer closed. Because it had evidently been left out in the rain, water had seeped through the crack and soaked most of my clothes. A hand-painted ceramic cup, intended as a birthday present for my mother, had been smashed beyond repair.

I reported the matter at the baggage desk before leaving the airport, and I enclose a copy of the report, together with photographs and receipts. The case, bought only two months ago, cost 1,500,000 dong and the cup 500,000 dong. I therefore expect to be reimbursed 2,000,000 dong in full.

I have travelled with your airline many times without any difficulty, and I trust that you will resolve this within 14 days.

Yours faithfully,

Nam Nguyen`,
        explanation: 'A strong Band 8 letter: the booking reference, the dimensions of the crack and the enclosed evidence make the claim precise and credible. It is assertive yet measured, with accurate passive and participle structures ("intended as a birthday present", "smashed beyond repair") and a sensible deadline.',
      },
    ],
  },
  {
    id: 'w1-letter-a05',
    task: 1,
    category: 'letter',
    prompt: 'You have read in a local newspaper that the city plans to turn a small park near your home into a car park. Write a letter to the editor of the newspaper. In your letter: say how you and other people use the park, explain why you are against the plan, suggest another solution to the parking problem.',
    minWords: 150,
    timeMinutes: 20,
    sampleAnswers: [
      {
        band: 5,
        text: `Dear Editor,

I read your newspaper yesterday and I know that the city want to change Hoa Binh park to a car park. I am disagree with this plan.

I live near the park for ten years. Every morning many old people do exercise there, and in the afternoon children play football. I also walk with my dog there. It is the only green place in our area, so it is very important for us.

I am against the plan because of some reasons. First, if there is no park, children don't have place to play and they will watch phone all day. Second, more cars will come and the air will be pollution. Third, the trees make our street cool in summer. If we cut them, it will be very hot.

For the parking problem, I think the city can build a car park under the ground or use the old market, which is empty now. People can also go by bus.

I hope the city will change the idea.

Yours faithfully,

Le Thi Hoa`,
        explanation: 'Around Band 5: the three points are addressed and the ideas are relevant, including a sensible alternative site. Errors such as "the city want", "I am disagree", "I live near the park for ten years" and "the air will be pollution" are frequent, and the organisation relies on "First, Second, Third".',
      },
      {
        band: 6.5,
        text: `Dear Sir or Madam,

I am writing in response to your recent article about the plan to turn Riverside Park into a car park. As a local resident, I am strongly opposed to this idea.

The park is used by many people every day. In the early morning, elderly people meet there to practise tai chi, and after school it is full of children playing. Office workers also like to eat their lunch on the benches.

In my opinion, losing the park would be a serious mistake. It is the only green space within walking distance, so families would have nowhere to relax. In addition, the trees provide shade and help to clean the air. A car park would bring more traffic, noise and pollution to our quiet streets.

I understand that parking is a problem in this area. However, there are better solutions. For example, the old market building on Station Road has been empty for years and could be used instead. The council could also improve the bus service so that fewer people need to drive.

I hope other readers will support me.

Yours faithfully,

Hoa Le`,
        explanation: 'A well-organised Band 6.5 letter: each bullet point has its own paragraph with clear examples, and the writer acknowledges the parking problem before offering alternatives. Grammar is accurate, though the vocabulary and sentence patterns are fairly conventional and the argument is not developed in much depth.',
      },
      {
        band: 8,
        text: `Dear Sir or Madam,

Your report of 6 June that Riverside Park is to be tarmacked over for parking will have dismayed many residents, myself included.

The park may be small, but it is rarely empty. Retired neighbours gather there at six for tai chi, market traders doze under the banyan trees at midday, and by late afternoon it becomes the only football pitch local children have. For those of us living in flats without so much as a balcony, it is effectively our garden.

Sacrificing it would be short-sighted. Mature trees that have taken forty years to grow cannot simply be replaced, and without their shade our streets would be noticeably hotter. Moreover, additional spaces tend to attract additional cars, so the congestion the scheme is meant to relieve could well get worse.

A far better option would be the disused market hall on Station Road, barely five minutes' walk away, which could be converted to hold vehicles on two levels. Combined with cheaper bus fares, this would ease the pressure without costing us a single tree.

I urge the council to think again.

Yours faithfully,

Hoa Le`,
        explanation: 'A strong Band 8 letter with a genuine public voice: the vivid details (tai chi at six, traders under the banyan trees) show the park\'s value instead of just stating it. The counter-argument that more spaces attract more cars is well made, and idiomatic formal language ("so much as a balcony", "short-sighted") is used accurately.',
      },
    ],
  },
  {
    id: 'w1-letter-a06',
    task: 1,
    category: 'letter',
    prompt: 'You are a regular user of a sports centre and you think its services could be improved. Write a letter to the manager of the centre. In your letter: say how often you use the centre and what for, describe the problems you have noticed, suggest some improvements.',
    minWords: 150,
    timeMinutes: 20,
    sampleAnswers: [
      {
        band: 5,
        text: `Dear Sir or Madam,

I am a member of your sport centre since last year. I go there three time a week for swim and play badminton. I like it but there are some problem I want to tell you.

First problem is the changing room. It is very dirty and the floor is always wet. Some lockers are broken, so I must bring my bag to the pool. Second, the badminton courts are too crowd in the evening. I often wait more than one hour. Third, the staff at the front desk is not helpful, they always look their phone.

I have some suggestion for you. You should clean the changing room more often, maybe every two hour. You can make a website for booking the court, so people don't need wait. Also you should train the staff to be more friendly. If you open until 11 pm, it is also good for people who work late.

I hope you will consider my ideas.

Yours faithfully,

Vo Minh Khoa`,
        explanation: 'About Band 5: the letter meets all three requirements, and the suggestions correspond to the problems. Plural and verb errors are constant ("three time", "for swim", "some problem", "don\'t need wait"), and the listing style with "First... Second... Third" keeps it basic.',
      },
      {
        band: 6,
        text: `Dear Sir or Madam,

I am writing to make some suggestions about your sports centre, where I have been a member for a year. I usually visit three evenings a week to swim and to play badminton with my colleagues.

Although I enjoy using the centre, I have noticed several problems recently. The changing rooms are often dirty and the floors are wet, which could cause someone to fall. A number of lockers are also broken. Another problem is that the badminton courts are very crowded after work, and we sometimes have to wait for over an hour.

I think there are some simple ways to improve the situation. Firstly, the changing rooms could be cleaned more often, especially in the evening. Secondly, it would be a good idea to introduce an online booking system for the courts. This would save members a lot of time. Finally, you could stay open until 11 p.m. on weekdays for people who finish work late.

I hope you will find these suggestions useful.

Yours faithfully,

Khoa Vo`,
        explanation: 'A competent Band 6 letter: it is clearly structured, covers all the points and maintains a polite tone with few mistakes. Linking is rather formulaic ("Firstly... Secondly... Finally") and the vocabulary is safe and repetitive, with "problems" and "suggestions" doing most of the work.',
      },
      {
        band: 7.5,
        text: `Dear Sir or Madam,

I have been a member of Northgate Sports Centre for just over a year, and I come in three evenings a week, mainly to swim and to play badminton with colleagues.

While I value the facilities, standards seem to have slipped in recent months. The changing rooms are frequently left with pools of water on the floor, which is an accident waiting to happen, and at least a third of the lockers no longer lock. Booking is another source of frustration: as courts are allocated on a first-come, first-served basis, we have more than once waited an hour only to go home without playing.

May I suggest a few changes? A cleaning check every two hours during peak times, with a signed record on the door, would make a visible difference. An online system allowing members to reserve courts up to a week ahead would put an end to the queues. You might also consider closing at 11 p.m. on weekdays, which would spread demand more evenly.

I would be happy to discuss these ideas with you in person.

Yours faithfully,

Khoa Vo`,
        explanation: 'A strong Band 7.5 letter: problems are illustrated concretely and each suggestion is practical and tied to its benefit. Tactful phrasing ("standards seem to have slipped", "May I suggest") and collocations such as "an accident waiting to happen" show good range. To reach Band 8 or above it would need to say a little more about how the problems affect members, particularly at the pool.',
      },
    ],
  },
];

export default items;
