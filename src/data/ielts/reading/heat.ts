import type { ReadingPassage } from './types';

export const heat: ReadingPassage = {
  id: 'read-heat',
  title: 'Why Cities Stay Hot at Night',
  topic: 'Environment',
  level: 2,
  paragraphs: [
    'In the early nineteenth century Luke Howard, an amateur weather scientist better known for naming the clouds, compared temperatures recorded in London with those from the countryside nearby. He found that the city was warmer, and that the difference was greater at night than by day. Howard had described what is now called the urban heat island: the tendency of built-up areas to be warmer than the land around them. In a large city on a calm, clear night the gap can be several degrees.',
    'The main cause is what cities are made of. Asphalt, brick and concrete absorb the sun\'s energy through the day and store it. After sunset they give it out again slowly, so that the air near the ground goes on being warmed long after fields outside the city have cooled. Dark surfaces are the worst: a black roof in full sun can be tens of degrees hotter than the air above it, while a white one beside it stays much closer to air temperature.',
    'What cities lack matters just as much. In the countryside a good part of the sun\'s energy is spent on evaporating water from soil and leaves, not on raising the temperature. A city sends its rain down the drain within minutes, and has few plants to draw up what is left. The shape of the streets plays a part too. Tall buildings on either side of a narrow road trap heat that would otherwise escape to the sky, and they block the wind that might carry it away.',
    'People add heat of their own. Vehicles, factories and heating systems all release it, and in the summer so does the very equipment used to escape it. An air conditioner does not destroy heat; it moves it from inside a building to the street, along with the heat produced by its own motor. One study of Phoenix, in the United States, calculated that air conditioning could raise the night-time temperature outdoors by more than one degree in some parts of the city, which in turn makes people use it more.',
    'The effect is not merely uncomfortable. During the heatwave of August 2003, which caused tens of thousands of deaths across Europe, hot nights were especially dangerous because the body had no chance to recover from the day. Nor is the burden shared equally. Within a single city some districts may be much hotter than others, and studies in many American cities have found that poorer neighbourhoods, with fewer trees and more paved ground, tend to be the hottest.',
    'Many remedies are well understood. Painting roofs white or covering them with a pale material reflects sunlight, and New York has coated a large area of roof in this way since 2009, partly through volunteers. Planting trees along streets cools in two ways, by shade and by evaporation. Yet neither is a perfect answer. A white roof that saves energy in summer may slightly increase the need for heating in winter, and young trees need years of watering before they give much shade, a serious matter in cities that are short of water.',
    'Some places have gone further and changed the plan of the city itself. Stuttgart lies in a valley in Germany where the wind is weak and the air easily becomes trapped. Since the 1970s its planners have used detailed climate maps to keep certain hillsides and strips of land free from building, so that cool air can flow down into the centre at night. Such schemes cannot easily be copied by cities that are already built up. But they show that a city\'s climate is not simply something that happens to it. To a surprising extent, it is designed.',
  ],
  groups: [
    {
      kind: 'headings',
      headings: [
        'The unequal danger of hot nights',
        'Materials that store the sun\'s energy',
        'A city planned around its air',
        'How cooling one place warms another',
        'An early discovery',
        'The rising cost of building in cities',
        'Solutions and their drawbacks',
        'Missing water and trapped heat',
        'Why country people move to cities',
      ],
      questions: [
        { text: 'A', answers: ['v'], proof: 'Howard had described what is now called the urban heat island' },
        { text: 'B', answers: ['ii'], proof: 'absorb the sun\'s energy through the day and store it' },
        { text: 'C', answers: ['viii'], proof: 'Tall buildings on either side of a narrow road trap heat' },
        { text: 'D', answers: ['iv'], proof: 'it moves it from inside a building to the street' },
        { text: 'E', answers: ['i'], proof: 'Nor is the burden shared equally.' },
        { text: 'F', answers: ['vii'], proof: 'Yet neither is a perfect answer.' },
        { text: 'G', answers: ['iii'], proof: 'changed the plan of the city itself' },
      ],
    },
    {
      kind: 'choice',
      questions: [
        {
          text: 'What did Luke Howard notice about London?',
          options: ['It was cloudier than the country nearby.', 'It cooled down faster than the country nearby.', 'It was warmer than the country nearby, most of all at night.', 'It was becoming warmer every year.'],
          answers: ['C'], proof: 'the city was warmer, and that the difference was greater at night than by day',
        },
        {
          text: 'What does the writer say about air conditioners in Phoenix?',
          options: ['They can lead people to use even more air conditioning.', 'They use less energy at night.', 'They are being replaced by white roofs.', 'They are mostly found in richer districts.'],
          answers: ['A'], proof: 'which in turn makes people use it more',
        },
        {
          text: 'Why does the writer describe Stuttgart?',
          options: ['To show that every city can follow its plan.', 'To show that a city can influence its own climate.', 'To show that valleys are bad places for cities.', 'To show that climate maps are often wrong.'],
          answers: ['B'], proof: 'a city\'s climate is not simply something that happens to it',
        },
      ],
    },
    {
      kind: 'gaps',
      maxWords: 1,
      questions: [
        { text: 'In the country, much of the sun\'s energy goes into evaporating water from leaves and ___.', answers: ['soil'], proof: 'evaporating water from soil and leaves' },
        { text: 'Roofs in New York were painted partly by ___.', answers: ['volunteers'], proof: 'partly through volunteers' },
        { text: 'Trees cool a street by evaporation and by giving ___.', answers: ['shade'], proof: 'cools in two ways, by shade and by evaporation' },
      ],
    },
  ],
};
