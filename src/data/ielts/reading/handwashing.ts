import type { ReadingPassage } from './types';

export const handwashing: ReadingPassage = {
  id: 'read-handwashing',
  title: 'The Doctor Who Asked His Colleagues to Wash',
  topic: 'Health',
  level: 2,
  paragraphs: [
    'In the 1840s the General Hospital in Vienna had two departments where poor women could give birth without charge. They were alike in almost everything except the number who died. In the First Clinic about one mother in ten was killed by childbed fever, a painful infection that followed the birth; in the Second the figure was usually less than half that. The women of the city knew this very well. Some begged on their knees not to be sent to the First Clinic, and others chose to give birth in the street.',
    'The difference tormented a young Hungarian doctor, Ignaz Semmelweis, who began work in the First Clinic in 1846. He made a list of everything that might explain it and crossed off one item after another. It was not overcrowding, for the Second Clinic was the fuller of the two. It was not the climate, which was the same for both. He even asked the priest, who walked through the ward ringing a bell when someone was dying, to come by another way, in case the sound was frightening the women to death. Nothing changed.',
    'One distinction remained. The Second Clinic was used to train midwives, while the First was used to train medical students, who spent their mornings cutting open the bodies of the dead. In March 1847 a colleague, Jakob Kolletschka, was cut by a student\'s knife during such an examination and died a few days later. Reading the report, Semmelweis saw that the signs of his friend\'s illness were the same as those of childbed fever. He concluded that students and doctors were carrying invisible "particles" from the dead bodies to the mothers on their hands.',
    'In May he ordered everyone to wash in a solution of chlorine before touching a patient. He chose it not because he knew that it killed germs, which nobody then understood, but because it was the best thing for removing the smell. The effect was dramatic. In April more than 18 per cent of the mothers in the First Clinic had died. By June the figure was just over 2 per cent, and in the following year there were two months in which nobody died at all.',
    'It might be expected that doctors everywhere would rush to copy him. Most did not. To accept his findings was to accept that they had killed their own patients, and many considered it insulting to suggest that a gentleman\'s hands could be dirty. There were also more respectable objections. The leading theories held that disease was caused by bad air or by an imbalance in the individual body, and Semmelweis could not explain how a single cause, too small to be seen, could produce such an illness.',
    'He did not help himself. Although friends urged him to publish, he put it off for years, and it was left to others to report his results, sometimes incorrectly. His post in Vienna was not renewed and in 1850 he left for Budapest without saying goodbye to his supporters. When his book at last appeared in 1861, it was long, repetitive and full of attacks on his critics. He followed it with public letters in which he called well-known professors murderers. In 1865, his behaviour having become increasingly strange, he was tricked into entering an asylum. He was beaten by the guards and died two weeks later of an infected wound, at the age of forty-seven.',
    'Within twenty years the work of Louis Pasteur, Joseph Lister and Robert Koch had shown that germs were real, and Semmelweis was declared a hero. His name is now given to the habit of rejecting new evidence because it contradicts what we already believe. But the story has a second lesson, which is less often told. Being right was not enough; he also needed to persuade. Even today, when no one doubts the facts, studies in hospitals regularly find that staff clean their hands on fewer than half of the occasions when they should. Knowing what to do, it seems, is the easier part.',
  ],
  groups: [
    {
      kind: 'paragraph',
      questions: [
        { text: 'a death that provided an important clue', answers: ['C'], proof: 'the signs of his friend\'s illness were the same as those of childbed fever' },
        { text: 'possible causes that were tested and rejected', answers: ['B'], proof: 'crossed off one item after another' },
        { text: 'figures showing that a new practice worked', answers: ['D'], proof: 'By June the figure was just over 2 per cent' },
        { text: 'evidence that the problem has not been completely solved', answers: ['G'], proof: 'staff clean their hands on fewer than half of the occasions when they should' },
        { text: 'mistakes that Semmelweis made in presenting his ideas', answers: ['F'], proof: 'Although friends urged him to publish, he put it off for years' },
      ],
    },
    {
      kind: 'choice',
      questions: [
        {
          text: 'What was the main difference between the two clinics?',
          options: ['The First was more crowded.', 'The First was for richer women.', 'Different people were trained in them.', 'Only the Second was visited by a priest.'],
          answers: ['C'], proof: 'The Second Clinic was used to train midwives, while the First was used to train medical students',
        },
        {
          text: 'Why did Semmelweis choose chlorine?',
          options: ['It took away the smell.', 'He knew that it killed germs.', 'It was cheap.', 'A colleague recommended it.'],
          answers: ['A'], proof: 'it was the best thing for removing the smell',
        },
        {
          text: 'What does the writer say about the doctors who disagreed with Semmelweis?',
          options: ['They had not read his work.', 'All their reasons were selfish.', 'They had tried washing without success.', 'Some of their objections were reasonable.'],
          answers: ['D'], proof: 'There were also more respectable objections.',
        },
      ],
    },
    {
      kind: 'truth',
      questions: [
        { text: 'Women in Vienna did not know which clinic was more dangerous.', answers: ['FALSE'], proof: 'The women of the city knew this very well.' },
        { text: 'Moving the priest reduced the number of deaths.', answers: ['FALSE'], proof: 'Nothing changed.' },
        { text: 'There were months when no mothers died in the First Clinic.', answers: ['TRUE'], proof: 'there were two months in which nobody died at all' },
        { text: 'Pasteur had read Semmelweis\'s book.', answers: ['NOT GIVEN'] },
        { text: 'Semmelweis died of an infection.', answers: ['TRUE'], proof: 'died two weeks later of an infected wound' },
      ],
    },
  ],
};
