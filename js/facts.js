/**
 * NARBE Animal Friends - fun facts, one per reveal.
 *
 * Spoken instead of a "you made a friend" claim: real, gentle, kid-simple facts
 * about the animal that just stepped out, so a child learns something true
 * every time rather than being told an animal is personally their friend. Eight
 * per animal, with another draw when the previous fact comes up again.
 *
 * Every fact is written for a young child: short, concrete, nothing scary or
 * violent (no hunting, no predators-and-prey framing), and nothing that needs
 * a definition of its own to understand.
 *
 * Missing an id here is not fatal - random() falls back to a generic line built
 * from the animal's own name and sound, the same tier-graceful-fallback spirit
 * as the emoji placeholder and the spoken-instead-of-recorded call.
 */

window.NAF = window.NAF || {};

NAF.Facts = (function () {
    'use strict';

    const FACTS = {
        // --- the barn ---------------------------------------------------------
        cow: [
            'A cow can curl its tongue around a bunch of grass.',
            "A cow's stomach has four parts.",
            'A cow can rest lying down with its legs tucked in.',
            "A cow's baby is called a calf.",
            'A cow can lick its nose with its long tongue.',
            'A cow has a tough pad in place of top front teeth.',
            'A cow brings grass back up to chew it again.',
            'A cow can swish its tail to brush away flies.'
        ],
        pig: [
            'A pig rolls in mud to cool off.',
            'A pig can wiggle its snout.',
            'A pig has two little nostrils at the end of its snout.',
            "A pig's baby is called a piglet.",
            'A pig can swim by paddling its legs.',
            'A pig can sniff out food buried underground.',
            'A pig uses its snout like a shovel.',
            'A pig can have a curly tail or a straight one.'
        ],
        goat: [
            'A goat can balance on a narrow ledge.',
            "A goat's baby is called a kid.",
            'A goat has a dark rectangle in the middle of each eye.',
            'A goat can live with others in a herd.',
            'A goat nibbles leaves from bushes.',
            'A goat can leap and play when it is very young.',
            'A goat can grow a little beard under its chin.',
            'A goat can turn its ears toward a sound.'
        ],
        sheep: [
            'A sheep grows a woolly coat called a fleece.',
            'A sheep can remember a familiar face for years.',
            'A sheep often stays with a group called a flock.',
            "A sheep's baby is called a lamb.",
            "A sheep's wool can be spun into yarn.",
            'A sheep can see far to both sides at once.',
            'A sheep uses its lips to pick out blades of grass.',
            'A sheep can grow white, brown, or black wool.'
        ],
        horse: [
            'A horse can doze standing up.',
            'A horse can gallop across a field.',
            'A horse can see beside and behind itself while facing forward.',
            "A horse's baby is called a foal.",
            'A horse can twitch its skin to shoo away flies.',
            'A horse has one big hoof on each foot.',
            'A horse can point its ears in two different directions.',
            'A horse has a mane along the back of its neck.'
        ],
        duck: [
            'A duck coats its feathers with oil to keep water out.',
            'A duck can swim soon after it hatches.',
            'A duck has an extra eyelid that protects its eyes underwater.',
            'A duck paddles with its wide, webbed feet.',
            'A duck can float in a group called a raft.',
            'A duck can sleep with one eye open.',
            'A duck can feel food underwater with its bill.',
            'A duck can tip its tail up to reach food underwater.'
        ],
        rooster: [
            'A rooster can crow at sunrise and again during the day.',
            'A rooster can grow shiny green tail feathers.',
            'A rooster can sleep perched on a high bar.',
            'A rooster is a grown male chicken.',
            'A rooster has a fleshy comb on top of its head.',
            'A rooster can grow a spur on the back of each leg.',
            'A rooster can see lots of colors.',
            'A rooster can puff up its feathers and strut.'
        ],
        dog: [
            "A dog's nose has a pattern of tiny ridges.",
            'A dog may wag its tail when it feels excited.',
            'A dog can learn the names of its toys.',
            'A dog can hear sounds too high for our ears.',
            'A dog pants to cool down.',
            'A dog can follow a trail with its nose.',
            'A dog can sweat through the pads on its paws.',
            'A dog may twitch its paws while it sleeps.'
        ],
        cat: [
            'A cat uses its whiskers to feel nearby objects.',
            'A cat takes lots of short naps.',
            'A cat may purr while curled up on a lap.',
            'A cat can jump several times its own height.',
            'A cat uses its tongue like a brush.',
            'A cat has a bendy back that helps it twist in midair.',
            'A cat has tiny hooks on its tongue.',
            'A cat can meow, chirp, and purr.'
        ],
        owl: [
            'An owl can turn its head to look behind it.',
            'An owl can fly almost silently.',
            'An owl has big eyes that help it see in dim light.',
            'An owl turns its head to look from side to side.',
            "An owl's baby is called an owlet.",
            'An owl can tell where a rustling sound comes from.',
            'An owl has soft feathers to keep it warm.',
            'An owl can make calls that sound like whistles.'
        ],
        turkey: [
            'A turkey can spread its tail feathers like a fan.',
            'A turkey can run quickly on strong legs.',
            "A turkey's bare head can change color.",
            'A turkey has a flap of skin above its beak.',
            'A turkey can see many colors.',
            'A turkey can look far to either side.',
            'A turkey can scratch the ground to find seeds.',
            'A turkey can fly short distances in the wild.'
        ],
        bull: [
            'A bull is a grown male in the cattle family.',
            'A bull has a thick neck and broad shoulders.',
            'A bull can weigh as much as a small car.',
            'A bull can have a hump above its shoulders.',
            'A bull can grow two curved horns.',
            'A bull has a split hoof on each foot.',
            'A bull can flick its ears to brush flies away.',
            'A bull can live in a herd with other cattle.'
        ],
        llama: [
            'A llama can make a soft humming sound.',
            'A llama has a long, woolly neck.',
            'A llama can carry bags up steep hills.',
            'A llama has soft pads under its feet.',
            "A llama's baby is called a cria.",
            'A llama has three parts to its stomach.',
            'A llama has long ears that curve like bananas.',
            'A llama can spit when it feels annoyed.'
        ],
        rabbit: [
            'A rabbit can leap high and twist in the air.',
            'A rabbit can turn its long ears toward a sound.',
            'A rabbit can thump the ground with a back foot.',
            "A rabbit's front teeth keep growing all its life.",
            'A rabbit can live with others in a colony.',
            'A rabbit loses heat through its ears to stay cool.',
            'A rabbit pushes off with strong back legs to hop.',
            'A rabbit often comes out at sunrise or sunset.'
        ],
        mouse: [
            'A mouse can squeeze through a tiny gap.',
            'A mouse uses whiskers to feel its way in the dark.',
            "A mouse's tail helps it balance as it runs.",
            'A mouse can hear squeaks too high for people to hear.',
            'A mouse can climb a rough wall.',
            'A mouse can live in a field or a house.',
            'A mouse relies on its whiskers and nose in dim light.',
            'A mouse builds a nest from soft bits of grass or paper.'
        ],
        bee: [
            'A bee sips sweet nectar from flowers.',
            'A bee can dance to show others where flowers grow.',
            'A bee can visit many flowers on one trip.',
            'A bee collects pollen on tiny body hairs.',
            'A bee can share a hive with thousands of others.',
            'A bee has four wings that beat very fast.',
            'A bee can help care for the babies in a hive.',
            'A bee can make a buzzing sound with its wings.'
        ],
        frog: [
            'A frog can breathe through its skin.',
            'A frog can flick out a sticky tongue.',
            'A frog often starts life in water as a tadpole.',
            'A frog pulls its eyes down when it blinks.',
            'A frog needs to keep its skin moist.',
            'A frog can jump many times its body length.',
            'A frog can have spots or stripes.',
            'A frog soaks up water through its skin.'
        ],
        butterfly: [
            'A butterfly can taste with its feet.',
            'A butterfly was once a caterpillar.',
            'A butterfly has tiny colored scales on its wings.',
            'A butterfly unrolls a long tube to sip nectar.',
            'A butterfly can spread its wings to warm up in the sun.',
            'A butterfly has four wings.',
            'A butterfly uses two feelers to smell the air.',
            'A butterfly can see colors our eyes cannot see.'
        ],
        hedgehog: [
            'A hedgehog can curl up into a spiky ball.',
            'A hedgehog has thousands of spines on its back.',
            'A hedgehog often looks for food at night.',
            'A hedgehog has a soft belly under all those spines.',
            'A hedgehog can paddle through water.',
            'A hedgehog has a keen sense of smell.',
            'A hedgehog can sleep in a nest of dry leaves.',
            'A hedgehog snuffles along with its nose close to the ground.'
        ],
        squirrel: [
            'A squirrel can bury nuts and dig them up months later.',
            'A squirrel can wrap its bushy tail around itself for warmth.',
            'A squirrel can leap from tree to tree.',
            'A squirrel can turn its back feet to climb down headfirst.',
            "A squirrel's baby is called a kit.",
            'A squirrel uses sharp claws to grip tree bark.',
            'A squirrel has eyes on the sides of its head.',
            'A squirrel can sniff out hidden nuts.'
        ],

        // --- the aquarium -------------------------------------------------------
        fish: [
            'A fish uses gills to breathe underwater.',
            'A fish can have scales that overlap like roof tiles.',
            'A fish can feel tiny ripples in the water.',
            'A fish can sleep with its eyes open.',
            'A fish can learn to recognize a familiar face.',
            'A fish uses fins to steer through the water.',
            'A fish can be small enough to fit on a spoon.',
            'A fish may have an air sac that helps it float.'
        ],
        tropicalfish: [
            'A tropical fish can have bright blue or yellow stripes.',
            'A tropical fish lives in warm water.',
            'A tropical fish can sometimes change color.',
            'A tropical fish may swim in a group called a school.',
            'A tropical fish can use color to tell its own kind apart.',
            'A tropical fish can blend into a colorful coral reef.',
            'A tropical fish can change its pattern as it grows.',
            'A tropical fish may hide in the gaps between pieces of coral.'
        ],
        blowfish: [
            'A blowfish can puff up into a round ball.',
            'A blowfish gulps water to puff up.',
            'A blowfish shrinks back down by letting the water out.',
            'A blowfish is also called a pufferfish.',
            'A blowfish uses small fins to hover in the water.',
            'A blowfish can crunch food with its beak.',
            'A blowfish may live in a river or in the sea.',
            'A blowfish can have little spines that stand up as it puffs.'
        ],
        shark: [
            'A shark can follow a scent through the water.',
            'A shark has relatives that swam the seas before dinosaurs appeared.',
            'A shark has skin that feels rough like sandpaper.',
            'A shark breathes through openings called gills.',
            'A shark grows new teeth to replace old ones.',
            'A shark has a bendy skeleton made of cartilage.',
            'A shark can be small enough to fit on a ruler.',
            'A shark can feel tiny electrical signals in the water.'
        ],
        octopus: [
            'An octopus has eight arms and three hearts.',
            'An octopus can squeeze through a tiny opening.',
            'An octopus can change color to match nearby rocks.',
            'An octopus has blue blood.',
            'An octopus can taste with the suckers on its arms.',
            'An octopus can figure out how to open a jar.',
            'An octopus often rests alone in a little den.',
            'An octopus can change the bumps on its skin to blend in.'
        ],
        squid: [
            'A squid can squirt water to zoom backward.',
            'A squid has big eyes that help it see in dim water.',
            'A squid can hide in a cloud of ink.',
            'A squid has three hearts.',
            'A squid steers with fins near the tip of its body.',
            'A squid has a hard beak in the middle of its arms.',
            'A squid has eight arms and two longer tentacles.',
            'A squid can be tiny or longer than a car.'
        ],
        crab: [
            'A crab often scuttles sideways.',
            'A crab slips out of its old shell as it grows.',
            'A crab can wave a claw to send a signal.',
            'A crab has eyes on little stalks.',
            'A crab may live on land or in water.',
            'A crab has eight walking legs and two claws.',
            'A crab can have one claw much bigger than the other.',
            'A crab has a hard shell over its soft body.'
        ],
        lobster: [
            'A lobster can grow a new claw.',
            'A lobster can taste with tiny hairs on its legs.',
            'A lobster gets a new shell as it grows.',
            'A lobster can live for many years.',
            'A lobster uses long feelers to explore the sea floor.',
            'A lobster can have a brown, green, or even blue shell.',
            'A lobster can have one cutting claw and one crushing claw.',
            'A lobster can flick its tail to swim backward.'
        ],
        shrimp: [
            'A shrimp can flick its tail to dart backward.',
            'A shrimp can tidy up food scraps on the sea floor.',
            'A shrimp can sometimes glow in the dark.',
            'A shrimp can be almost clear, like glass.',
            'A shrimp has a heart close to its head.',
            'A shrimp has little swimming legs under its tail.',
            'A shrimp can walk along the sea floor.',
            'A shrimp can gather in big groups near coral.'
        ],
        dolphin: [
            'A dolphin can whistle to others in its group.',
            'A dolphin can leap above the waves.',
            'A dolphin swims to the surface to breathe air.',
            'A dolphin can rest one half of its brain at a time.',
            'A dolphin often swims with a group called a pod.',
            'A dolphin can have a curved fin on its back.',
            'A dolphin listens for echoes of its clicks to find nearby objects.',
            "A dolphin's baby swims close beside its mother."
        ],
        // Keyed 'whale' because that is still the animal's id - see zones.js.
        // The animal is an Orca, so these say orca, which is also what
        // riddle() below needs in order to scrub the name back out for Listen
        // and Find.
        //
        // Note what is NOT here: an orca is a member of the dolphin family and
        // is itself a kind of whale, and both of those are genuinely
        // interesting - but a Dolphin and a Big Whale share this tank, and a
        // riddle reading "this animal is the largest of the dolphin family"
        // with a dolphin card on screen points straight at the wrong answer.
        whale: [
            'An orca has a tall fin on its back.',
            'An orca has a white patch behind each eye.',
            'An orca can travel with its family in a pod.',
            'An orca breathes through a blowhole on top of its head.',
            'An orca makes clicks and whistles underwater.',
            'An orca has a black back and a white belly.',
            'An orca has a thick layer of fat that keeps it warm.',
            'An orca can leap clear out of the water.'
        ],
        bigwhale: [
            'A big whale comes to the surface to breathe air.',
            'A big whale can hold its breath for many minutes.',
            'A big whale has two broad flaps on its tail called flukes.',
            'A big whale moves its tail up and down to swim.',
            'A big whale can grow longer than a city bus.',
            'A big whale can make deep sounds that travel far underwater.',
            'A big whale uses flippers to steer.',
            "A big whale's baby can swim soon after birth."
        ],
        seal: [
            'A seal can clap its flippers underwater.',
            'A seal can hold its breath through a long dive.',
            'A seal can feel ripples in the water with its whiskers.',
            'A seal can twist and turn underwater.',
            "A seal's baby is called a pup.",
            'A seal can wriggle across the sand on its belly.',
            'A seal can see underwater and on land.',
            'A seal has a smooth body that slips through the water.'
        ],
        penguin: [
            'A penguin uses its wings to swim underwater.',
            'A penguin can huddle close to others for warmth.',
            'A penguin waddles as it walks on land.',
            'A penguin has a layer of fat to help it stay warm.',
            'A penguin has a dark back and a light belly.',
            'A penguin has stiff wings shaped like flippers.',
            'A penguin can slide on its belly across the ice.',
            'A penguin can take turns with its partner keeping an egg warm.'
        ],
        turtle: [
            'A turtle has a hard shell that grows with it.',
            'A turtle can live for many decades.',
            'A turtle may tuck its head into its shell.',
            "A turtle's shell is joined to its backbone.",
            'A turtle can rest underwater for a long time.',
            'A turtle has a hard beak for biting food.',
            'A turtle can swim a long way across the ocean.',
            'A turtle might live in a pond, the ocean, or on land.'
        ],
        otter: [
            'An otter may hold paws with another while floating.',
            'An otter can use a rock to crack open a shell.',
            'An otter has thick fur that helps keep it warm.',
            'An otter can trap a layer of air in its fur.',
            'An otter can float on its back to rest.',
            'An otter can close its ears and nose underwater.',
            'An otter can tuck a rock into a pocket under its arm.',
            'An otter combs its fur with its paws.'
        ],
        jellyfish: [
            'A jellyfish has a soft body with no bones.',
            'A jellyfish squeezes its body to push through the water.',
            'A jellyfish can glow in the dark ocean.',
            'A jellyfish is made up mostly of water.',
            'A jellyfish has relatives that floated in the sea before dinosaurs appeared.',
            'A jellyfish can drift along with ocean currents.',
            'A jellyfish can be almost clear or brightly colored.',
            'A jellyfish can have long tentacles trailing behind it.'
        ],
        starfish: [
            'A starfish can grow back a missing arm.',
            'A starfish can walk on hundreds of tiny tube feet.',
            'A starfish can find its way around without a brain.',
            'A starfish uses seawater to move its tiny feet.',
            'A starfish often has five arms.',
            'A starfish can sense light at the ends of its arms.',
            'A starfish can have little bumps or spines on its skin.',
            'A starfish can be orange, purple, or even blue.'
        ],
        oyster: [
            'An oyster can grow a shiny pearl inside its shell.',
            'An oyster usually stays in one place as an adult.',
            'An oyster has two shell halves that open and close.',
            'An oyster filters tiny bits of food out of the water.',
            'An oyster floats in the water when it is very young.',
            'An oyster can grow in a group that forms a reef.',
            'An oyster can have a rough shell with a smooth inside.',
            'An oyster can give tiny sea creatures a place to hide.'
        ],
        seasnail: [
            'A sea snail can carry a spiral shell on its back.',
            'A sea snail can creep over rocks and sand.',
            'A sea snail makes a slippery trail to glide along.',
            'A sea snail moves on one wide, strong foot.',
            "A sea snail's shell gets bigger as it grows.",
            'A sea snail can breathe through gills.',
            'A sea snail can sense light with tiny eyes.',
            'A sea snail can tuck its soft body inside its shell.'
        ],

        // --- the safari -----------------------------------------------------
        lion: [
            'A lion can roar loud enough to be heard miles away.',
            'A lion can live in a group called a pride.',
            'A lion often naps during the day.',
            'A lion can grow a thick mane around its face.',
            "A lion's baby is called a cub.",
            "A lion's mane can be golden or almost black.",
            'A lion can run fast for a short distance.',
            'A lion can help clean another member of its pride.'
        ],
        elephant: [
            'An elephant uses its trunk to pick up things.',
            'An elephant can remember its family members for years.',
            'An elephant flaps its big ears to cool down.',
            'An elephant can grow bigger than any other land animal.',
            'An elephant can spray water over its back with its trunk.',
            "An elephant's tusks are long teeth that keep growing.",
            'An elephant can pick up a single leaf with its trunk.',
            'An elephant can make a low rumbling sound.'
        ],
        giraffe: [
            'A giraffe has seven neck bones, just like you.',
            'A giraffe wraps its long tongue around leaves.',
            'A giraffe can nap standing up.',
            'A giraffe has a spot pattern all its own.',
            "A giraffe's baby can stand soon after birth.",
            'A giraffe has a strong heart to pump blood up to its head.',
            'A giraffe can reach leaves high in a tree.',
            "A giraffe's long-legged baby is called a calf."
        ],
        zebra: [
            'A zebra has a stripe pattern all its own.',
            'A zebra often travels in a group.',
            'A zebra can gallop across the grass.',
            "A zebra's stripes may help keep flies away.",
            'A zebra has a short mane that stands straight up.',
            'A zebra has black and white stripes in its fur.',
            'A zebra can send a message by moving its ears.',
            "A zebra's striped baby is called a foal."
        ],
        hippo: [
            'A hippo often cools off in water during the day.',
            'A hippo can hold its breath for several minutes.',
            'A hippo makes a liquid that protects its skin from sunlight.',
            'A hippo can walk along the bottom of a river.',
            'A hippo has eyes and ears near the top of its head.',
            'A hippo can weigh more than a car.',
            'A hippo can close its ears and nostrils underwater.',
            'A hippo can open its mouth very wide.'
        ],
        rhino: [
            "A rhino's horn is made of the same stuff as fingernails.",
            'A rhino has thick skin that can fold like armor.',
            'A rhino can run fast on sturdy legs.',
            'A rhino may have one horn or two.',
            'A rhino can follow a scent with its big nose.',
            'A rhino eats plants like grass or leaves.',
            "A rhino's calf is born without a long horn.",
            'A rhino can roll in mud to cool off.'
        ],
        monkey: [
            'A monkey can use its tail for balance.',
            'A monkey can leap from branch to branch.',
            'A monkey can make faces to send a message.',
            'A monkey can grip a branch with its feet.',
            'A monkey can help a friend by cleaning its fur.',
            'A monkey can use calls to stay in touch with its group.',
            'A monkey can have a long tail or a very short one.',
            'A monkey can pick up tiny seeds with its fingers.'
        ],
        gorilla: [
            'A gorilla can live in a family group called a troop.',
            'A gorilla can use hand movements to send messages.',
            'A gorilla can beat its chest with its hands.',
            'A gorilla eats lots of leaves and stems.',
            'A gorilla can walk on its knuckles.',
            'A gorilla can grow larger than any other ape.',
            "A gorilla's baby can ride on its mother's back.",
            'A gorilla builds a nest from leaves and branches.'
        ],
        tiger: [
            'A tiger has its own pattern of dark stripes on orange fur.',
            'A tiger can cool off with a swim.',
            'A tiger has a roar that carries a long way.',
            'A tiger has stripes on its skin as well as its fur.',
            'A tiger can grow bigger than any other cat.',
            'A tiger has dark stripes that blend into shadows in tall grass.',
            'A tiger usually travels alone as an adult.',
            "A tiger's striped baby is called a cub."
        ],
        leopard: [
            'A leopard can nap on a tree branch.',
            'A leopard has spots that blend into patches of light and shade.',
            'A leopard can leap a long way in one jump.',
            'A leopard can carry a heavy load up a tree.',
            'A leopard often moves about at night.',
            'A leopard uses its long tail for balance when climbing.',
            'A leopard has spots shaped like little rings.',
            'A leopard can swim across a river.'
        ],
        camel: [
            'A camel stores fat in its hump for energy.',
            'A camel has long eyelashes that help keep sand out.',
            'A camel can go a long time between drinks.',
            'A camel can close its nostrils to keep out sand.',
            'A camel may have one hump or two.',
            'A camel has wide, padded feet for walking on sand.',
            'A camel can carry a heavy load a long way.',
            "A camel's calf has long legs for walking on sand."
        ],
        kangaroo: [
            "A kangaroo's baby is called a joey.",
            'A kangaroo uses its strong tail for balance as it hops.',
            'A kangaroo can hop quickly across grass.',
            'A kangaroo moves both back feet together when hopping.',
            'A kangaroo can live in a group called a mob.',
            'A kangaroo pushes off with powerful back legs.',
            'A kangaroo can lean on its tail like an extra leg.',
            "A kangaroo's baby grows inside its mother's pouch for months."
        ],
        crocodile: [
            'A crocodile can hold its breath underwater for a long time.',
            'A crocodile has relatives that lived alongside dinosaurs.',
            'A crocodile can float with just its eyes and nose above water.',
            'A crocodile uses its powerful tail to swim.',
            'A crocodile has hard, bumpy scales on its back.',
            'A crocodile has strong jaws and lots of teeth.',
            'A crocodile can float very still in the water.',
            'A crocodile warms up in the sun on a riverbank.'
        ],
        flamingo: [
            'A flamingo often rests on one leg.',
            'A flamingo gets its pink color from its food.',
            'A flamingo can wade through shallow water on long legs.',
            'A flamingo uses its curved beak to filter food from water.',
            'A flamingo can gather in a huge flock.',
            'A flamingo has an ankle that looks like a backward knee.',
            'A flamingo can fly long distances at night.',
            "A flamingo's chick has gray or white feathers when it hatches."
        ],
        peacock: [
            'A peacock can spread its long feathers into a giant fan.',
            'A peacock has feathers that shine blue and green.',
            'A peacock can shake its feathers to make a rattling sound.',
            'A peacock grows a fan of feathers above its tail.',
            'A peacock has round spots on its feathers that look like eyes.',
            'A peacock can grow feathers longer than its body.',
            'A peacock has a little crown of feathers on its head.',
            'A peacock can fly up into a tree to sleep.'
        ],
        parrot: [
            'A parrot can learn to copy words it hears.',
            'A parrot can have feathers in many bright colors.',
            'A parrot can crack nuts with its strong beak.',
            'A parrot can hold food in one foot.',
            'A parrot can live for more than fifty years.',
            'A parrot can use its curved beak to climb.',
            'A parrot has two toes pointing forward and two pointing back.',
            'A parrot may live in a warm, leafy forest.'
        ],
        snake: [
            'A snake flicks its tongue to pick up scents.',
            'A snake slides out of its old skin as it grows.',
            'A snake can glide along in a wavy line.',
            'A snake can feel tiny shakes in the ground.',
            'A snake has dry scales covering its body.',
            'A snake sleeps with its eyes open.',
            'A snake has a tongue with two tips.',
            'A snake can have stripes, spots, or zigzags on its back.'
        ],
        lizard: [
            'A lizard can sometimes grow a new tail.',
            'A lizard can warm up on a sunny rock.',
            'A lizard can dart across the ground in a flash.',
            'A lizard can move into the shade to cool down.',
            'A lizard has skin covered in scales.',
            'A lizard can climb a steep wall.',
            'A lizard breathes air through its nose.',
            'A lizard can sometimes change the color of its scales.'
        ],
        eagle: [
            'An eagle can spot movement from high in the sky.',
            'An eagle can build a huge nest of sticks.',
            'An eagle can soar on the wind without flapping its wings.',
            'An eagle has sharp eyes for seeing far away.',
            "An eagle's baby is called an eaglet.",
            'An eagle has curved claws called talons.',
            'An eagle can add sticks to the same nest year after year.',
            'An eagle can see many different colors.'
        ],
        sloth: [
            'A sloth moves slowly through the treetops.',
            'A sloth can sleep curled up in a tree.',
            'A sloth can have tiny green algae growing in its fur.',
            'A sloth only comes down from its tree once in a while.',
            'A sloth can swim across water.',
            'A sloth uses long, curved claws to hold onto branches.',
            'A sloth has fur that sheds rain while it hangs upside down.',
            'A sloth saves energy by moving slowly.'
        ]
    };

    /** So the same animal never repeats its last fact on the very next reveal. */
    const lastIndex = {};

    /**
     * One random fact about this animal, never the same index twice running.
     * Falls back to a generic line built from the animal's own name and sound
     * if it has no entry here yet - the tier system's usual grace, so a new
     * animal added to a roster is never silent, just less detailed at first.
     */
    function random(animal) {
        const list = (animal && FACTS[animal.id]) || null;
        if (!list || !list.length) {
            const name = animal ? animal.name.toLowerCase() : 'animal';
            const says = animal ? animal.says.toLowerCase() : '';
            return 'The ' + name + (says ? (' says ' + says + '.') : ' is one of a kind.');
        }
        if (list.length === 1) return list[0];

        let i = Math.floor(Math.random() * list.length);
        let guard = 0;
        while (i === lastIndex[animal.id] && guard++ < 6) {
            i = Math.floor(Math.random() * list.length);
        }
        lastIndex[animal.id] = i;
        return list[i];
    }

    /**
     * Escape a string for safe use inside a RegExp - the animal's own name may
     * contain characters (an apostrophe, say) that would otherwise be read as
     * regex syntax.
     */
    function escapeRe(s) {
        return s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    }

    /**
     * Plurals that do not follow the simple "name + s" pattern the regex
     * swaps below assume. "Mice" IS the word "mouse" - leaving it in a riddle
     * ("Mice use their long whiskers...") is exactly as much of a giveaway as
     * saying "mouse" outright, just spelled differently. Add to this if a
     * future fact uses another animal's own irregular plural.
     */
    const IRREGULAR_PLURALS = { mouse: 'mice' };

    /**
     * A random fact about this animal with its own name scrubbed out of it,
     * for Listen and Find: "which one of these animals does this?" only works
     * as a guessing game if the clue does not already say the answer.
     *
     * This is a heuristic swap, not a hand-written riddle for every fact: every
     * fact here is written as "A cow can...", "Cows are...", "A cow's..." or a
     * bare mid-sentence mention, so replacing the animal's own name (in its
     * singular, possessive and plain-plural forms) with a generic stand-in
     * covers the entries as written without keeping a second, separately
     * authored set of clues in sync with them by hand.
     */
    function riddle(animal) {
        const fact = random(animal);
        if (!animal || !animal.name) return fact;

        const esc = escapeRe(animal.name);
        let text = fact;
        // "A cow's" / "An octopus's" -> "This animal's"
        text = text.replace(new RegExp('\\b(a|an)\\s+' + esc + "'s\\b", 'i'), "this animal's");
        // a mid-sentence possessive that had no article before it
        text = text.replace(new RegExp('\\b' + esc + "'s\\b", 'gi'), "this animal's");
        // "A cow" / "An octopus" -> "This animal"
        text = text.replace(new RegExp('\\b(a|an)\\s+' + esc + '\\b', 'i'), 'this animal');
        // "Cows are..." -> "These animals are..."
        text = text.replace(new RegExp('\\b' + esc + 's\\b', 'gi'), 'these animals');
        // an irregular plural ("mice"), if this animal has one
        const irregular = IRREGULAR_PLURALS[animal.id];
        if (irregular) {
            text = text.replace(new RegExp('\\b' + escapeRe(irregular) + '\\b', 'gi'), 'these animals');
        }
        // anything left - a bare mid-sentence mention
        text = text.replace(new RegExp('\\b' + esc + '\\b', 'gi'), 'this animal');

        return text.charAt(0).toUpperCase() + text.slice(1);
    }

    return {
        random: random,
        riddle: riddle
    };
})();
