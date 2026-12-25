import type { ReadingPassage } from './types';

export const placebo: ReadingPassage = {
  id: 'read-placebo',
  title: 'The Power of Nothing',
  topic: 'Health',
  level: 3,
  paragraphs: [
    'For most of the history of medicine, doctors had little to offer that did any good, and a certain amount that did harm. That patients so often felt better after seeing them requires some explanation. Part of it is that most illnesses pass by themselves. Part of it, however, seems to lie in the treatment itself, or rather in the experience of being treated. A substance with no active ingredient which nevertheless brings relief is called a placebo, from the Latin for "I shall please", and the word has never quite lost a suggestion of trickery.',
    'The modern study of the subject is generally traced to Henry Beecher, an American anaesthetist who served in Italy and North Africa during the Second World War. He had been struck by how little pain relief some badly wounded soldiers asked for, and came to think that the meaning of an injury, which for a soldier might be a ticket home, affected how much it hurt. In a paper of 1955 entitled "The Powerful Placebo" he claimed that about a third of patients responded to dummy treatment. The figure was repeated for decades. It was also inflated, for Beecher had counted everyone who improved, including those who would have done so if left alone.',
    'To separate the two, one must compare patients given a placebo with others given nothing at all. In 2001 two Danish researchers, Asbjørn Hróbjartsson and Peter Gøtzsche, brought together more than a hundred trials that had done this. Their conclusion was sobering. On conditions that can be measured by a laboratory, such as high blood pressure, placebos had no significant effect. Only where patients reported how they felt, and especially in the case of pain, was there a modest benefit. A placebo, in short, may change the experience of a disease, but there is little sign that it changes the disease.',
    'Modest or not, the effect on pain is no mere politeness on the part of patients. In 1978 a group of Californian scientists studied people who had just had teeth removed. Many of them were eased by a placebo, but when they were secretly given a drug that blocks the body\'s own natural painkillers, the relief was reduced. The brain had apparently been producing a chemical response to a treatment that contained none. Since then, scans have shown changes in the regions concerned with pain. The expectation of relief sets off some of the same processes as relief from a bottle.',
    'What creates the expectation is often a matter of theatre. Two dummy pills work better than one, an injection better than a pill, and a tablet described as expensive better than the same tablet at a reduced price. The manner of the doctor matters too. In one trial, patients with a bowel complaint were given pretended acupuncture, some by a practitioner who said almost nothing and others by one who was warm and attentive and asked about their lives. The proportion reporting adequate relief was 44 per cent in the first case and 62 per cent in the second. Among those merely placed on a waiting list it was 28.',
    'All this presents doctors with a dilemma. If they prescribe a placebo and say so, it was long assumed, it will not work; if they do not say so, they are lying. The first assumption has turned out to be doubtful. In a study led by Ted Kaptchuk at Harvard and published in 2010, patients were told plainly that their pills contained nothing but were also told that such pills had been shown to help. They improved more than those who received no treatment. The trial was small, and the volunteers may have been unusually open to the idea, but others have since reported similar results.',
    'The opposite effect deserves to be as well known. Patients warned of side effects are more likely to suffer them, even when they are taking a dummy pill, and this so-called nocebo effect causes some to give up medicines they need. It would be a pity if these discoveries were used to sell sugar pills, or to defend remedies that have failed every other test. Their real lesson is for ordinary medicine. An effective drug given coldly and in haste is less than it might be. The time a doctor spends in listening and explaining is commonly regarded as an agreeable extra. The evidence suggests that it is part of the dose.',
  ],
  groups: [
    {
      kind: 'headings',
      headings: [
        'Evidence of a real response in the body',
        'The limits of what placebos can do',
        'An influential but exaggerated claim',
        'Treatment that worked before science',
        'Honesty may not destroy the effect',
        'Why expensive drugs are worth the price',
        'The importance of how treatment is given',
        'A lesson for everyday care',
        'The case for banning placebos',
      ],
      questions: [
        { text: 'A', answers: ['iv'], proof: 'patients so often felt better after seeing them requires some explanation' },
        { text: 'B', answers: ['iii'], proof: 'It was also inflated' },
        { text: 'C', answers: ['ii'], proof: 'there is little sign that it changes the disease' },
        { text: 'D', answers: ['i'], proof: 'The brain had apparently been producing a chemical response' },
        { text: 'E', answers: ['vii'], proof: 'What creates the expectation is often a matter of theatre.' },
        { text: 'F', answers: ['v'], proof: 'patients were told plainly that their pills contained nothing' },
        { text: 'G', answers: ['viii'], proof: 'Their real lesson is for ordinary medicine.' },
      ],
    },
    {
      kind: 'choice',
      questions: [
        {
          text: 'What was wrong with Beecher\'s figure?',
          options: ['It was based only on soldiers.', 'It included people who would have recovered anyway.', 'It was copied from an earlier paper.', 'It left out patients who felt pain.'],
          answers: ['B'], proof: 'including those who would have done so if left alone',
        },
        {
          text: 'What did the study of people who had had teeth removed suggest?',
          options: ['Patients pretend to feel better in order to be polite.', 'Placebos work only for pain in the mouth.', 'Some drugs make placebos stronger.', 'Placebos can make the body release its own painkillers.'],
          answers: ['D'], proof: 'when they were secretly given a drug that blocks the body\'s own natural painkillers, the relief was reduced',
        },
        {
          text: 'What does the writer mean by "part of the dose"?',
          options: ['A doctor\'s attention helps a treatment to work.', 'Doctors should prescribe smaller amounts.', 'Patients should be told about side effects.', 'Listening can take the place of drugs.'],
          answers: ['A'], proof: 'An effective drug given coldly and in haste is less than it might be.',
        },
      ],
    },
    {
      kind: 'truth',
      questions: [
        { text: 'Placebos were found to lower high blood pressure.', answers: ['FALSE'], proof: 'such as high blood pressure, placebos had no significant effect' },
        { text: 'A pill that is said to be expensive works better than the same pill at a lower price.', answers: ['TRUE'], proof: 'a tablet described as expensive better than the same tablet at a reduced price' },
        { text: 'Kaptchuk\'s study was paid for by a drug company.', answers: ['NOT GIVEN'] },
        { text: 'Being warned about side effects can make them more likely.', answers: ['TRUE'], proof: 'Patients warned of side effects are more likely to suffer them' },
      ],
    },
  ],
};
