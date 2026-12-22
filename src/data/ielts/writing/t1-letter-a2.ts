import type { IeltsWritingQuestion } from '../../ieltsWriting';

const items: IeltsWritingQuestion[] = [
  {
    id: 'w1-letter-a07',
    task: 1,
    category: 'letter',
    prompt: 'You recently took an evening course at a private college, and you were not satisfied with it. Write a letter to the director of the college. In your letter: give details of the course you took, explain why you were not satisfied, say what you would like the director to do.',
    minWords: 150,
    timeMinutes: 20,
    sampleAnswers: [
      {
        band: 5,
        text: `Dear Sir or Madam,

I want to complain about the computer course in your college. I studied it from September to November, every Tuesday and Thursday evening, and I paid 3 million dong.

I am not happy with this course because of many things. The advertisement said the class have only 15 students but in fact there was 30 students. Some computers did not work, so I must share with other person. The teacher often came late about twenty minutes and he speak too fast. I could not understand and he did not have time for answer question.

Also we did not learn Excel, but the advertisement said we will learn it. I need Excel for my job, so it is waste of my money and time.

I think you should give me back a half of the fee. If you cannot, please let me study again in another class for free with a better teacher. I hope you reply me soon.

Yours faithfully,

Dang Thi Mai`,
        explanation: 'Around Band 5: the course details, complaints and requested action are all clear and relevant. Frequent errors in agreement and verb form ("the class have", "there was 30 students", "he speak", "for answer question") weaken it, and linking is limited to "Also" and "so".',
      },
      {
        band: 6.5,
        text: `Dear Sir or Madam,

I am writing to complain about the Office Computer Skills course that I attended at your college from September to November. Classes were held on Tuesday and Thursday evenings, and the fee was 3 million dong.

Unfortunately, the course did not meet my expectations. Firstly, your advertisement stated that there would be no more than 15 students in each class, but there were actually 30. As several computers were not working, we often had to share. Secondly, the teacher frequently arrived late and spoke very quickly, so there was little time to ask questions. Finally, we never studied spreadsheets, although this was listed in the course description. This was the main reason why I joined, because I need this skill at work.

I would like you to refund half of the course fee. Alternatively, I would be willing to accept a free place on another course, provided that the class is small and spreadsheets are included.

I look forward to hearing your response.

Yours faithfully,

Mai Dang`,
        explanation: 'A solid Band 6.5 letter: the grievances are organised and compared with what was advertised, and the alternative remedy is a good touch. The language is accurate, including "provided that", but the linking is mechanical and the style lacks the variety of a higher band.',
      },
      {
        band: 8,
        text: `Dear Sir or Madam,

I am writing to register my dissatisfaction with the Office Computer Skills course, held on Tuesday and Thursday evenings from September to November, for which I paid 3 million dong.

I enrolled on the strength of your brochure, which promised groups of no more than 15 and ten hours of spreadsheet training. In reality, some 30 of us were crammed into a room where several machines did not work, and spreadsheets were never so much as mentioned. To make matters worse, our tutor regularly arrived 20 minutes late and then rushed through the material, leaving no time for questions.

This has been particularly frustrating because my employer expects me to take over the monthly accounts in January, which was my sole reason for signing up. I did raise these concerns with your reception staff in October, but heard nothing further.

In the circumstances, I believe a refund of half the fee would be reasonable. I would also be grateful to be offered a free place on your next spreadsheet course.

I look forward to receiving your reply within two weeks.

Yours faithfully,

Mai Dang`,
        explanation: 'A strong Band 8 letter: the contrast between what was promised and what was delivered is sharp, and the consequence for the writer\'s job explains why it matters. It uses varied, accurate structures and natural formal idiom ("on the strength of", "never so much as mentioned") without becoming rude.',
      },
    ],
  },
  {
    id: 'w1-letter-a08',
    task: 1,
    category: 'letter',
    prompt: 'You would like to create a community garden on a piece of unused land in your neighbourhood, and your local council offers small grants for community projects. Write a letter to the council to apply for a grant. In your letter: describe your project, explain how it will benefit local people, say how you will use the money.',
    minWords: 150,
    timeMinutes: 20,
    sampleAnswers: [
      {
        band: 4.5,
        text: `Dear Sir or Madam,

I am writing for ask money to make a garden in my neighbourhood. There is a empty land behind the apartment number 5. Now people throw rubbish there and it smell very bad.

My idea is we clean this land and plant vegetable and flower. Everyone can join. We will have some small areas for each family.

This garden is very good for people. Old people can do something and not feel boring. Children can learn about the tree. We will have fresh vegetable and the area will more beautiful. Neighbours also can know each other.

If you give us money, we will buy soil, seeds, tools and water pipe. We need about 10 million dong. We will do all the work by ourself so we don't pay worker.

I hope you agree with my project. Thank you very much.

Yours faithfully,

Bui Van Tam`,
        explanation: 'Roughly Band 4.5-5: the three points are covered and easy to follow, but the letter is at the short end and ideas are only listed. Errors are very frequent ("for ask money", "a empty land", "not feel boring", "the area will more beautiful"), and the vocabulary is basic.',
      },
      {
        band: 6.5,
        text: `Dear Sir or Madam,

I am writing to apply for a community grant to create a garden on the empty land behind Block 5 on Lotus Street.

At present, this land is covered in rubbish and is not used by anyone. Our plan is to clear it and divide it into small plots where families can grow vegetables, herbs and flowers. We would also add a few benches so that people can sit and talk.

I believe the garden would bring many benefits to local people. Retired residents would have an enjoyable activity and get some exercise, while children could learn how food is grown. It would also give neighbours a chance to get to know each other. In addition, the area would look much more attractive and would no longer smell unpleasant.

We are requesting 10 million dong. This money would be spent on soil, seeds, tools, a water pipe and two benches. Residents have already agreed to do all the work themselves at weekends.

I hope you will support our application. I look forward to your reply.

Yours faithfully,

Tam Bui`,
        explanation: 'A clear Band 6.5 application: the project, benefits and spending are each explained in a well-linked paragraph. It is accurate and appropriately formal, but the budget is not broken down and the phrasing ("many benefits", "much more attractive") is rather general.',
      },
      {
        band: 8,
        text: `Dear Sir or Madam,

On behalf of the residents of Block 5, Lotus Street, I wish to apply for a community grant to turn the derelict plot behind our building into a shared garden.

The site, roughly 200 square metres, has long been a dumping ground for rubbish. We propose to clear it and lay out twenty raised beds for vegetables and herbs, with a shaded seating area in one corner.

The benefits would reach well beyond fresh produce. Many of our elderly neighbours live alone and rarely venture out, and the garden would give them both gentle exercise and company. Children growing up among concrete would see for themselves where their food comes from, and a source of foul smells and mosquitoes would disappear.

We are seeking 10 million dong, of which 4 million would go on soil and timber for the beds, 3 million on a water supply, and the remainder on tools, seeds and benches. Labour will cost nothing, as eighteen households have already signed up to work at weekends.

I would be delighted to show a council officer around the site.

Yours faithfully,

Tam Bui`,
        explanation: 'A strong Band 8 application: the size of the site, the itemised budget and the eighteen committed households make the proposal convincing. Benefits are developed with insight, especially the point about isolated elderly residents, and the register and grammar are consistently assured.',
      },
    ],
  },
  {
    id: 'w1-letter-a09',
    task: 1,
    category: 'letter',
    prompt: 'You are organising a charity run and are looking for a local business to sponsor it. Write a letter to the manager of a company in your area. In your letter: explain what the event is for, say what kind of support you need, describe how the company would benefit.',
    minWords: 150,
    timeMinutes: 20,
    sampleAnswers: [
      {
        band: 5,
        text: `Dear Sir or Madam,

My name is Hoang Anh and I am a member of a volunteer club in our city. I write this letter to ask your company help us for a charity run.

The run will be on 20 October, the distance is 5 kilometres. We want to collect money for the poor children in mountain area. Many of them don't have warm clothes and school books in winter, so we want to help them.

We need your support. Can you give us some money, about 20 million dong? We also need drinking water and T-shirt for 300 runners. If your staff want to join, they are very welcome.

Your company will get many benefit if you support us. We will print your logo on T-shirt and banner. Many people will see it and know your company. The newspaper maybe write about the event too. People will think your company is kind and they will buy your product more.

I hope receive your answer soon.

Yours faithfully,

Hoang Anh`,
        explanation: 'About Band 5: the purpose, support needed and benefits are all addressed with concrete figures. Errors such as "ask your company help us", "many benefit", "maybe write" and "I hope receive" are noticeable, and the direct question "Can you give us some money" is too informal for a business request.',
      },
      {
        band: 6.5,
        text: `Dear Sir or Madam,

I am writing on behalf of the Green Heart Volunteer Club to ask whether your company would be interested in sponsoring our charity run.

The event will take place on 20 October in Central Park, and we expect about 300 people to run a distance of five kilometres. All the money raised will be used to buy warm clothes and school books for children in mountain villages, where winters can be very harsh.

We would be very grateful for your financial support of 20 million dong, which would cover the cost of T-shirts and medals. If you are unable to give money, we would also welcome donations of bottled water or snacks for the runners.

Sponsoring the run would be good for your company as well. Your logo would be printed on all the T-shirts and banners, and we would mention your name in our speeches and on our social media pages. It would also show the community that your business cares about people in need.

I look forward to hearing from you.

Yours faithfully,

Anh Hoang`,
        explanation: 'A good Band 6.5 letter: the request is polite, offers an alternative to money and explains several benefits clearly. It is accurate and well organised, though the persuasion is fairly generic and phrases like "good for your company as well" are a little plain.',
      },
      {
        band: 8,
        text: `Dear Sir or Madam,

I am writing on behalf of the Green Heart Volunteer Club to invite your company to become the main sponsor of our charity run on 20 October.

The five-kilometre race, to be held in Central Park, aims to raise money for some 150 primary pupils in remote mountain villages, many of whom walk to school in winter without a proper coat. Every dong collected from entry fees will go on warm clothing and textbooks.

To achieve this, we need help with our running costs. A contribution of 20 million dong would pay for T-shirts and medals for 300 participants. We would be equally grateful for support in kind, such as bottled water or the loan of a sound system.

In return, your logo would appear prominently on every shirt, on the banners at the start and finish lines and in all our online publicity, which reached over 40,000 people last year. The event is also an excellent opportunity for your staff to take part as a team, and to be seen giving something back to the neighbourhood.

I would welcome the chance to discuss this with you in more detail.

Yours faithfully,

Anh Hoang`,
        explanation: 'A strong Band 8 letter: it persuades with specific numbers (150 pupils, 300 participants, 40,000 people reached) and frames the benefits from the company\'s point of view. Formal expressions such as "support in kind" and "giving something back" are used naturally, and the cohesion is smooth.',
      },
    ],
  },
  {
    id: 'w1-letter-a10',
    task: 1,
    category: 'letter',
    prompt: 'You travel to work by bus, and recently the service on your route has become unreliable. Write a letter to the manager of the bus company. In your letter: explain which service you use, describe the problems and their effect on you, suggest what the company should do.',
    minWords: 150,
    timeMinutes: 20,
    sampleAnswers: [
      {
        band: 5,
        text: `Dear Sir or Madam,

I am writing to complain about the bus number 8. I take this bus every day from Thu Duc to my office in the city centre at 7 o'clock.

Since two months, the bus is very bad. It always come late, sometimes 30 minutes. Last week it did not come two times and I had to take a taxi, which is expensive for me. When the bus come, it is too full and I cannot get on. The air conditioner is also broke, so it is very hot.

Because of this problem, I was late for work many times. My boss was angry and he said if I am late again, I will lose my bonus. I feel very stressful every morning.

I suggest your company add more buses in the busy time. You should also make an app, so passengers can know where is the bus. And please repair the air conditioner.

I hope you will improve soon.

Yours faithfully,

Do Thanh Long`,
        explanation: 'Around Band 5: the route, the problems, their effects and the suggestions are all included in a clear order. Errors in tense and verb form ("Since two months, the bus is", "It always come late", "is also broke", "know where is the bus") occur throughout, and the vocabulary is limited.',
      },
      {
        band: 6,
        text: `Dear Sir or Madam,

I am writing to complain about the number 8 bus service, which I use every weekday to travel from Thu Duc to the city centre. I usually catch the 7 a.m. bus.

Over the past two months, the service has become very unreliable. The bus often arrives 20 or 30 minutes late, and twice last week it did not come at all. When it finally arrives, it is usually so crowded that I cannot get on. In addition, the air conditioning on some buses is not working.

These problems have had a bad effect on me. I have been late for work several times, and my manager has warned me that I may lose my monthly bonus. I have also had to pay for taxis, which I cannot really afford.

I would suggest that your company provides more buses during the rush hour. It would also be useful to have a mobile app which shows where the buses are. Finally, please repair the air conditioning.

I hope to see an improvement soon.

Yours faithfully,

Long Do`,
        explanation: 'A competent Band 6 letter: all points are covered, paragraphing is sensible and there are very few grammatical errors. The sentences and vocabulary are straightforward ("a bad effect", "It would also be useful"), and the suggestions are stated without much explanation.',
      },
      {
        band: 7.5,
        text: `Dear Sir or Madam,

I am a daily passenger on your number 8 route, taking the 7 a.m. bus from Thu Duc to the city centre, and I am writing about the sharp decline in this service over the past two months.

Delays of half an hour have become routine, and on two mornings last week the bus failed to appear altogether. When one does turn up, it is often so packed that the driver simply drives past the stop. Several vehicles also have faulty air conditioning, which makes the journey thoroughly unpleasant.

The consequences for me have been considerable. I have already been late four times this month, putting my attendance bonus at risk, and I have had to resort to taxis that I can ill afford.

I appreciate that roadworks on the highway may be partly to blame. Nevertheless, could you not run extra buses between 6.30 and 8.30, and publish live arrival times on a phone app? Even a text alert about cancellations would allow passengers to make other arrangements.

I look forward to hearing what steps you intend to take.

Yours faithfully,

Long Do`,
        explanation: 'A strong Band 7.5 letter: the effects are specific and the writer shows nuance by acknowledging the roadworks before making suggestions. Vocabulary such as "resort to" and "can ill afford" is well used; the rhetorical question is slightly less formal than the rest but still appropriate.',
      },
    ],
  },
  {
    id: 'w1-letter-a11',
    task: 1,
    category: 'letter',
    prompt: 'The company you work for has asked employees for ideas on how to improve the staff canteen. Write a letter to the office manager. In your letter: say what you think of the canteen at present, suggest some changes, explain how these changes would benefit the company.',
    minWords: 150,
    timeMinutes: 20,
    sampleAnswers: [
      {
        band: 5,
        text: `Dear Ms Thompson,

I know that the company want ideas about the staff canteen, so I write to give you my opinion.

Now the canteen is not very good. The food is same every week, mostly fried food and rice. There is no many vegetable. It is also small and noisy, at 12 o'clock we must stand in a long line and some people don't have seat. But the price is cheap and the workers there are friendly.

I have some ideas. First, you should change the menu every day and have more healthy food like soup, salad and fruit. Second, we can have lunch in two different time, so it is not too crowd. Third, please put more tables and some plants to make it comfortable.

These changes are good for company. If staff eat healthy, they will not sick often and they work better. They also don't go outside for lunch, so they come back to work on time.

Best regards,

Nhung`,
        explanation: 'About Band 5: the letter gives a balanced view of the canteen, relevant changes and benefits to the company. Errors are common ("the company want", "no many vegetable", "two different time", "they will not sick"), and "Best regards" with a first name only is a little casual for this formal task.',
      },
      {
        band: 6.5,
        text: `Dear Ms Thompson,

I am writing to share my ideas about how the staff canteen could be improved.

In my opinion, the canteen has some good points, as the prices are reasonable and the staff are very friendly. However, the menu does not change much and most dishes are fried. It is also very crowded at midday, so people have to queue for a long time and sometimes cannot find a seat.

Firstly, I suggest offering healthier choices, such as salads, soups and fresh fruit, and changing the menu every week. Secondly, different departments could have their lunch break at different times. This would reduce the queues without costing any money. It would also be nice to have a few more tables.

I believe these changes would benefit the company. Employees who eat well are likely to be healthier and to take fewer days off sick. They would also be more likely to stay in the building at lunchtime, so they would return to work on time.

I hope you will find these ideas helpful.

Yours sincerely,

Nhung Le`,
        explanation: 'A solid Band 6.5 letter: it is balanced, well organised and links each change to a reasonable benefit, with "without costing any money" a nice practical point. The language is accurate but conventional, and "It would also be nice" is slightly weak in a formal proposal.',
      },
      {
        band: 8,
        text: `Dear Ms Thompson,

I was pleased to hear that the company is seeking ideas about the staff canteen, and I would like to offer a few.

The canteen already has much in its favour: meals are affordable and the kitchen team are unfailingly cheerful. That said, the menu has become rather monotonous, with fried dishes on offer almost every day, and the midday crush means that some colleagues spend half their break queuing, only to eat at their desks.

I would propose two changes. The first is a rotating four-week menu, including at least one vegetarian option and fresh fruit each day. The second is to stagger lunch breaks by department, starting at 11.45, 12.15 and 12.45, which would ease congestion at no extra cost.

Both measures should pay for themselves. Staff who eat a balanced meal are less likely to flag in the afternoon or to fall ill, and a pleasant canteen would keep people on the premises, where they can mix with colleagues from other teams. It might even help the company to attract and retain good employees.

I hope these suggestions are useful.

Yours sincerely,

Nhung Le`,
        explanation: 'A strong Band 8 letter: praise is offered tactfully before criticism, and the proposals are detailed enough to act on, with exact lunch times. It shows flexible, accurate language ("much in its favour", "flag in the afternoon", "pay for themselves") and argues the company benefit convincingly.',
      },
    ],
  },
];

export default items;
