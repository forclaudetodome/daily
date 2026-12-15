/**
 * Compound pairs: "A B" means AB (or "A B") is a familiar compound word or phrase.
 * Chains are random walks through this graph.
 */
const RAW = `
sun flower|sun light|sun day|sun set|sun rise|sun glasses|sun burn|sun shine|sun dial|sun bed
flower pot|flower bed|flower shop
pot luck|pot hole|pot plant
luck dip
hole punch|punch line|punch bag|punch bowl
line dance|line up|line man
dance floor|dance hall
floor board|floor plan|floor show
board game|board room|board walk
game show|game plan|game day
show case|show time|show room|show boat|show down|show piece|show stopper
case work|case study|case load
work shop|work out|work place|work book|work force|work horse|work bench
shop front|shop keeper|shop floor|shop window
front door|front line|front page|front room
door bell|door step|door mat|door way|door knob|door man
bell boy|bell tower|bell hop
boy friend|boy hood|boy band
friend ship
ship wreck|ship yard|ship mate|ship shape
yard stick|yard arm
stick man|stick insect
man hole|man kind|man power|man hunt|man made
power house|power cut|power plant|power line|power point|power station
house boat|house work|house hold|house keeper|house party|house fly|house plant
boat house|boat yard|boat race
race horse|race track|race car|race course
horse shoe|horse power|horse play|horse box|horse fly
shoe lace|shoe horn|shoe box|shoe string|shoe shop
lace wing
box room|box office|box set
room mate|room service
mate ship
office block|office party|office work
block buster|block chain|block head
chain mail|chain saw|chain gang|chain store|chain reaction
mail box|mail man|mail bag|mail order
order book|order form
book case|book shop|book mark|book worm|book end|book keeper|book club|book shelf
worm hole|worm cast
mark down|mark up|mark sheet
down town|down pour|down stairs|down fall|down load|down hill|down time
town hall|town house|town ship
hall mark|hall way
way side|way mark
side walk|side show|side line|side step|side board|side kick|side car
walk way|walk out|walk over
out fit|out side|out law|out line|out house|out break|out cast|out door|out put|out look
fit ness
law suit|law maker
suit case
break fast|break down|break through|break water|break point
fast food|fast lane|fast track
food chain|food court
court yard|court room|court ship
track suit|track record
record player|record shop|record label
player base
base ball|base line|base camp|base ment
ball room|ball park|ball game|ball point|ball boy
park way|park land|park run
land mark|land lord|land slide|land fill|land line|land scape|land mine
lord ship
slide show|slide rule
rule book
fire work|fire place|fire man|fire fly|fire wall|fire arm|fire side|fire wood|fire ball|fire storm|fire house
wood land|wood work|wood pecker|wood cutter|wood wind|wood pile
wind mill|wind fall|wind screen|wind pipe|wind surf|wind break|wind sock
mill stone|mill pond
stone wall|stone work|stone mason
wall paper|wall flower
paper back|paper weight|paper work|paper clip|paper boy|paper round
back pack|back bone|back fire|back ground|back hand|back log|back stage|back yard|back door|back side|back lash
ground work|ground floor|ground hog
pack horse|pack age
hand bag|hand book|hand cuff|hand shake|hand stand|hand writing|hand made|hand ball|hand rail
bag pipe
pipe line|pipe dream|pipe work
dream land|dream boat
rain bow|rain coat|rain drop|rain fall|rain forest|rain storm|rain check
bow tie|bow string
tie break
water fall|water melon|water proof|water colour|water mark|water front|water shed|water way|water bed
bed room|bed time|bed side|bed rock|bed bug|bed spread
rock star|rock pool|rock bottom|rock salt|rock face
star fish|star light|star dust|star board|star gazer
fish bowl|fish cake|fish net|fish monger|fish pond|fish finger
bowl ful
net ball|net work
cake walk|cake stand
stand point|stand still|stand by|stand off|stand up
point less|point blank
blank et
head line|head ache|head phones|head quarters|head master|head light|head band|head stone|head room|head way
light house|light bulb|light weight|light year|light ship
moon light|moon beam|moon walk|moon shine|moon stone
snow ball|snow man|snow flake|snow fall|snow drift|snow board|snow storm|snow drop|snow plough
key board|key hole|key note|key stone|key ring|key word
note book|note pad|note worthy
pad lock
lock smith|lock down|lock out|lock jaw
time table|time line|time zone|time piece|time keeper
table cloth|table spoon|table top|table tennis
spoon ful
tooth brush|tooth paste|tooth pick|tooth ache
brush wood|brush stroke
foot ball|foot print|foot path|foot step|foot note|foot hold|foot wear|foot bridge|foot man
print out
bridge work
step ladder|step mother|step son
eye ball|eye brow|eye lash|eye lid|eye sight|eye witness|eye sore
sight seeing
butter fly|butter cup|butter milk|butter nut|butter scotch
cup board|cup cake
milk shake|milk man|milk maid
honey moon|honey comb|honey bee|honey suckle
bee hive|bee line|bee keeper
air port|air craft|air line|air plane|air bag|air lock|air bed|air field|air mail|air time
port hole
craft work|craft fair
car park|car pool|car port|car wash|car boot
boot camp|boot lace
camp site|camp fire|camp bed
site map
map maker
sea side|sea shell|sea food|sea gull|sea horse|sea weed|sea port|sea bed|sea sick
shell fish
gold fish|gold mine|gold smith|gold rush|gold leaf
mine field|mine shaft
field work|field trip|field mouse
mouse trap|mouse mat|mouse hole
trap door
black board|black bird|black mail|black smith|black out|black jack|black list|black berry
blue print|blue bell|blue berry|blue bird|blue grass
green house|green grocer|green belt|green light|green land
belt way
high way|high light|high land|high chair|high street|high jump
street light|street wise|street food
jump suit|jump start
start line|start up
`

export const PAIRS: [string, string][] = []
const seen = new Set<string>()
for (const chunk of RAW.trim().split(/\n|\|/)) {
  const [a, b] = chunk.trim().split(/\s+/)
  if (!a || !b) continue
  const k = `${a} ${b}`
  if (seen.has(k)) continue
  seen.add(k)
  PAIRS.push([a, b])
}

export const NEXT = new Map<string, string[]>()
for (const [a, b] of PAIRS) {
  if (!NEXT.has(a)) NEXT.set(a, [])
  NEXT.get(a)!.push(b)
}

export function isPair(a: string, b: string): boolean {
  return seen.has(`${a} ${b}`)
}
