/* play.js – the three puppets, four personalities and three original stories with their scenes.
   In every list of lines the first one moves the story forward; the others wander off. */
(() => {
  'use strict';
  const App = window.App;
  const CAST = [{ id: 'crow', t: 'Kaa the crow' }, { id: 'rabbit', t: 'Rumi the rabbit' }, { id: 'turtle', t: 'Tuk the turtle' }];
  const TRAITS = {
    funny: { t: 'Funny', open: 'Ha! Picture this:', mark: 'giggles' },
    confident: { t: 'Confident', open: 'Leave it to me!', mark: 'stands tall' },
    shy: { t: 'Shy', open: 'Um... if it helps...', mark: 'looks down' },
    serious: { t: 'Serious', open: 'Listen carefully.', mark: 'frowns' }
  };
  const SCENES = ['The problem', 'The try', 'The ending'];
  const LIGHTS = [{ id: 'grey', t: 'Grey and still', c: '#7b8799' }, { id: 'amber', t: 'Busy amber', c: '#e08a2c' }, { id: 'gold', t: 'Warm gold', c: '#f2c94c' }];
  const STORIES = {
    pond: { t: 'The Dry Pond', lines: [
      [['The pond has no water left.', 'I had noodles yesterday.'], ['My little ones are already thirsty.', 'Blue is a nice colour.'], ['The old well still has water, deep down.', 'Has anyone seen my hat?']],
      [['I will drop pebbles to raise the water.', 'Let us all take a nap.'], ['I can carry pebbles from the river bed.', 'I once won a spelling prize.'], ['Slowly, together, the water will climb.', 'Clouds look like pillows.']],
      [['Look, the water is at the top!', 'My feather is itchy.'], ['Everyone can drink, even the birds next door.', 'I like drums.'], ['We did it because each of us helped.', 'Rocks are very old.']]] },
    nest: { t: 'The Fallen Nest', lines: [
      [['The storm knocked a nest off the branch.', 'My breakfast was tasty.'], ['Three eggs are lying on the cold ground.', 'I can hop very high.'], ['The mother bird will be back by dusk.', 'Sand is warm in summer.']],
      [['I will fly up and find a safe fork.', 'Let us play hide and seek.'], ['I will weave the loose twigs together.', 'Carrots are my favourite.'], ['I will guard the eggs inside my shell shade.', 'I wonder what time it is.']],
      [['The nest is snug on its new branch.', 'My wing is shiny.'], ['Here comes the mother, and she is smiling!', 'I dreamt about snow.'], ['A home is safer when friends look after it.', 'Puddles make ripples.']]] },
    race: { t: 'The Race Day Quarrel', lines: [
      [['Sports day is tomorrow and we are one team.', 'I found a button.'], ['But we all want to run the last lap.', 'The sky is wide.'], ['If we quarrel, we will not even start.', 'My shell needs polish.']],
      [['Let each of us try the lap today.', 'Let us sing instead.'], ['I will time everyone fairly.', 'I like orange juice.'], ['Then the team can choose by what we saw.', 'Leaves turn brown.']],
      [['Rumi runs last, and I will start us off.', 'My beak is clean.'], ['And Tuk plans our hand-over, the best job of all!', 'Bees are busy.'], ['A team wins when everyone has a part.', 'Stones can skip on water.']]] }
  };
  const story = () => STORIES[App.Path.choice('story')] || STORIES.pond;
  const traitOf = (id) => TRAITS[App.State.data('cast').trait[id]];

  App.Play = { CAST, TRAITS, SCENES, LIGHTS, STORIES, story, traitOf };
})();
