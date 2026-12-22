import type { IeltsWritingQuestion } from '../../ieltsWriting';

const items: IeltsWritingQuestion[] = [
  {
    id: 'w1-process-b01',
    task: 1,
    category: 'process',
    prompt: 'The diagram below shows how used glass bottles are recycled. Summarise the information by selecting and reporting the main features.',
    dataDescription: 'The diagram is a closed loop for recycling glass bottles. (1) Consumers put used bottles into bottle banks at public collection points. (2) A truck takes the glass to a recycling plant. (3) At the plant the glass is washed with high-pressure water. (4) It is then sorted by colour into three groups: green, brown and clear. (5) Each colour is crushed separately into small pieces called cullet. (6) The cullet goes into a furnace heated to about 1,500°C, where new raw material (sand, soda ash and limestone) is added, and the mixture melts into liquid glass. (7) The molten glass is poured into moulds and air is blown in to form new bottles. (8) The new bottles are sent to factories to be filled. (9) Filled bottles are delivered to shops, bought by consumers and, once empty, returned to the bottle banks.',
    minWords: 150,
    timeMinutes: 20,
    sampleAnswers: [
      {
        band: 5,
        text: `The diagram show the way of recycle glass bottle. There are many steps in this process.

Firstly, people throw the used bottle into bottle bank. Then a truck carry them to the recycling plant. In the plant, the bottles is washed by water with high pressure. After that, they are separate by colour, there are green, brown and clear.

Next, the glass is crushed to small pieces. Then it put into a furnace which is very hot, 1500 degrees, and people also add sand, soda ash and limestone. The glass become liquid. After that, the liquid glass is pour into mould and it make new bottles.

Then the melt glass is cool and take the shape of bottle. Each colour of glass make the bottle with same colour, I think.

Finally, the new bottles is filled in factory and go to the shop. People buy it and after use they throw to bottle bank again.`,
        explanation: 'Around Band 5: every main stage is there in the right order, but there is no real overview, only the empty remark that there are "many steps". Frequent errors with verb forms and agreement ("The diagram show", "is pour", "the bottles is") and a chain of "Then" and "After that" keep it at this level.',
      },
      {
        band: 6.5,
        text: `The diagram illustrates the process by which used glass bottles are recycled into new ones.

Overall, it is a continuous cycle with several stages, beginning with the collection of empty bottles and ending with new, filled bottles being sold in shops.

First, consumers put their used bottles into bottle banks, and the glass is transported by truck to a recycling plant. There, it is washed using high-pressure water and then sorted into three colours, namely green, brown and clear. After sorting, each colour is crushed into small pieces known as cullet.

In the next stage, the cullet is placed in a furnace at about 1,500°C. Sand, soda ash and limestone are added, and the mixture melts to form liquid glass. This liquid is poured into moulds, where air is blown in to shape new bottles.

Finally, the bottles are sent to factories to be filled. They are then delivered to shops and bought by consumers, who can return them to bottle banks, so the cycle starts again.`,
        explanation: 'A solid Band 6.5: there is a clear overview, the stages are accurate and the passive is used correctly throughout. It stays in the middle because the sequencing is predictable ("First", "In the next stage", "Finally") and the report mostly lists steps without grouping them into meaningful phases.',
      },
      {
        band: 8,
        text: `The diagram illustrates how discarded glass bottles are turned into new ones.

Overall, the process forms a closed loop that can be divided into three broad phases: collecting and preparing the used glass, remanufacturing it in a furnace, and returning the finished bottles to consumers. Notably, fresh raw materials are introduced at only one point.

The cycle begins when people deposit empty bottles in public bottle banks, from which they are taken by lorry to a recycling plant. Once there, the glass is cleaned with high-pressure water and separated according to whether it is green, brown or clear. Each colour is then crushed independently into fragments known as cullet.

During the second phase, the cullet is fed into a furnace operating at around 1,500°C, together with sand, soda ash and limestone. The resulting molten glass is poured into moulds and blown into the shape of new bottles.

These are subsequently dispatched to factories for filling before being distributed to shops. After the contents have been bought and consumed, the empty containers can be dropped off at bottle banks once more, and the whole sequence repeats itself indefinitely.`,
        explanation: 'A Band 8 answer: the overview groups the nine steps into three phases and picks out a real feature (raw materials enter "at only one point"). Sequencing is varied and natural ("Once there", "subsequently", "before being distributed"), and topic vocabulary such as "molten glass" and "cullet" is used precisely.',
      },
    ],
  },
  {
    id: 'w1-process-b02',
    task: 1,
    category: 'process',
    prompt: 'The diagram below shows the stages and equipment used in making cement, and how cement is then used to produce concrete. Summarise the information by selecting and reporting the main features.',
    dataDescription: 'There are two linked diagrams. Diagram 1, making cement: (1) limestone and clay are put into a crusher; (2) the crusher produces a powder; (3) the powder goes into a mixer; (4) the mixture passes into a rotating heater (rotary kiln), with heat applied at its lower end; (5) the heated material goes into a grinder; (6) the grinder produces cement, which is packed in bags. Diagram 2, making concrete: the ingredients are cement 15%, water 10%, sand 25% and small stones (gravel) 50%; these are put into a concrete mixer, which rotates to combine them and produce concrete.',
    minWords: 150,
    timeMinutes: 20,
    sampleAnswers: [
      {
        band: 5,
        text: `The diagrams show how to make cement and concrete.

In the first diagram, limestone and clay are put in the crusher and become powder. The powder go to the mixer. Then it go to a rotating heater, it is heated by fire. After that, it is grinded in the grinder and we have cement. The cement is put into bags.

In the second diagram, it show how to make concrete. We need four material. There are 15% cement, 10% water, 25% sand and 50% small stones. All of them is put in the concrete mixer and it turn around. Finally we get concrete.

The crusher, mixer, heater and grinder is different machines, and each one do one job for make the cement. Concrete only need one machine.

In conclusion, making cement have more step than making concrete.`,
        explanation: 'Around Band 5: the information is complete and the two diagrams are handled separately, but the only comparison comes at the very end and is very basic. Errors such as "The powder go", "grinded" and "four material" are frequent, and sentences are mostly short and repetitive.',
      },
      {
        band: 6.5,
        text: `The diagrams illustrate the production of cement and how it is used to make concrete.

Overall, cement is manufactured through a series of stages using several machines, whereas making concrete is much simpler and involves mixing four ingredients together.

To produce cement, limestone and clay are first put into a crusher, which turns them into a powder. This powder is then blended thoroughly in a mixer before entering a rotating heater. Heat is applied to the material as it moves through this equipment. After that, the heated product is ground in a grinder, and the resulting cement is packed into bags.

The second diagram shows that concrete consists of 15% cement, 10% water, 25% sand and 50% small stones. It can be seen that gravel makes up the largest proportion, while water is the smallest. These materials are poured into a concrete mixer, which rotates in order to combine them and create concrete.`,
        explanation: 'A Band 6.5 response: the overview contrasts the two processes clearly and the proportions are reported with a simple comparison. It is accurate but plain, relying on "first", "then" and "After that", with limited variety in how equipment and materials are described.',
      },
      {
        band: 8,
        text: `The diagrams outline how cement is manufactured and how it subsequently serves as an ingredient in concrete.

Overall, cement production is a linear, machine-intensive process in which raw materials are crushed, mixed, heated and ground. Making concrete, by contrast, requires only a single step, and cement accounts for a surprisingly modest share of the final mix.

In the first process, limestone and clay are fed into a crusher and reduced to a fine powder. Having been thoroughly combined in a mixer, this powder passes into a rotary kiln, a slowly revolving cylinder that is heated from its lower end. The material that emerges is then put through a grinder, which yields cement ready to be bagged.

As for concrete, it is composed chiefly of small stones, which make up half of the total, followed by sand at a quarter. Cement contributes just 15%, and water the remaining 10%. All four are loaded into a concrete mixer, whose rotation blends them into the finished product.`,
        explanation: 'A Band 8 answer: the overview identifies the key contrast and adds an insightful point about cement being only a "modest share". Structures are varied ("Having been thoroughly combined", "which yields cement ready to be bagged") and the percentages are ranked rather than simply listed.',
      },
    ],
  },
  {
    id: 'w1-process-b03',
    task: 1,
    category: 'process',
    prompt: 'The diagram below shows how bricks are manufactured for the building industry. Summarise the information by selecting and reporting the main features.',
    dataDescription: 'The diagram shows seven stages. (1) Clay is dug from the ground by a large mechanical digger. (2) The clay is placed on a metal grid to break up big lumps, and it falls through onto a roller. (3) Sand and water are added to the clay. (4) The mixture is shaped into bricks either by pressing it into moulds or by using a wire cutter. (5) The bricks are placed in a drying oven for 24 to 48 hours. (6) The dried bricks are fired in a kiln, first at a moderate temperature of 200°C to 980°C and then at a high temperature of 870°C to 1,300°C; afterwards they are cooled in a cooling chamber for 48 to 72 hours. (7) The finished bricks are packaged and delivered by truck.',
    minWords: 150,
    timeMinutes: 20,
    sampleAnswers: [
      {
        band: 4.5,
        text: `This diagram is about make brick for building. It has seven step.

First step, the digger dig the clay. Second, clay put on metal grid and go to roller. Third, add sand and water. Fourth, make shape of brick by mould or wire cutter.

Fifth, bricks is in drying oven 24-48 hours. Sixth, bricks go to kiln. The temperature is 200 to 980 and after is 870 to 1300. Then cooling 48 to 72 hours.

Last step, bricks are package and truck delivery them to customer. The customer can use the brick for build house, school and many other building in the city. This is how brick is made.`,
        explanation: 'Around Band 4.5: the report is under 150 words and reads like numbered notes, with no overview beyond counting the steps. Basic errors ("about make brick", "truck delivery them") and missing units for temperature limit both accuracy and clarity.',
      },
      {
        band: 6,
        text: `The diagram shows the process of manufacturing bricks which are used in the building industry.

Overall, there are seven main stages in this process, starting from digging clay and finishing with the delivery of the bricks.

At the beginning, clay is dug from the ground by a digger. Then the clay is put on a metal grid in order to break it into smaller pieces, and it drops onto a roller. After this, sand and water are added to the clay. The mixture can be made into bricks in two ways: using moulds or using a wire cutter.

Next, the bricks are kept in a drying oven for 24 to 48 hours. After drying, they are heated in a kiln at 200 to 980 degrees Celsius, and then at a higher temperature of 870 to 1,300 degrees. The bricks are then put in a cooling chamber for 48 to 72 hours.

Finally, the bricks are packaged and delivered by truck.`,
        explanation: 'Band 6: all stages and figures are reported correctly and there is a straightforward overview. The range is limited, with "Then", "After this", "Next" and "Finally" opening most sentences and little attempt to link stages by cause or purpose beyond one "in order to".',
      },
      {
        band: 7.5,
        text: `The diagram illustrates the various stages in the production of bricks for construction.

Overall, the process is essentially linear and can be split into two parts: preparing and shaping the raw material, and then hardening it through prolonged heat treatment before dispatch. The latter part is by far the more time-consuming.

Initially, clay is excavated by a mechanical digger and tipped onto a metal grid, which breaks up large lumps before the material falls onto a roller. Sand and water are subsequently added, and the mixture is formed into bricks, either by being pressed into moulds or by being sliced with a wire cutter.

The newly shaped bricks then spend between one and two days in a drying oven. Once dry, they are fired in a kiln in two successive phases, the first at 200–980°C and the second at 870–1,300°C. This is followed by a cooling period of 48 to 72 hours in a special chamber. At the end of this, the finished bricks are packaged and transported by lorry to where they are needed.`,
        explanation: 'A strong Band 7.5: the overview divides the process sensibly and notes which part takes longer, and the passive is handled flexibly ("by being pressed", "by being sliced"). Paraphrasing such as "between one and two days" is effective, though a few phrases ("a special chamber", "where they are needed") are a little vague for a higher band.',
      },
    ],
  },
  {
    id: 'w1-process-b04',
    task: 1,
    category: 'process',
    prompt: 'The diagram below shows how electricity is generated and stored in a pumped-storage hydroelectric power station. Summarise the information by selecting and reporting the main features.',
    dataDescription: 'The station has a high reservoir behind a dam and a low reservoir, connected through a power house containing a reversible turbine. Daytime (generating mode, 7 a.m. to 10 p.m.): (1) water is stored in the high reservoir; (2) an intake gate is opened and water flows down a sloping pipe; (3) the water spins the turbine; (4) the turbine drives a generator, which produces electricity; (5) power lines carry the electricity to the national grid; (6) the water flows out into the low reservoir. Night (pumping mode, 10 p.m. to 7 a.m.): (7) the intake gate stays open, and the turbine runs in reverse as a pump, using electricity from the grid; (8) water is pumped from the low reservoir back up the same pipe to the high reservoir, ready for the next day.',
    minWords: 150,
    timeMinutes: 20,
    sampleAnswers: [
      {
        band: 5,
        text: `The picture shows a power station which use water for make electricity. It work in day and night.

In the day, from 7 am to 10 pm, the water is in high reservoir. The gate open and water run down the pipe. It make the turbine turn and the generator produce electric. The electric go to national grid by power lines. Then water go to low reservoir.

In the night, from 10 pm to 7 am, the turbine become a pump. It pump water from low reservoir to high reservoir. This need electricity from the grid. So the water can use again next day.

The dam is for keep the water in high place. The power house have the turbine inside, and it is between two reservoir.

In general, the station make electricity in day and pump water in night.`,
        explanation: 'Around Band 5: the two modes are identified and there is a simple but correct summary at the end. Repeated errors ("use water for make electricity", "produce electric", "This need") and very basic linking prevent a higher score.',
      },
      {
        band: 6.5,
        text: `The diagram explains how a pumped-storage hydroelectric power station produces and stores electricity.

Overall, the station operates in two different modes. During the daytime it generates electricity, while at night it uses electricity to pump water back uphill so that it can be used again.

Between 7 a.m. and 10 p.m., water from a high reservoir is released through an intake gate and flows down a sloping pipe into the power house. The force of the water turns a turbine, which drives a generator. The electricity produced is then sent through power lines to the national grid, and the water passes into a low reservoir.

From 10 p.m. to 7 a.m., the process is reversed. The turbine now works as a pump and takes power from the grid. It pushes water from the low reservoir up the same pipe to the high reservoir, where it is stored until the following morning.`,
        explanation: 'A good Band 6.5: the two-mode overview is clear and the answer is organised logically by time of day, with accurate detail. Vocabulary and sentence patterns are competent but fairly safe, and it does not comment on what the design achieves beyond reusing the water.',
      },
      {
        band: 8,
        text: `The diagram depicts the operation of a pumped-storage hydroelectric plant, which both produces power and effectively stores it for later use.

Overall, the system alternates between two phases over a 24-hour period, generating electricity by day and consuming it by night to replenish its water supply. The key feature is a reversible turbine that makes the same equipment serve both purposes.

From 7 a.m. until 10 p.m., an open intake gate allows water held behind a dam in the upper reservoir to rush down an inclined pipe. As it passes through the power house, it spins the turbine, which in turn drives a generator. The resulting electricity is fed into the national grid via power lines, while the spent water collects in a lower reservoir.

At 10 p.m. the direction of flow is reversed. With the gate still open, the turbine switches to acting as a pump, drawing current from the grid in order to drive water back up the pipe. By 7 a.m., the upper reservoir has been refilled and the plant is ready to begin generating once again.`,
        explanation: 'A Band 8 response: the overview captures both the daily alternation and the central mechanism, the reversible turbine. Cohesion is skilful ("which in turn", "the spent water", "With the gate still open") and the technical lexis is accurate without being forced.',
      },
    ],
  },
  {
    id: 'w1-process-b05',
    task: 1,
    category: 'process',
    prompt: 'The diagram below shows how a household refrigerator keeps food cold. Summarise the information by selecting and reporting the main features.',
    dataDescription: 'A liquid called refrigerant circulates in a closed loop of pipes with four main parts. (1) The compressor, at the bottom back of the fridge and powered by electricity, squeezes the refrigerant gas, making it hot and high-pressure. (2) The hot gas flows into the condenser coils on the outside back of the fridge, where it releases heat into the room and turns into a liquid. (3) The warm liquid passes through the expansion valve, a narrow opening, where its pressure drops suddenly and it becomes very cold. (4) The cold liquid enters the evaporator coils inside the fridge, where it absorbs heat from the air and food and turns back into a gas. (5) The gas returns to the compressor and the cycle repeats. A thermostat inside the fridge switches the compressor on when the temperature rises above 5°C and off when it falls to 3°C.',
    minWords: 150,
    timeMinutes: 20,
    sampleAnswers: [
      {
        band: 5,
        text: `The diagram show how the fridge can keep food cold. It use a liquid name refrigerant which move in the pipes.

First, the compressor press the gas and it become hot. Then the gas go to condenser coils at the back of fridge. Here the heat go out to the room and gas change to liquid. Next, the liquid go through expansion valve and it become very cold.

After that, the cold liquid go inside the fridge in evaporator coils. It take the heat from food, so the food is cold. The liquid become gas again and go back to compressor.

There is also a thermostat. It turn on the compressor when more than 5 degrees and turn off when 3 degrees. So the fridge is not too hot and not too cold, and the food can keep fresh for long time.`,
        explanation: 'Around Band 5: the cycle is described in the correct order, including the thermostat, but there is no overview summarising how it works. The third-person "-s" is missing almost everywhere ("show", "use", "go") and "a liquid name refrigerant" shows weak control of clause structure.',
      },
      {
        band: 6.5,
        text: `The diagram shows how a domestic refrigerator works to keep food at a low temperature.

Overall, a substance called refrigerant travels around a closed system consisting of four main parts. It takes heat from inside the fridge and releases it outside.

The process starts in the compressor, which uses electricity to compress the refrigerant gas, so that it becomes hot and has a high pressure. The gas then moves into the condenser coils at the back of the fridge, where it gives off heat to the room and changes into a liquid. Next, the liquid goes through an expansion valve. Its pressure falls quickly and it becomes very cold.

After that, the cold liquid flows into the evaporator coils inside the fridge. Here it absorbs heat from the food and air and turns into a gas again before returning to the compressor.

The temperature is controlled by a thermostat, which switches the compressor on above 5°C and off at 3°C.`,
        explanation: 'A Band 6.5: the overview states the essential principle and each component is linked to what it does. Relative clauses are used well, but some phrasing is simple ("has a high pressure", "goes through") and the linking words are predictable.',
      },
      {
        band: 8,
        text: `The diagram explains the mechanism by which a household refrigerator keeps its contents cool.

Overall, rather than creating cold, the appliance moves heat from its interior to the surrounding room. It does this by circulating a refrigerant through a closed loop, during which the substance alternates between gaseous and liquid states.

The cycle can be followed from the electrically powered compressor, which squeezes the refrigerant gas, raising both its pressure and its temperature. The hot gas then travels through condenser coils mounted on the back of the appliance, shedding heat into the room and condensing as it does so. When the liquid is subsequently forced through a narrow expansion valve, its pressure plunges and it turns extremely cold.

It is in this state that it enters the evaporator coils inside the fridge. There, it soaks up warmth from the food and air, evaporates, and flows back to the compressor to start again.

Regulating the whole system is a thermostat, which activates the compressor once the interior exceeds 5°C and shuts it down when it reaches 3°C.`,
        explanation: 'A Band 8 answer: the overview shows real understanding ("rather than creating cold") and highlights the change of state that drives the cycle. The language is precise and varied ("shedding heat", "pressure plunges", "Regulating the whole system is a thermostat").',
      },
    ],
  },
];

export default items;
