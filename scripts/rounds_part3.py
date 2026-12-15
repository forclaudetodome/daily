R = {}
R['finance'] = dict(prompt='Name a type of financial asset or instrument', topic='Financial markets', difficulty='hard', answers='''
Shares:22|Stocks|Equities|Stock|Share|Equity
Bonds:18|Bond
Cryptocurrency:6|Crypto|Bitcoin
Options:5|Option|Call option|Put option
Futures:4|Futures contract|Future
Gold:3|Bullion
Cash:3
Government bonds:2|Gilts|Treasuries|Gilt|Treasury bonds
Corporate bonds:1
ETFs:2|ETF|Exchange-traded fund|Exchange traded fund
Index funds:1.5|Index fund|Tracker fund
Mutual funds:1.2|Mutual fund|Unit trust
Derivatives:2|Derivative
Real estate:2|Property
Commodities:1.5|Commodity
Forwards:0.6|Forward contract
Swaps:0.6|Swap|Interest rate swap
Credit default swaps:0.4|CDS|Credit default swap
Treasury bills:0.4|T-bills|T bills
Certificates of deposit:0.3|CD|Certificate of deposit
Preferred shares:0.3|Preference shares|Preferred stock
Convertible bonds:0.2|Convertibles
Mortgage-backed securities:0.3|MBS|Mortgage backed securities
Collateralised debt obligations:0.2|CDO|CDOs|Collateralized debt obligations
Warrants:0.15|Warrant
REITs:0.25|REIT|Real estate investment trust
Commercial paper:0.1
Junk bonds:0.3|High-yield bonds|High yield bonds
Municipal bonds:0.1|Munis
Index-linked gilts:0.06|Inflation-linked bonds|TIPS
Foreign exchange:0.6|Forex|FX|Currency
Hedge funds:0.4|Hedge fund
Private equity:0.3
Venture capital:0.2
Annuities:0.2|Annuity
Pensions:0.3|Pension
Contracts for difference:0.15|CFD|CFDs
Asset-backed securities:0.1|ABS
Repurchase agreements:0.06|Repo|Repos
Eurobonds:0.04|Eurobond
Perpetual bonds:0.04|Consols|Perpetuities
Zero-coupon bonds:0.08|Zero coupon bond
Green bonds:0.06
Spread bets:0.06|Spread betting
NFTs:0.3|Non-fungible tokens
Stablecoins:0.05|Stablecoin
Premium Bonds:0.2
ISAs:0.3|ISA|Stocks and shares ISA
''')
R['gods'] = dict(prompt='Name a Greek or Roman god or goddess', topic='Classical mythology', difficulty='easy', answers='''
Zeus:22
Poseidon:8
Hades:7
Athena:7|Athene
Aphrodite:6
Apollo:5
Ares:4
Hermes:4
Jupiter:4
Mars:2.5
Venus:2.5
Neptune:2
Artemis:2
Hera:2.5
Dionysus:1.5|Dionysos
Mercury:1.2
Hephaestus:1|Hephaistos
Demeter:1
Persephone:1
Pluto:0.8
Juno:0.5
Minerva:0.5
Diana:0.5
Cupid:0.6
Eros:0.6
Bacchus:0.4
Vulcan:0.4
Saturn:0.3
Cronus:0.6|Kronos
Gaia:0.5|Gaea
Uranus:0.3|Ouranos
Hestia:0.4
Vesta:0.15
Ceres:0.15
Janus:0.3
Nike:0.4
Nemesis:0.2
Helios:0.3
Selene:0.15
Eos:0.1
Hecate:0.2|Hekate
Pan:0.4
Morpheus:0.2
Hypnos:0.1
Thanatos:0.15
Iris:0.1
Tyche:0.05|Fortuna
Asclepius:0.08|Asklepios
Hebe:0.05
Rhea:0.1
Proserpina:0.05
Faunus:0.04
Quirinus:0.02
Bellona:0.02
Aurora:0.08
Sol:0.05
Luna:0.05
Terminus:0.02
''')
R['solarsystem'] = dict(prompt='Name a planet, dwarf planet or moon in our Solar System', topic='Astronomy', difficulty='medium', answers='''
Mars:16
Earth:10
Jupiter:10
Saturn:8
The Moon:6|Moon|Luna
Venus:6
Mercury:5
Neptune:4
Uranus:4
Pluto:6
Titan:2
Europa:2
Io:1.2
Ganymede:1.2
Callisto:0.6
Phobos:0.6
Deimos:0.4
Enceladus:0.6
Triton:0.4
Charon:0.4
Ceres:0.5
Eris:0.3
Makemake:0.1
Haumea:0.1
Titania:0.1
Oberon:0.1
Miranda:0.1
Ariel:0.06
Umbriel:0.04
Mimas:0.12
Tethys:0.06
Dione:0.06
Rhea:0.08
Iapetus:0.08
Hyperion:0.06
Phoebe:0.05
Amalthea:0.03
Nereid:0.02
Proteus:0.02
Pan:0.02
Atlas:0.02
Prometheus:0.03
Pandora:0.02
Janus:0.02
Epimetheus:0.01
Nix:0.02
Hydra:0.02
Kerberos:0.01
Styx:0.01
Dysnomia:0.01
Gonggong:0.01
Quaoar:0.01
Sedna:0.03
Orcus:0.01
''')
R['bones'] = dict(prompt='Name a bone in the human body', topic='Human biology', difficulty='medium', answers='''
Femur:22|Thigh bone
Skull:10|Cranium
Ribs:8|Rib
Tibia:6|Shin bone
Humerus:5
Spine:4|Vertebrae|Vertebra|Backbone
Fibula:3
Pelvis:3|Hip bone
Radius:3
Ulna:3
Clavicle:3|Collarbone|Collar bone
Jaw:2|Mandible|Jawbone
Sternum:2|Breastbone
Scapula:2|Shoulder blade
Patella:2|Kneecap
Coccyx:1.2|Tailbone
Stapes:1.2|Stirrup
Sacrum:0.6
Phalanges:0.8|Phalanx|Finger bones
Metacarpals:0.6|Metacarpal
Metatarsals:0.6|Metatarsal
Carpals:0.4|Carpal
Tarsals:0.4|Tarsal
Incus:0.5|Anvil
Malleus:0.5|Hammer
Maxilla:0.4
Hyoid:0.4|Hyoid bone
Calcaneus:0.3|Heel bone
Talus:0.2|Ankle bone
Atlas:0.2
Axis:0.15
Scaphoid:0.2
Lunate:0.05
Triquetrum:0.03
Pisiform:0.03
Trapezium:0.03
Trapezoid:0.03
Capitate:0.03
Hamate:0.03
Navicular:0.05
Cuboid:0.05
Cuneiform:0.04
Ilium:0.1
Ischium:0.08
Pubis:0.08
Occipital bone:0.1|Occipital
Parietal bone:0.08|Parietal
Frontal bone:0.1|Frontal
Temporal bone:0.08|Temporal
Sphenoid:0.04
Ethmoid:0.03
Zygomatic bone:0.1|Cheekbone|Zygomatic
Nasal bone:0.1|Nasal
Lacrimal bone:0.03|Lacrimal
Vomer:0.03
Palatine bone:0.02|Palatine
Sesamoid:0.03
''')
R['proglang'] = dict(prompt='Name a programming language', topic='Computing', difficulty='medium', answers='''
Python:26
JavaScript:12|JS
Java:12
C++:7|C plus plus|CPP
C:5
HTML:4
C#:3|C sharp
SQL:3
Rust:2
Go:1.5|Golang
Swift:1.5
PHP:1.5
Ruby:1.2
TypeScript:1.2
Kotlin:0.6
R:0.6
MATLAB:0.5|Matlab
Scratch:1
Visual Basic:0.6|VB|VB.NET
Assembly:0.5|Assembly language|ASM
Perl:0.4
Haskell:0.4
Fortran:0.3
COBOL:0.3|Cobol
Lua:0.3
Lisp:0.3|Common Lisp
Pascal:0.3
BASIC:0.5|Basic
Scala:0.2
Julia:0.2
Dart:0.2
Objective-C:0.2|Objective C
Prolog:0.15
Erlang:0.1
Elixir:0.1
Clojure:0.08
OCaml:0.08
F#:0.06|F sharp
Smalltalk:0.06
Ada:0.06
Zig:0.05
Scheme:0.06
Racket:0.04
APL:0.03
Bash:0.3|Shell
PowerShell:0.1
Groovy:0.05
Delphi:0.05
Solidity:0.05
Brainfuck:0.1
Logo:0.06
ALGOL:0.03|Algol
Simula:0.02
Nim:0.02
Crystal:0.02
''')
R['olympic'] = dict(prompt='Name a sport in the Summer Olympics', topic='Sport', difficulty='easy', answers='''
Athletics:12|Track and field|Running|Sprinting
Swimming:14
Gymnastics:9
Football:6|Soccer
Basketball:6
Boxing:5
Tennis:4
Cycling:4
Rowing:3.5
Diving:2.5
Volleyball:2.5|Beach volleyball
Hockey:2|Field hockey
Fencing:2
Archery:2
Judo:1.5
Wrestling:1.5
Weightlifting:1.5
Sailing:1.2
Equestrian:1.2|Showjumping|Dressage|Horse riding
Triathlon:1
Taekwondo:1
Badminton:1
Table tennis:1|Ping pong
Rugby sevens:0.6|Rugby
Golf:0.6
Shooting:0.8
Canoeing:0.6|Kayaking|Canoe sprint|Canoe slalom
Handball:0.6
Water polo:0.6
Skateboarding:0.6
Surfing:0.6
Climbing:0.5|Sport climbing
Breaking:0.3|Breakdancing
Modern pentathlon:0.3|Pentathlon
Marathon swimming:0.08|Open water swimming
Artistic swimming:0.2|Synchronised swimming|Synchronized swimming
Trampoline:0.3
BMX:0.3
Mountain biking:0.15
Rhythmic gymnastics:0.15
Heptathlon:0.2|Decathlon
Marathon:0.5
Race walking:0.1|Racewalking
Pole vault:0.2
Javelin:0.2
Discus:0.1
Hammer throw:0.1
Shot put:0.15
Long jump:0.2
High jump:0.2
Triple jump:0.1
Steeplechase:0.06
Hurdles:0.15
Kitesurfing:0.04|Kiteboarding
''')
R['fruit'] = dict(prompt='Name a fruit', topic='Food', difficulty='easy', answers='''
Apple:28
Banana:16
Orange:12
Strawberry:6
Grape:4|Grapes
Mango:4
Pear:3
Pineapple:3
Watermelon:2.5
Kiwi:2|Kiwi fruit
Cherry:2
Peach:1.5
Lemon:1.5
Blueberry:1.2
Raspberry:1
Plum:1
Melon:0.8|Cantaloupe|Honeydew
Lime:0.6
Coconut:0.6
Pomegranate:0.6
Apricot:0.5
Grapefruit:0.5
Avocado:0.5
Fig:0.4
Papaya:0.4
Passion fruit:0.4
Tomato:0.5
Nectarine:0.3
Blackberry:0.4
Lychee:0.3|Litchi
Dragon fruit:0.3|Pitaya
Date:0.25
Clementine:0.3|Satsuma|Tangerine|Mandarin
Cranberry:0.2
Guava:0.2
Gooseberry:0.15
Persimmon:0.1|Sharon fruit
Quince:0.08
Rhubarb:0.15
Durian:0.15
Jackfruit:0.12
Starfruit:0.1|Carambola
Kumquat:0.08
Elderberry:0.06
Mulberry:0.06
Blackcurrant:0.1|Redcurrant|Currant
Damson:0.04
Rambutan:0.05
Mangosteen:0.04
Physalis:0.04|Cape gooseberry
Feijoa:0.02
Loquat:0.02
Tamarind:0.04
Ackee:0.03
Salak:0.01|Snake fruit
Cherimoya:0.01|Custard apple
Medlar:0.01
Yuzu:0.04
''')
