import type { IeltsWritingQuestion } from '../../ieltsWriting';

const items: IeltsWritingQuestion[] = [
  {
    id: 'w1-letter-b06',
    task: 1,
    category: 'letter',
    prompt: 'You were unable to go to a close friend’s birthday party. Write a letter to your friend. In your letter: apologise and explain why you could not go, ask about the party, suggest how you could make it up to your friend.',
    minWords: 150,
    timeMinutes: 20,
    sampleAnswers: [
      {
        band: 5,
        text: `Dear Mai,

I am very sorry because I did not come to your birthday party last Saturday. I know you are sad and maybe angry with me.

The reason is my motorbike was broken on the way to your house. It was raining very heavy and I must push it for long time to find a repair shop. My phone was also run out of battery, so I cannot call you. When I arrived home, it was already 10 p.m. and I was very tired and wet.

How was the party? Did many people come? What present did you get? I heard from Hung that you had a big cake and everybody sang karaoke. I am very regret that I missed it.

I want to make it up to you. This weekend, I will invite you to eat hotpot in your favourite restaurant and I will pay. I also have a gift for you, I hope you will like it.

Please forgive me.

Your friend,
[Your name]`,
        explanation: 'Around Band 5: the apology, the reason, the questions and the offer are all clearly present. Repeated errors ("raining very heavy", "I must push", "was also run out of battery", "I am very regret") show limited control of tense and verb forms, although the meaning is never lost.',
      },
      {
        band: 6.5,
        text: `Dear Mai,

I am really sorry that I missed your birthday party on Saturday. I had been looking forward to it for weeks, and I feel terrible about letting you down.

I set off in good time, but halfway there my motorbike broke down in the pouring rain. I had to push it for nearly an hour before I found a repair shop that was still open. To make things worse, my phone battery was dead, so I could not even call you. By the time I got home, it was after ten o'clock and I was soaked.

How did the party go? Did your brother manage to come back from Hue? Hung told me that there was a huge cake and lots of karaoke, so I am sure everyone had a great time.

I would love to make it up to you. Are you free this Saturday? I would like to take you out for hotpot at your favourite restaurant, and it will be my treat. I also have your present waiting here.

I hope you can forgive me.

Love,
[Your name]`,
        explanation: 'A natural, well-paced Band 6.5-7 letter: the explanation is told as a short, coherent story and the friendly tone fits the relationship. Phrases such as "letting you down", "To make things worse" and "my treat" are used correctly, though the range remains moderate and some sentences are rather careful.',
      },
      {
        band: 8,
        text: `Dear Mai,

I owe you an enormous apology. You only turn twenty-five once, and where was your so-called best friend? Standing at the side of the road, looking like a drowned rat.

I honestly did set off early. Just past the bridge, the heavens opened and my bike spluttered to a halt. My phone, which had chosen that very evening to die, was no help at all, so I pushed the wretched thing for almost an hour before a mechanic took pity on me. By then I was in no state to be seen at a party.

I've been dying to hear how it went. Did your brother make it back from Hue? Is it true that Hung sang three love songs in a row, and did anyone have the courage to stop him?

Let me make it up to you properly. Keep Saturday evening free: I'm taking you for hotpot, followed by that film you keep going on about, even though you know I can't stand horror. If that isn't true remorse, what is?

Forgive me?

Love,
[Your name]`,
        explanation: 'A Band 8 letter: the apology is sincere but playful, which is just right for a close friend, and the excuse is told vividly. Idiom ("drowned rat", "the heavens opened", "took pity on me") and rhetorical questions are handled with confidence, and all three bullet points are developed fully.',
      },
    ],
  },
  {
    id: 'w1-letter-b07',
    task: 1,
    category: 'letter',
    prompt: 'You are planning to have some building work done on your house, and it may disturb the family next door. Write a letter to your neighbour. In your letter: describe the work that will be done, explain how it may affect your neighbour, say what you will do to reduce the problems.',
    minWords: 150,
    timeMinutes: 20,
    sampleAnswers: [
      {
        band: 5,
        text: `Dear Mr. and Mrs. Brown,

I am writing for tell you that my family will repair our house next month. We want to build one more room on the second floor, because my son is growing and he need his own room. Also we will change the old kitchen.

The work will start on 5 May and finish in about six week. The workers will come from 8 a.m. to 5 p.m. from Monday to Friday. I am afraid it will be very noise, specially in the first week when they break the wall. There will be also many dust, and the truck may park in front of your gate.

To reduce the problem, I will tell the workers do not make noise before 8 o'clock and on the weekend. They will cover the area with plastic. The truck will not stop at your gate for long time.

If you have any problem, please call me. I am very sorry for this inconvenient.

Yours sincerely,
[Your name]`,
        explanation: 'About Band 5: the content is relevant and complete, with dates and working hours that the neighbour would need. Errors in word form and grammar are common ("writing for tell you", "very noise", "many dust", "this inconvenient"), and "Yours sincerely" is a little stiff after an otherwise simple letter.',
      },
      {
        band: 6.5,
        text: `Dear Mr. and Mrs. Brown,

I hope you are both well. I am writing to let you know that we are going to have some building work done on our house next month.

We plan to add an extra bedroom on the second floor for our son and to replace our old kitchen. The work is due to start on 5 May and should take around six weeks. The builders will be here from 8 a.m. to 5 p.m., Monday to Friday.

I am afraid there will be some disturbance, especially during the first week, when an inside wall has to be knocked down. There is likely to be noise and dust, and delivery trucks may sometimes need to stop near your gate.

We will do our best to keep these problems to a minimum. I have asked the builders not to work at weekends, and they will put up plastic sheets to stop the dust spreading. I will also make sure that your entrance is never blocked for more than a few minutes.

If you have any concerns, please do not hesitate to call me.

Kind regards,
[Your name]`,
        explanation: 'A clear, considerate Band 6.5-7 letter: each bullet point has its own paragraph and the semi-formal register is consistent. Useful structures ("is due to start", "have some building work done") are accurate, but the phrasing is largely standard and does not show much flexibility.',
      },
      {
        band: 7.5,
        text: `Dear Mr. and Mrs. Brown,

I hope you're both well. Before any scaffolding appears, I wanted to give you fair warning that we're having some work done on the house.

Now that our son has outgrown the box room, we've decided to build an extra bedroom above the garage, and we're ripping out the kitchen while we're at it. The builders expect to start on 5 May and be finished within six weeks, working from eight until five on weekdays.

I'm afraid it won't be a particularly peaceful time. The first week, when they knock through the upstairs wall, is bound to be the noisiest, and there may be the odd lorry blocking part of the lane. As I know Mrs. Brown works from home, this could be especially trying for you.

We'll do what we can to limit the nuisance. There will be no work at weekends, dust sheets will go up along the fence, and deliveries will be arranged for late morning. You're also very welcome to use our front room, on the far side of the house, if you need somewhere quiet for an important call.

Do knock if anything bothers you.

Best wishes,
[Your name]`,
        explanation: 'A Band 8 letter in quality: it anticipates the neighbours\' particular situation and offers a practical, generous solution. Precise, natural language ("fair warning", "ripping out", "is bound to be", "the odd lorry") and an easy, polite tone show a high degree of control.',
      },
    ],
  },
  {
    id: 'w1-letter-b08',
    task: 1,
    category: 'letter',
    prompt: 'A relative has sent you a gift of money for your birthday. Write a letter to your relative. In your letter: thank your relative, explain how you have used or will use the money, give some news about your life.',
    minWords: 150,
    timeMinutes: 20,
    sampleAnswers: [
      {
        band: 4.5,
        text: `Dear Uncle Ba,

Thank you very much for the money you send me for my birthday. I was very surprise and happy when my mother give me the envelope. You are always kind with me.

I think a lot about what I will do with this money. Now I decide to buy a new bicycle. My old bicycle is broken many times and I go to school late. With the new one, I can go to school faster and also I can do exercise. If there is some money left, I will buy some books for study English.

About my life, everything is good. I am in grade 12 now so I study very hard for the exam. I want to study about tourism in university. My little sister start to go to school and she cry every morning.

How are you and aunt? I hope you come to visit us in summer.

Love,
[Your name]`,
        explanation: 'About Band 4.5-5: thanks, plans for the money and family news are all included, and the affectionate tone is appropriate. Tense errors are very frequent ("you send", "my mother give", "she cry"), and the ideas are expressed with a narrow range of simple vocabulary.',
      },
      {
        band: 6,
        text: `Dear Uncle Ba,

Thank you so much for the generous gift that you sent me for my birthday. It was a lovely surprise when Mum handed me the envelope.

After thinking about it carefully, I have decided to buy a new bicycle. My old one keeps breaking down, and I have been late for school several times because of it. A new bike will make my journey easier and it will also help me to keep fit. If there is any money left over, I am going to buy some English books.

As for my news, I am now in my final year of high school, so I am studying very hard for my exams. I hope to study tourism at university next year because I enjoy meeting people. My little sister has just started primary school. She cried every morning in the first week, but now she loves it.

How are you and Aunt Sau? I hope you can both visit us this summer. We miss you.

Love,
[Your name]`,
        explanation: 'A sound Band 6-6.5 letter: all three points are addressed clearly with reasons, and errors are rare. The language is straightforward and repetitive in places ("study" appears several times), so it lacks the range needed for a higher score.',
      },
      {
        band: 8,
        text: `Dear Uncle Ba,

You really shouldn't have, but I'm awfully glad you did! When Mum handed me your envelope on my birthday, I was completely taken aback. Thank you.

I was determined not to fritter it away on bubble tea, and I'm proud to report that I haven't. Instead, I've bought a second-hand bicycle with a sturdy basket and brakes that actually work. You'll remember my old one, which shed its chain at the slightest provocation. I now get to school with time to spare, and my teacher has stopped giving me that look.

Life is busy at the moment. With my final exams only three months away, I practically live at my desk. I've set my heart on studying tourism, and I've started chatting to visitors by the lake at weekends to polish my English. Meanwhile, little Na has begun primary school. She howled all through the first week, and now she can't bear to miss a day.

How's Aunt Sau's garden coming along? Do come down this summer. I'll happily give you a tour, though you may have to follow my bicycle.

With love and thanks,
[Your name]`,
        explanation: 'A warm, engaging Band 8 letter: the thanks sound genuine, the use of the money is illustrated with a small story and the news is selected with the reader in mind. Vocabulary such as "taken aback", "fritter it away" and "set my heart on" is precise and natural, and punctuation and grammar are secure.',
      },
    ],
  },
  {
    id: 'w1-letter-b09',
    task: 1,
    category: 'letter',
    prompt: 'You met someone on a short course who told you about a volunteer group that he or she belongs to. You are now interested in joining in. Write a letter to this person. In your letter: remind the person who you are, say why you are interested in the group, ask for some information about what volunteers do.',
    minWords: 150,
    timeMinutes: 20,
    sampleAnswers: [
      {
        band: 5,
        text: `Dear Sarah,

Do you remember me? My name is Phuong. We met in the first aid course in last month. I sat next to you and we practised together with the bandage. I am the girl who always drink milk coffee.

In the break time, you told me about your group which clean the beach and teach the children. I think about it many time and now I want to join. I want to do something useful for my city, and also I want to make friend and practise my English, because now I only work and go home.

Can you give me some informations? When does the group meet? What do the volunteers do? I am not good at teaching, so can I only clean the beach? Do I need to pay money or bring something? How many hour do I need in one week?

I hope to hear from you soon. Thank you for your help.

Best regards,
[Your name]`,
        explanation: 'Around Band 5: the writer reminds the reader of the meeting, gives reasons and asks several relevant questions, so the task is achieved. Mistakes such as "in last month", "who always drink", "many time" and "some informations" are frequent, and the string of short questions reads a little abruptly.',
      },
      {
        band: 6.5,
        text: `Dear Sarah,

I hope you are well. I am not sure if you remember me, but we attended the same first aid course last month. I am Phuong, and I was your partner when we practised tying bandages.

During one of the breaks, you told me about the volunteer group that you belong to, which cleans beaches and runs lessons for children. I have been thinking about it since then, and I would really like to get involved. I want to do something useful for the city, and it would also be a good chance to meet new people, as my life at the moment is mainly work and home.

Could you tell me a little more about what volunteers actually do? For example, how often does the group meet, and how much time are members expected to give each month? I have no experience of teaching, so I would like to know whether there are other ways to help. Is there anything I need to pay for or bring with me?

I look forward to hearing from you.

Best regards,
[Your name]`,
        explanation: 'A well-constructed Band 6.5-7 letter: the reminder is specific, the motivation is explained and the questions are polite and clearly grouped. Grammar is accurate with some variety, but expressions like "do something useful" and "a good chance to meet new people" are fairly conventional.',
      },
      {
        band: 8,
        text: `Dear Sarah,

I hope this finds you well. You may remember me from the first aid course at the community centre last month: I'm Phuong, your partner for the bandaging practice, who wrapped your wrist so tightly that your fingers turned pink.

Over coffee, you mentioned that you spend your Sunday mornings with a group that clears rubbish from the beach and helps local children with their reading. It has stayed on my mind. I moved here for work a year ago and, to be honest, I've seen very little of the city beyond my office. I'd love to put something back into the place, and to get to know people who aren't discussing spreadsheets.

Would you mind telling me a bit more about what's involved? I'm curious about what a typical session looks like and how much of a commitment members are expected to make. I've never taught anyone anything, so is there any training, or would I be better off sticking to the litter picking to begin with? And should I bring my own gloves?

No rush at all, but I'd be really grateful to hear from you.

Best wishes,
[Your name]`,
        explanation: 'A Band 8 letter: the humorous reminder is memorable yet suitable for a new acquaintance, and the personal reason for joining is convincing. Questions are woven into flowing sentences rather than listed, and phrasing such as "put something back into the place" shows real flexibility.',
      },
    ],
  },
  {
    id: 'w1-letter-b10',
    task: 1,
    category: 'letter',
    prompt: 'You borrowed a camera from a friend and accidentally damaged it. Write a letter to your friend. In your letter: explain how the damage happened, say what you have done about it so far, offer a way to put things right.',
    minWords: 150,
    timeMinutes: 20,
    sampleAnswers: [
      {
        band: 5,
        text: `Dear Tom,

I hope you are fine. I have a bad news for you and I am very sorry. It is about your camera that I borrow for my trip to Ha Giang.

On the second day, I was stand on a mountain to take photo of the rice field. Suddenly, a dog run behind me and I was scare. I fell down and the camera hit on a rock. Now the screen is broken and the lens cannot open.

When I came back to the city, I bring it to a camera shop. The man said he can repair it, but he need to order a new screen from Japan. It will take about three weeks. The photos are still OK in the memory card.

Of course I will pay all the money for repair. If the shop cannot fix it, I will buy you a new same camera. You can also use my camera in this time if you need, but it is not good like yours.

Again, I am really sorry.

Your friend,
[Your name]`,
        explanation: 'About Band 5: the accident, the action taken and the offer are all explained in a clear order. Past forms and verb patterns are unreliable ("that I borrow", "I was stand", "a dog run", "I bring it"), and phrases like "a bad news" and "not good like yours" are inaccurate.',
      },
      {
        band: 6.5,
        text: `Dear Tom,

I hope you are well. I am afraid I have some bad news about the camera you lent me for my trip to Ha Giang, and I am really sorry.

On the second day, I was standing on a hillside taking pictures of the rice fields when a dog suddenly ran up behind me. It gave me such a shock that I lost my balance and fell, and the camera hit a rock. The screen cracked and the lens now gets stuck.

As soon as I got back to the city, I took it to a repair shop near my office. The technician says that it can be fixed, but he has to order a new screen, so it will take about three weeks. Fortunately, the memory card is fine.

I will of course pay the full cost of the repair. If it turns out that the camera cannot be mended properly, I will replace it with the same model. In the meantime, you are welcome to borrow mine, although it is not as good as yours.

Once again, I am very sorry.

Best wishes,
[Your name]`,
        explanation: 'A solid Band 6.5-7 letter: the account is well sequenced, narrative tenses are used correctly and the offer includes a sensible backup plan. The tone is appropriate but a touch formal for a friend in places ("I will of course pay the full cost"), and the vocabulary is competent rather than striking.',
      },
      {
        band: 8,
        text: `Hi Tom,

There's no easy way to say this, so I'll come straight out with it: your camera has had an accident, and it was entirely my fault.

I was perched on a slope above the rice terraces in Ha Giang, trying to get the perfect shot, when a very enthusiastic dog barrelled into the back of my legs. Over I went. I managed to save the dog, my dignity not so much, but the camera came down hard on a rock. The screen has a nasty crack across it and the lens jams halfway.

I didn't want to tell you until I knew where we stood, so I took it to the repair place on Hang Bai as soon as I got back. They reckon it's fixable, though the new screen will take three weeks to arrive. The one piece of good news is that the photos survived.

Naturally, the bill is on me. If it doesn't come back as good as new, I'll buy you a replacement, no arguments. I know you've got your sister's graduation on the 12th, so please take mine for that.

I'm so sorry. Can you bear to speak to me?

Yours sheepishly,
[Your name]`,
        explanation: 'A Band 8 letter: it admits responsibility directly, tells the story with economy and humour, and thinks ahead to what the friend will actually need. Informal expressions ("come straight out with it", "where we stood", "the bill is on me") are accurate and well matched to the relationship.',
      },
    ],
  },
];

export default items;
