import type { IeltsWritingQuestion } from '../../ieltsWriting';

const items: IeltsWritingQuestion[] = [
  {
    id: 'w1-process-b06',
    task: 1,
    category: 'process',
    prompt: 'The diagram below shows how waste paper is recycled to make new paper. Summarise the information by selecting and reporting the main features.',
    dataDescription: 'The diagram shows eight stages. (1) Waste paper is collected from paper banks and businesses. (2) It is sorted by hand according to its grade, and paper unsuitable for recycling is removed. (3) The sorted paper is taken by truck to a paper mill. (4) It is cut into small pieces and mixed with water and chemicals in a large tank to form pulp. (5) The pulp is cleaned: it passes through screens that remove staples, glue and plastic. (6) In a de-inking tank, air bubbles and soap-like chemicals lift the ink to the surface, where it is skimmed off. (7) The clean pulp is sprayed onto a moving wire mesh in a paper machine, water drains away, and heated rollers press and dry the sheet. (8) The dry paper is wound onto large rolls, ready to be made into new products such as newspapers and cardboard boxes.',
    minWords: 150,
    timeMinutes: 20,
    sampleAnswers: [
      {
        band: 5,
        text: `The diagram show how to recycle waste paper for make new paper.

At first, waste paper is collect from paper bank and company. Then workers sort it by hand and remove the bad paper. After that, a truck bring it to paper mill.

In the mill, paper is cut to small pieces and mix with water and chemical, it become pulp. The pulp is clean by screen to remove staple, glue and plastic. Then the ink is removed by air bubble and soap.

Next, the pulp go to paper machine. The water is drain and hot rollers make it dry. Finally, we have big rolls of paper which can make newspaper and box. People use these new product and after that they can put in paper bank again for recycle one more time.`,
        explanation: 'Around Band 5: the sequence is complete and easy to follow, but there is no overview at all. Passive forms are repeatedly broken ("is collect", "is clean", "is drain") and plural endings are often missing ("air bubble", "newspaper and box").',
      },
      {
        band: 6,
        text: `The diagram illustrates the process of recycling waste paper to produce new paper.

Overall, the process has eight stages, which begin with collecting used paper and end with large rolls of new paper.

First, waste paper is collected from paper banks and businesses. It is then sorted by hand according to grade, and any paper which cannot be recycled is taken out. The sorted paper is transported to a paper mill by truck.

At the mill, the paper is cut into small pieces and mixed with water and chemicals in a tank in order to make pulp. After that, the pulp is cleaned through screens, which remove things like staples, glue and plastic. The next step is de-inking, where air bubbles and chemicals bring the ink to the top and it is removed.

Finally, the clean pulp is sprayed onto a wire mesh, the water drains away and heated rollers dry it. The paper is wound onto rolls and can be used for newspapers or cardboard boxes.`,
        explanation: 'Band 6: the content is accurate and well ordered, with mostly correct passives. The overview only gives the start and end points, and everyday wording such as "things like" and "bring the ink to the top" limits the lexical score.',
      },
      {
        band: 8,
        text: `The diagram illustrates how used paper is transformed into fresh rolls ready for manufacturing.

Overall, the eight-stage process falls into three parts: gathering and sorting the waste, purifying it in pulp form, and reconstituting it as paper. Much of the effort at the mill is devoted to eliminating contaminants.

To begin with, discarded paper is collected from paper banks and businesses and graded by hand, with any unsuitable items being rejected. What remains is trucked to a paper mill, where it is chopped up and blended with water and chemicals to create a pulp.

This pulp then undergoes two forms of cleaning. Screens first trap solid debris such as staples, glue and plastic, after which it enters a de-inking tank. Here, air bubbles and soap-like substances carry the ink to the surface so that it can be skimmed off.

In the final phase, the purified pulp is sprayed onto a moving wire mesh, allowing water to drain through. Heated rollers then press and dry the sheet, which is wound into large rolls destined for products such as newspapers and cardboard packaging.`,
        explanation: 'A Band 8 response: the three-part overview and the observation about contaminants give the report a clear shape. It uses accurate, economical structures ("with any unsuitable items being rejected", "after which it enters") and well-chosen verbs such as "trap" and "skimmed off".',
      },
    ],
  },
  {
    id: 'w1-process-b07',
    task: 1,
    category: 'process',
    prompt: 'The diagram below shows how geothermal energy is used to produce electricity. Summarise the information by selecting and reporting the main features.',
    dataDescription: 'A geothermal power station is built above a layer of hot rock 4.5 km underground. (1) Cold water is pumped down an injection well to the geothermal zone. (2) The water passes through cracks in the hot rocks and is heated. (3) Hot water rises up a second pipe, the production well, to the surface. (4) At the surface it enters a flash tank, where the drop in pressure turns it into steam. (5) The steam drives a turbine. (6) The turbine powers a generator, and the electricity is carried away by power lines. (7) The used steam goes to a cooling tower, where it condenses back into water. (8) This water is returned to the injection well and pumped underground again.',
    minWords: 150,
    timeMinutes: 20,
    sampleAnswers: [
      {
        band: 5,
        text: `The diagram is show the producing of electricity from the heat under the ground.

Firstly, cold water is pumped down to the ground through injection well. It go to the hot rocks which is 4.5 km deep. The water become hot when it pass the rocks. Then hot water go up by production well.

On the ground, the water go to flash tank and it change to steam. The steam make turbine run and the generator make electricity. The electricity is send by power lines.

After that, the steam go to cooling tower and become water again. This water is pump down to the ground again. So it is a circle and do not waste water. The station use the heat from nature, it do not need coal or oil for make the steam.`,
        explanation: 'Around Band 5: the full cycle is covered and the last sentence attempts a general point, although it sits at the end rather than forming a clear overview. Errors are systematic ("is show", "is send", "is pump") and "circle" is used where "cycle" is meant.',
      },
      {
        band: 6.5,
        text: `The diagram shows how electricity is generated using geothermal energy.

Overall, the process is a cycle in which water is heated by hot rocks deep underground, turned into steam to produce power, and then cooled and used again.

First, cold water is pumped down an injection well to a geothermal zone 4.5 kilometres below the surface. As the water moves through cracks in the hot rocks, its temperature rises. The heated water then travels up to the surface through a second pipe called the production well.

Next, the hot water enters a flash tank, where the lower pressure changes it into steam. This steam is used to drive a turbine, which is connected to a generator. The electricity that is produced is carried away by power lines.

Finally, the used steam is sent to a cooling tower, where it condenses into water. The water is then returned to the injection well, and the process begins again.`,
        explanation: 'A competent Band 6.5: the overview summarises the whole cycle well and the stages are clearly connected. The language is correct but conventional, with "First", "Next" and "Finally" structuring the paragraphs and limited variety in verbs.',
      },
      {
        band: 7.5,
        text: `The diagram illustrates the way in which a geothermal power station exploits underground heat to generate electricity.

Overall, water is used as a carrier of heat in a continuous loop: it is sent deep below ground, returns to the surface hot, drives the generating equipment as steam and is then recycled. No fuel appears to be burned at any point.

The process starts with cold water being forced down an injection well to a layer of hot rock at a depth of 4.5 km. Filtering through fissures in the rock, the water absorbs heat before rising up a separate production well.

On reaching the surface, it flows into a flash tank, where a sudden fall in pressure causes it to vaporise. The steam is directed onto a turbine, setting a generator in motion, and the current produced is transmitted along power lines.

Having done its work, the steam passes into a cooling tower and condenses. The resulting water is fed back into the injection well, ready to repeat the journey.`,
        explanation: 'A strong Band 7.5: the overview is insightful, identifying water as a "carrier of heat", and participle structures ("Filtering through fissures", "Having done its work") are used accurately. The closing stages are handled very briefly, and there is slightly less development than in a Band 8 report.',
      },
    ],
  },
  {
    id: 'w1-process-b08',
    task: 1,
    category: 'process',
    prompt: 'The diagram below shows how a four-stroke petrol engine works. Summarise the information by selecting and reporting the main features.',
    dataDescription: 'Four pictures show one cylinder containing a piston connected to a crankshaft, with an inlet valve, an exhaust valve and a spark plug at the top. Stroke 1, intake: the inlet valve is open, the exhaust valve is closed, the piston moves down and a mixture of air and petrol is drawn into the cylinder. Stroke 2, compression: both valves are closed and the piston moves up, squeezing the mixture. Stroke 3, power: both valves are closed, the spark plug produces a spark that ignites the mixture, and the expanding gases push the piston down, turning the crankshaft. Stroke 4, exhaust: the exhaust valve is open, the inlet valve is closed, and the piston moves up, pushing the burnt gases out. The cycle then starts again. The crankshaft completes two full turns in each cycle.',
    minWords: 150,
    timeMinutes: 20,
    sampleAnswers: [
      {
        band: 5,
        text: `The diagram show the working of petrol engine with four stroke.

In the first stroke, the inlet valve open and the piston go down. Air and petrol come into the cylinder. In the second stroke, two valve are close and the piston go up. It press the mixture.

In the third stroke, the spark plug make a spark and the mixture is burn. The gas push the piston go down and the crankshaft turn. In the last stroke, the exhaust valve open, piston go up and push the old gas go out.

The valves is very important because they open and close at right time. If not, the gas can not stay in the cylinder.

Then the engine do again from first stroke. In one cycle, the crankshaft turn two times.`,
        explanation: 'Around Band 5: the four strokes are described correctly and simply, but there is no overview of what the engine achieves. Errors such as "two valve are close", "is burn" and "push the piston go down" occur throughout, and each paragraph repeats the same sentence pattern.',
      },
      {
        band: 6.5,
        text: `The diagram shows how a four-stroke petrol engine operates.

Overall, the engine works in a repeated cycle of four stages: intake, compression, power and exhaust. The piston moves up and down twice in each cycle, and power is only produced in the third stage.

In the intake stroke, the inlet valve opens while the exhaust valve stays closed. The piston moves downwards, and a mixture of air and petrol enters the cylinder. During the compression stroke, both valves are shut and the piston goes up, which compresses the mixture.

In the power stroke, the spark plug creates a spark that lights the fuel mixture. The gases expand and push the piston down, and this turns the crankshaft. Finally, in the exhaust stroke, the exhaust valve opens and the rising piston pushes the burnt gases out of the cylinder.

After this, the cycle begins again. The crankshaft rotates twice during the four strokes.`,
        explanation: 'A Band 6.5: the overview is informative, noting that only one stroke produces power, and the valve positions are reported accurately. Sentence variety is moderate and the four stages are presented one by one with little comparison between them.',
      },
      {
        band: 8,
        text: `The diagram illustrates the sequence of movements inside one cylinder of a four-stroke petrol engine.

Overall, the engine converts burning fuel into rotary motion through a repeating cycle in which the piston travels down, up, down and up again, turning the crankshaft twice. Only the third of these strokes actually generates power.

First comes the intake stroke. With the inlet valve open and the exhaust valve shut, the descending piston draws a mixture of air and petrol into the cylinder. Both valves are then sealed, and the piston climbs back up, compressing this mixture into a much smaller space.

At this point the spark plug fires, igniting the fuel. The rapidly expanding gases drive the piston downwards with considerable force, and it is this thrust that turns the crankshaft. In the fourth and final stroke, the exhaust valve opens, allowing the rising piston to expel the burnt gases. The cylinder is thereby cleared for a fresh intake of fuel, and the cycle recommences.`,
        explanation: 'A Band 8 answer: the overview explains the engine\'s purpose as well as its pattern of movement. It shows precise control of complex structures ("With the inlet valve open", "it is this thrust that turns the crankshaft") and vivid but appropriate verbs such as "draws" and "expel".',
      },
    ],
  },
  {
    id: 'w1-process-b09',
    task: 1,
    category: 'process',
    prompt: 'The diagram below shows how discarded plastic bottles are turned into polyester clothing. Summarise the information by selecting and reporting the main features.',
    dataDescription: 'The diagram shows nine stages in sequence. (1) Used PET plastic bottles are collected from recycling bins. (2) The bottles are compressed into large blocks called bales and transported to a factory. (3) The bales are broken open, and caps and labels are removed. (4) The bottles are washed. (5) They are shredded into small flakes. (6) The flakes are dried and then melted at about 260°C. (7) The liquid plastic is forced through tiny holes to form long threads, which cool and harden. (8) The threads are stretched and spun into polyester yarn on large reels. (9) The yarn is woven or knitted into fabric, which is cut and sewn into clothes such as fleece jackets.',
    minWords: 150,
    timeMinutes: 20,
    sampleAnswers: [
      {
        band: 4.5,
        text: `The diagram show us plastic bottle can become clothes. This is very good for environment.

First, people collect bottle from recycle bin. The bottle are press into bales and go to factory. Then remove the cap and label. After, wash the bottle and cut to small flakes.

Next, flakes are dry and melt at 260 degree. The liquid plastic go through small holes and make long thread. The thread is stretch and make yarn. Finally, yarn make fabric and people sew clothes like jacket.

I think this process is useful and we should do it more. If many people recycle bottle, there is less rubbish in the sea and the factory not need to make new plastic.`,
        explanation: 'Around Band 4.5: the response is well under 150 words and includes personal opinions, which do not belong in a Task 1 report. There is no true overview, and errors such as "Then remove the cap and label" (no subject) and "After, wash" are frequent.',
      },
      {
        band: 6,
        text: `The diagram shows the process of making polyester clothing from used plastic bottles.

Overall, there are nine steps. The bottles are first collected and cleaned, then changed into yarn, and finally made into clothes.

To begin, used PET bottles are collected from recycling bins. They are pressed into large blocks, which are called bales, and taken to a factory. At the factory, the bales are opened and the caps and labels are removed. Then the bottles are washed and cut into small flakes.

After that, the flakes are dried and melted at a temperature of about 260°C. The liquid plastic is pushed through very small holes, and it forms long threads. When the threads become cool and hard, they are stretched and spun into polyester yarn.

In the last stage, the yarn is made into fabric. This fabric is cut and sewn to produce clothes, for example fleece jackets, which people can then wear.`,
        explanation: 'Band 6: the overview usefully groups the process into cleaning, yarn-making and clothing, and the sequence is accurate. Vocabulary is basic in places ("changed into", "made into", "pushed through") and most sentences follow a simple passive pattern.',
      },
      {
        band: 8,
        text: `The diagram traces the conversion of discarded plastic bottles into polyester garments.

Overall, this is a nine-stage linear process during which the material changes form repeatedly, from whole bottles to flakes, then to molten plastic, yarn and ultimately clothing. The early stages are concerned with preparation, the later ones with manufacturing.

Initially, PET bottles gathered from recycling bins are crushed into bales so that they can be transported efficiently to a factory. There, the bales are broken apart, and the bottles are stripped of their caps and labels before being washed and shredded into small flakes.

Once dried, the flakes are melted at roughly 260°C. The resulting liquid is extruded through minute holes, producing long filaments that solidify as they cool. These are then stretched and spun into polyester yarn, which is wound onto large reels.

Finally, the yarn is woven or knitted into fabric. This is cut and stitched into finished items such as fleece jackets, giving what was once waste an entirely new purpose.`,
        explanation: 'A Band 8 response: the overview highlights how the material changes form, which is far more useful than counting steps. Lexis is precise ("extruded", "filaments", "stripped of their caps") and clauses are combined fluently without errors.',
      },
    ],
  },
  {
    id: 'w1-process-b10',
    task: 1,
    category: 'process',
    prompt: 'The diagram below shows how a waste-to-energy plant produces electricity from household rubbish. Summarise the information by selecting and reporting the main features.',
    dataDescription: 'The diagram shows a plant that burns rubbish. (1) Trucks tip household waste into a storage pit. (2) A crane lifts the waste and drops it into a furnace. (3) The waste is burned at about 850°C or more. (4) The heat turns water in a boiler into high-pressure steam. (5) The steam drives a turbine connected to a generator, and the electricity is sent to homes. (6) Ash falls to the bottom of the furnace; a magnet removes metals for recycling, and the remaining ash is used in road building. (7) Smoke from the furnace passes through a gas cleaning unit, where chemicals are sprayed to neutralise acids, and then through fabric filters that catch dust. (8) The cleaned gas is released through a tall chimney.',
    minWords: 150,
    timeMinutes: 20,
    sampleAnswers: [
      {
        band: 5,
        text: `The diagram show how a plant make electricity from rubbish of household.

First, the truck put the rubbish into storage pit. A crane take it to the furnace and it is burn at 850 degrees. The heat make the water in boiler become steam. The steam turn turbine and generator make electricity for homes.

The ash from the furnace fall down. Metal is take out by magnet for recycle. Other ash is use for make road.

The smoke go to gas cleaning unit, they spray chemicals in it. Then it pass the filters to catch dust. At last, the clean gas go out by the chimney.

This plant can use rubbish for something useful, so the city do not need to bury too much waste under the ground.`,
        explanation: 'Around Band 5: the three strands (power, ash and smoke) are sensibly separated into paragraphs, but no overview states this. Verb errors are constant ("is burn", "is take out", "is use for make road") and "rubbish of household" is unnatural.',
      },
      {
        band: 6.5,
        text: `The diagram illustrates how household rubbish is used to generate electricity in a waste-to-energy plant.

Overall, the waste is burned to produce steam for power generation. The process also creates ash and smoke, both of which are treated.

First, trucks empty the rubbish into a storage pit, and a crane moves it into a furnace, where it is burned at 850°C or higher. The heat from the fire changes water in a boiler into high-pressure steam. This steam drives a turbine which is linked to a generator, and the electricity is supplied to homes.

The ash that collects at the bottom of the furnace goes past a magnet. Metals are removed so that they can be recycled, while the rest of the ash is used for building roads.

Meanwhile, the smoke is sent to a cleaning unit, where chemicals are sprayed to neutralise acids. It then passes through fabric filters, which catch dust, before the clean gas is released from a tall chimney.`,
        explanation: 'A Band 6.5: the overview captures the main output and the two by-products, and the paragraphing follows these clearly. It is accurate, but phrases such as "goes past a magnet" and "changes water" are slightly imprecise and the range of structures is modest.',
      },
      {
        band: 8,
        text: `The diagram shows how a waste-to-energy plant generates electricity by incinerating domestic refuse.

Overall, besides the main sequence leading from rubbish to power, there are two secondary processes for dealing with what combustion leaves behind, namely solid ash and polluted gas. Very little appears to be discarded without first being reused or treated.

Refuse delivered by truck is deposited in a storage pit, from which a crane transfers it into a furnace burning at a minimum of 850°C. The intense heat converts water in a boiler into high-pressure steam, and this in turn spins a turbine coupled to a generator, supplying electricity to households.

Ash sinking to the base of the furnace is exposed to a magnet, which extracts metals for recycling, leaving a residue that can be used in road construction.

The fumes, for their part, undergo two stages of purification. Acids are first neutralised by a chemical spray, and dust is then trapped in fabric filters. Only after this is the gas allowed to escape through a tall chimney.`,
        explanation: 'A strong Band 8: the overview organises a branching process into one main line and two side processes, and adds a relevant general observation. Referencing and linking are handled skilfully ("from which", "for their part", "Only after this is the gas allowed"), with the inversion used accurately.',
      },
    ],
  },
];

export default items;
