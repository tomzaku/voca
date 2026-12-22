import type { IeltsWritingQuestion } from '../../ieltsWriting';

const items: IeltsWritingQuestion[] = [
  {
    id: 'w1-letter-b01',
    task: 1,
    category: 'letter',
    prompt: 'You are going to be away from home for two weeks and you have some plants and a pet that need looking after. Write a letter to your neighbour. In your letter: explain why you will be away, describe what needs to be done, say how you will return the favour.',
    minWords: 150,
    timeMinutes: 20,
    sampleAnswers: [
      {
        band: 5,
        text: `Dear Mrs. Lan,

I am your neighbour in house number 12. I write to you because I need your help. I will go to Da Nang for two weeks from 3 March, because my sister have a baby and she need me to help her in the house.

Can you take care my cat and my plants? The cat name is Miu. You must give her food two times in one day, morning and evening, and change the water. The food is in the kitchen, under the table. For the plants, please give water every two day. Do not give too much water for the small tree, it will die.

I will give you the key on Sunday. When I come back, I will buy for you some special food from Da Nang. Also if you go somewhere, I can look after your house too.

Thank you very much for your help. I hope you say yes.

Your neighbour,
[Your name]`,
        explanation: 'Around Band 5: all three bullet points are covered and the message is easy to follow, with useful detail about feeding times and watering. Errors are frequent, though ("my sister have a baby", "take care my cat", "every two day", "buy for you"), and "You must give her food" sounds like an order, which does not suit a request for a favour.',
      },
      {
        band: 6.5,
        text: `Dear Mrs. Lan,

I hope you and your family are well. I am writing to ask whether you could help me while I am away. My sister has just had a baby, so I am going to stay with her in Da Nang for two weeks, from 3 to 17 March, to help around the house.

I would be very grateful if you could look after my cat, Miu, and water my plants. Miu needs to be fed twice a day, in the morning and in the evening, and her water should be changed every day. You will find her food in the cupboard under the sink. The plants on the balcony only need water every two or three days, but please be careful not to give the small lemon tree too much.

To thank you for your help, I would like to bring you some local specialities from Da Nang. I would also be happy to look after your house the next time you go away.

Please let me know if this is all right with you, and I will bring the spare key round on Sunday.

Kind regards,
[Your name]`,
        explanation: 'A solid Band 6.5 letter: the purpose is clear, each bullet point has its own paragraph and the polite, neighbourly tone is well judged. The language is accurate but mostly safe and predictable ("I would be very grateful if you could", "please be careful"), with a limited range of vocabulary and little personal warmth.',
      },
      {
        band: 8,
        text: `Dear Mrs. Lan,

I hope you're keeping well and that your knee is giving you less trouble these days. I'm writing because I have a rather big favour to ask.

My sister gave birth last week, and as her husband is working night shifts at the moment, I've offered to go to Da Nang and lend a hand from 3 to 17 March. That leaves me with the question of who will keep an eye on Miu and my plants, and you were the first person I thought of.

Miu is very easy to please: half a cup of dry food morning and evening, plus fresh water. Everything is in the cupboard under the sink. As for the balcony, a good watering every couple of days should be plenty, although the little lemon tree sulks if its soil gets soggy, so once a week is enough for that one.

In return, I'd love to bring you back a jar of that fish sauce you once told me you missed. And whenever you next visit your son, I'd be more than happy to collect your post and look after your garden.

Do let me know if it's too much to ask. I really won't mind.

With warm wishes,
[Your name]`,
        explanation: 'A strong Band 8 letter: it opens with a natural personal touch, explains the absence convincingly and gives precise instructions without sounding bossy. Idiomatic phrasing ("lend a hand", "keep an eye on", "sulks if its soil gets soggy") is used comfortably, and the closing line gives the neighbour a graceful way to refuse, which suits the semi-formal relationship well.',
      },
    ],
  },
  {
    id: 'w1-letter-b02',
    task: 1,
    category: 'letter',
    prompt: 'A friend of yours is going to move to your town to start a job and has asked you for advice. Write a letter to your friend. In your letter: recommend an area to live in, explain how best to travel around the town, suggest a way of meeting new people.',
    minWords: 150,
    timeMinutes: 20,
    sampleAnswers: [
      {
        band: 4.5,
        text: `Dear Minh,

I am very happy because you will move to my town. You ask me about advice, so I tell you.

First, I think you should live in the area near the river. It is very quiet and the house is not expensive. Also there have many shop and one big market, so you can buy everything. Don't live in the centre, it is very noisy and cost much money.

About travel, the best way is motorbike. Bus in my town is slow and always late. If you don't have motorbike, you can rent one, it is cheap.

For meet new people, you can join a sport club. I go to badminton every Saturday, you can go with me. The people there is friendly and after play we usually eat together.

See you soon.

Your friend,
[Your name]`,
        explanation: 'About Band 4.5-5: the three points are all addressed in a simple, logical order and the tone is suitably friendly. The response is a little short of 150 words, ideas are barely developed and basic errors recur ("there have many shop", "cost much money", "For meet new people", "The people there is").',
      },
      {
        band: 6,
        text: `Dear Minh,

It was great to hear from you, and congratulations on your new job! I am so happy that you are moving here.

In my opinion, the best area for you is the neighbourhood next to the river. It is quite peaceful, the rent is reasonable and there is a big market and a lot of cafés nearby. The city centre is also nice, but it is noisy and much more expensive, so I don't recommend it.

For getting around, I think a motorbike is the most convenient choice. We have buses, but they are slow and they do not come very often. If you don't want to bring your own motorbike, you can easily rent one for a low price.

If you want to make new friends, you should join a sports club. I play badminton every Saturday evening and you are welcome to come with me. The members are very friendly and we often have dinner together after playing.

Let me know when you arrive. I can't wait to see you.

Best wishes,
[Your name]`,
        explanation: 'A clear Band 6 letter: the bullet points are fully covered in separate paragraphs, with a reason given for each recommendation and a consistent friendly register. The vocabulary is adequate but ordinary ("very friendly", "nice", "a lot of"), and the sentences mostly follow the same simple or compound pattern.',
      },
      {
        band: 7.5,
        text: `Hi Minh,

Congratulations on landing the job! I'm thrilled we'll finally be living in the same town again.

As for where to live, I'd go for the streets along the river if I were you. They're leafy and calm, rents haven't gone through the roof yet, and you've got a morning market right on your doorstep. The centre is tempting, but you'd be paying a lot for a tiny room above a karaoke bar.

To get around, you really can't beat a motorbike. There are buses, but they turn up whenever they feel like it, and most places are no more than fifteen minutes away on two wheels. If shipping yours is too much hassle, there's a rental shop near the station that does monthly deals.

Finally, don't just sit at home in the evenings! Come along to my badminton group on Saturdays. Nobody is particularly good, so there's no pressure, and we always end up at a noodle stall afterwards. It's how I met half the people I know here.

Tell me your arrival date and I'll meet you off the train.

Cheers,
[Your name]`,
        explanation: 'A lively Band 7.5-8 letter: every suggestion is supported with concrete, local detail and the informal voice is sustained from greeting to sign-off. Natural expressions ("gone through the roof", "right on your doorstep", "you really can\'t beat") show good range; a slightly fuller treatment of meeting people beyond the one club would push it higher.',
      },
    ],
  },
  {
    id: 'w1-letter-b03',
    task: 1,
    category: 'letter',
    prompt: 'A teacher who helped you a lot at school is about to retire. Write a letter to the teacher. In your letter: say how you heard the news, describe how the teacher helped you, tell the teacher what you are doing now.',
    minWords: 150,
    timeMinutes: 20,
    sampleAnswers: [
      {
        band: 5,
        text: `Dear Teacher Hoa,

How are you? I hope you are fine. Yesterday I meet my old classmate Nam and he told me that you will retire in this June. I feel very surprise and a little sad for the students.

I still remember you very much. When I was in grade 11, I was very bad at English and I was afraid to speak in class. You did not angry with me. You stayed after the lesson to help me, and you gave me some books to read at home. Because of you, my mark is better and I like English.

Now I am working in a hotel in Nha Trang as receptionist. Everyday I speak English with many foreigner guests. I think if I did not study with you, I cannot do this job.

I wish you have a good health and happy time with your family. I hope I can visit you one day.

Your student,
[Your name]`,
        explanation: 'Around Band 5: the letter covers all three points and the respectful, affectionate intention comes across clearly. Frequent errors in tense and word form ("I meet", "very surprise", "You did not angry", "I cannot do") hold it down, and the ideas are linked only in a very basic way.',
      },
      {
        band: 6.5,
        text: `Dear Mrs. Hoa,

I hope you are well. I recently met my old classmate Nam, who told me that you are going to retire this June. I could not let this moment pass without writing to thank you.

When I joined your class in grade 11, I was very weak at English and too shy to say anything. You never made me feel stupid. Instead, you often stayed after school to practise speaking with me, and you lent me simple storybooks to read at home. Little by little, I became more confident, and by the end of the year I was even able to give a presentation.

You may be pleased to know that I now work as a receptionist at a hotel in Nha Trang. I use English every day with guests from many countries, and I enjoy it very much. I really do not think I would have this job without your patience.

I wish you a happy and healthy retirement. If it is convenient, I would love to visit you the next time I return to our town.

With best wishes,
[Your name]`,
        explanation: 'A good Band 6.5-7 letter: it moves naturally from the news to the memory and then to the present, with an appropriately respectful tone and specific examples of help. Grammar is largely accurate, including a conditional, but the vocabulary stays fairly general ("very weak", "enjoy it very much", "happy and healthy").',
      },
      {
        band: 8,
        text: `Dear Mrs. Hoa,

I bumped into Nam at a friend's wedding last weekend, and somewhere between the speeches and the dessert he mentioned that you'll be retiring in June. I've been thinking about your classroom ever since.

I doubt you realise how much you did for me. I arrived in grade 11 convinced that I was hopeless at English, and I used to hide behind the tall boy in front so that you wouldn't call on me. Rather than forcing me to perform, you invited me to stay on for ten minutes on Fridays, just to chat. You also lent me a battered copy of "The Secret Garden", which I'm ashamed to say I still have.

Those Friday conversations have taken me further than either of us expected. I'm now the front office supervisor at a seaside hotel in Nha Trang, where part of my job is training new receptionists. Whenever one of them freezes in front of a guest, I try to be as patient with them as you were with me.

I hope retirement gives you all the time you deserve. May I call on you at Tet and finally return that book?

With gratitude and affection,
[Your name]`,
        explanation: 'A strong Band 8 letter: the memories are vivid and specific (the Friday chats, the borrowed book), and they connect neatly to what the writer does now. The register is warm but still respectful, as a former pupil\'s should be, and a wide range of structures is handled accurately.',
      },
    ],
  },
  {
    id: 'w1-letter-b04',
    task: 1,
    category: 'letter',
    prompt: 'You are getting married soon and would like your cousin, who lives in another city, to come to the wedding. Write a letter to your cousin. In your letter: give the details of the wedding, ask your cousin to help with something, explain where your cousin can stay.',
    minWords: 150,
    timeMinutes: 20,
    sampleAnswers: [
      {
        band: 5,
        text: `Dear Linh,

How are you and your job? I have a very big news. I will get married! My husband's name is Tuan, I meet him in my company two years ago. He is very kind and funny.

The wedding will be on Saturday 20 October, in the Lotus restaurant near my parent's house. It start at 6 o'clock in evening. I really want you come, because you are like my sister.

Also I want to ask you one thing. You are very good in taking photo, so can you take some photos for us in the wedding? We have photographer but I like your photos more.

You don't need to worry about where to sleep. You can stay in my parents house, they have one room free. My mother is very excited to see you and she will cook many food.

Please tell me if you can come.

Love,
[Your name]`,
        explanation: 'About Band 5: the wedding details, the request and the accommodation are all there, and the informal tone is appropriate. Errors such as "a very big news", "I meet him", "want you come" and "many food" are noticeable, and most sentences are short and simple.',
      },
      {
        band: 6.5,
        text: `Dear Linh,

I hope you are doing well and that your new job is going smoothly. I have some exciting news: Tuan and I are getting married!

The wedding will take place on Saturday 20 October at the Lotus Restaurant, which is just five minutes from my parents' house. The ceremony starts at six in the evening, and there will be dinner and music afterwards. It would mean a lot to me if you could be there.

I also have a favour to ask. You have always been great at taking photos, so would you mind taking some informal pictures during the party? We have hired a photographer, but I would love to have some more natural shots of our family and friends.

As for accommodation, you are very welcome to stay at my parents' house. They have a spare room, and my mum is already planning what to cook for you. You could arrive on Friday and stay for the whole weekend.

Please let me know soon whether you can make it.

Lots of love,
[Your name]`,
        explanation: 'A well-organised Band 6.5 letter: all three points are developed with clear detail and the register is friendly throughout. It is accurate, with some good phrases ("It would mean a lot to me", "can make it"), but the style is a little tidy and could sound more spontaneous between close cousins.',
      },
      {
        band: 8,
        text: `Dear Linh,

Are you sitting down? Tuan finally proposed, and we're getting married! You're the first person outside the house to hear it from me, so act surprised when your mum rings.

We've booked the Lotus Restaurant, round the corner from my parents', for Saturday 20 October. Things kick off at six, there'll be far too much food, and Grandpa has already threatened to sing. Please say you'll be there, because I can't imagine doing it without you.

Now, the favour. Would you be in charge of the candid photos? We've got a professional for the posed ones, but you have a knack for catching people when they aren't looking, and those are the pictures I'll actually want to keep.

Don't even think about paying for a hotel. Mum has cleared out the little room upstairs for you, the one we used to share every summer (yes, the fan still rattles). Come on the Thursday if you can get the time off, and we'll have a whole day to ourselves before the chaos begins.

Write back soon!

Lots of love,
[Your name]`,
        explanation: 'A Band 8 letter with a convincing, affectionate voice: shared history and family jokes make it clear who the reader is, while every bullet point is still fully answered. Informal features ("Are you sitting down?", "kick off", "have a knack for") are used precisely and without overdoing it.',
      },
    ],
  },
  {
    id: 'w1-letter-b05',
    task: 1,
    category: 'letter',
    prompt: 'A colleague at work has been away for a few months and will be coming back soon. Write a letter to your colleague. In your letter: ask how your colleague has been, describe some changes that have taken place at work, suggest something you could do together when your colleague returns.',
    minWords: 150,
    timeMinutes: 20,
    sampleAnswers: [
      {
        band: 4.5,
        text: `Dear David,

Hello! How are you? I hear that you will come back to company next month. Everybody is miss you. How is your health now and how is your baby?

In the office have many changes. First, we move to the third floor. The new office is more big and have many windows, but the air conditioner is not good. Second, Ms. Thu is our new manager. She is strict about time, so you must not come late. Third, we use new software for the orders. It is difficult in the beginning but now I can use it. I will teach you.

When you come back, I want to invite you to have lunch. There is a new restaurant near the company, the food is delicious and cheap. We can eat there and talk many things.

See you soon.

Your colleague,
[Your name]`,
        explanation: 'About Band 4.5-5: the three bullet points are attempted and the changes are listed with some detail, using "First, Second, Third". Errors are frequent and sometimes basic ("Everybody is miss you", "In the office have", "more big", "talk many things"), and the letter reads more like a list than a connected message.',
      },
      {
        band: 6,
        text: `Dear David,

I hope you are well. I heard that you are coming back next month, and everyone in the team is very happy about it. How have you been? I hope that you have been enjoying your time with your new baby, although I guess you have not slept very much.

There have been quite a few changes since you left. The biggest one is that we have moved to the third floor. The new office is larger and brighter, but the air conditioning does not work very well. We also have a new manager, Ms. Thu. She is friendly, but she is strict about starting on time. In addition, we are now using a new system for customer orders. It was confusing at first, but I can show you how it works.

When you return, why don't we have lunch together? A new restaurant has opened across the street, and the food there is excellent. We could catch up properly and I can tell you all the office news.

Best wishes,
[Your name]`,
        explanation: 'A competent Band 6-6.5 letter: information is logically grouped, linking words guide the reader and the tone suits a colleague. Grammar is mostly correct, but vocabulary is limited ("very happy", "quite a few changes", "excellent") and the descriptions of the changes stay fairly general.',
      },
      {
        band: 7.5,
        text: `Dear David,

I was delighted to hear that you'll be back with us on the first of next month. How have you been? I hope little Sophie is letting you get at least a few hours' sleep, and that you've managed to enjoy your leave in between the nappies.

You may barely recognise the place. In April we moved up to the third floor, which gets far more natural light, although we're still arguing with the building manager about the air conditioning. Ms. Thu has taken over from Mr. Peters. She's approachable and genuinely listens, but she does expect meetings to start on the dot. We've also switched to a new ordering system. I cursed it for a fortnight, yet I now have to admit that it saves us hours, and I've put together a short guide to spare you the worst of it.

On your first day, how about lunch at the Vietnamese place that has just opened across the road? My treat. It'll give me a chance to fill you in on everything that isn't suitable for a letter, and you can show me photos.

All the best,
[Your name]`,
        explanation: 'A Band 7.5-8 letter: it balances friendliness with a workplace register, and each change is followed by a brief, useful comment. Flexible language ("take over from", "on the dot", "fill you in") and varied sentence structures are used accurately, with only modest scope for greater subtlety.',
      },
    ],
  },
];

export default items;
