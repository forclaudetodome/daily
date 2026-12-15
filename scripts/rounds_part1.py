# Source for built-in Rarity rounds. "Name:share|alias|alias" where share is the AI-estimated
# % of players who would give that answer first. Run scripts/build_rounds.py to write JSON.
R = {}
R['africa'] = dict(prompt='Name a country in Africa', topic='World geography', difficulty='medium', answers='''
Nigeria:13|Federal Republic of Nigeria
Egypt:13
South Africa:12|RSA
Kenya:9
Ethiopia:5
Ghana:5
Morocco:5
Madagascar:3
Uganda:2.5
Tanzania:2.5
Algeria:2
Somalia:2
Zimbabwe:2
Sudan:1.8
Libya:1.8
Tunisia:1.5
Rwanda:1.5
Senegal:1.2
Cameroon:1
Congo:1|Republic of the Congo|Congo-Brazzaville
Democratic Republic of the Congo:1.2|DRC|DR Congo|Congo-Kinshasa
Mali:0.9
Zambia:0.9
Namibia:0.8
Botswana:0.8
Angola:0.8
Mozambique:0.7
Ivory Coast:0.6|Cote d'Ivoire|Côte d'Ivoire
Sierra Leone:0.5
Chad:0.5
Niger:0.5
Liberia:0.4
Malawi:0.4
Gambia:0.4|The Gambia
South Sudan:0.4
Eritrea:0.3
Burkina Faso:0.3
Mauritius:0.3
Seychelles:0.25
Lesotho:0.2
Eswatini:0.2|Swaziland
Benin:0.2
Togo:0.2
Guinea:0.2
Gabon:0.2
Mauritania:0.2
Cape Verde:0.15|Cabo Verde
Djibouti:0.15
Burundi:0.15
Central African Republic:0.15|CAR
Equatorial Guinea:0.12
Guinea-Bissau:0.1|Guinea Bissau
Comoros:0.08
Sao Tome and Principe:0.06|São Tomé and Príncipe|Sao Tome
''')
R['economist'] = dict(prompt='Name an economist', topic='Economics', difficulty='medium', answers='''
John Maynard Keynes:22|Keynes
Adam Smith:22|Smith
Karl Marx:10|Marx
Milton Friedman:9|Friedman
Friedrich Hayek:5|Hayek|F A Hayek
David Ricardo:3|Ricardo
Thomas Piketty:2|Piketty
Paul Krugman:2|Krugman
Alfred Marshall:1.5|Marshall
Thomas Malthus:1.5|Malthus
Joseph Stiglitz:1.2|Stiglitz
Joseph Schumpeter:1.2|Schumpeter
Ben Bernanke:1|Bernanke
Alan Greenspan:1|Greenspan
John Stuart Mill:1|J S Mill|Mill
Amartya Sen:0.8|Sen
Ludwig von Mises:0.7|Mises|von Mises
Paul Samuelson:0.7|Samuelson
Arthur Laffer:0.6|Laffer
Daniel Kahneman:0.6|Kahneman
Richard Thaler:0.6|Thaler
Vilfredo Pareto:0.5|Pareto
William Phillips:0.4|A W Phillips|Phillips|Bill Phillips
Ronald Coase:0.4|Coase
Arthur Pigou:0.4|Pigou|A C Pigou
Kenneth Arrow:0.3|Arrow
John Nash:0.4|Nash
Robert Solow:0.3|Solow
Thorstein Veblen:0.3|Veblen
Irving Fisher:0.25|Fisher
Mariana Mazzucato:0.3|Mazzucato
Kate Raworth:0.3|Raworth
Elinor Ostrom:0.25|Ostrom
Gary Becker:0.2|Becker
Jeffrey Sachs:0.3|Sachs
Esther Duflo:0.2|Duflo
Hyman Minsky:0.2|Minsky
Joan Robinson:0.2
James Buchanan:0.15
Leon Walras:0.12|Léon Walras|Walras
Francois Quesnay:0.08|François Quesnay|Quesnay
Nicholas Kaldor:0.1|Kaldor
Ha-Joon Chang:0.2|Ha Joon Chang
Janet Yellen:0.4|Yellen
Mark Carney:0.4|Carney
Andrew Bailey:0.2
Jean-Baptiste Say:0.15|Say|Jean Baptiste Say
Arthur Okun:0.1|Okun
Robert Lucas:0.1
Eugene Fama:0.1|Fama
''')
R['ukpm'] = dict(prompt='Name a UK prime minister', topic='British politics and history', difficulty='medium', answers='''
Winston Churchill:20|Churchill
Margaret Thatcher:16|Thatcher
Boris Johnson:12|Johnson
Tony Blair:10|Blair
Rishi Sunak:7|Sunak
Theresa May:5|May
David Cameron:5|Cameron
Keir Starmer:6|Starmer
Liz Truss:4|Truss
Gordon Brown:4|Brown
John Major:2.5|Major
Clement Attlee:1.2|Attlee
Harold Wilson:1|Wilson
Neville Chamberlain:1|Chamberlain
Edward Heath:0.6|Heath|Ted Heath
Benjamin Disraeli:0.6|Disraeli
William Gladstone:0.6|Gladstone
Robert Walpole:0.5|Walpole
James Callaghan:0.4|Callaghan|Jim Callaghan
Harold Macmillan:0.4|Macmillan
Anthony Eden:0.3|Eden
David Lloyd George:0.4|Lloyd George
William Pitt the Younger:0.3|Pitt the Younger|Pitt
Robert Peel:0.3|Peel
Stanley Baldwin:0.2|Baldwin
Alec Douglas-Home:0.15|Douglas-Home|Alec Douglas Home
Ramsay MacDonald:0.15|MacDonald
H. H. Asquith:0.15|Asquith|Herbert Asquith
Lord Palmerston:0.15|Palmerston
Duke of Wellington:0.2|Wellington
William Pitt the Elder:0.1|Pitt the Elder|Earl of Chatham
Lord Salisbury:0.1|Salisbury|Marquess of Salisbury
Arthur Balfour:0.1|Balfour
Bonar Law:0.08|Andrew Bonar Law
Henry Campbell-Bannerman:0.06|Campbell-Bannerman
Lord Liverpool:0.06|Liverpool|Earl of Liverpool
Earl Grey:0.08|Charles Grey|Lord Grey
Lord Melbourne:0.06|Melbourne
Lord John Russell:0.05|John Russell|Earl Russell
Earl of Derby:0.04|Lord Derby|Derby
Earl of Aberdeen:0.03|Lord Aberdeen|Aberdeen
Earl of Rosebery:0.03|Lord Rosebery|Rosebery
Spencer Perceval:0.05|Perceval
George Canning:0.04|Canning
Lord North:0.05|North
Henry Pelham:0.02|Pelham
Duke of Newcastle:0.02|Newcastle
Earl of Bute:0.02|Bute
George Grenville:0.02|Grenville
William Grenville:0.02|Lord Grenville
Marquess of Rockingham:0.02|Rockingham
Duke of Grafton:0.01|Grafton
Earl of Shelburne:0.01|Shelburne
Duke of Portland:0.01|Portland
Henry Addington:0.02|Addington
Viscount Goderich:0.01|Goderich
Spencer Compton:0.01|Earl of Wilmington|Wilmington
Duke of Devonshire:0.01|Devonshire
''')
R['theorem'] = dict(prompt='Name a mathematical theorem', topic='Mathematics', difficulty='hard', answers='''
Pythagoras' theorem:40|Pythagorean theorem|Pythagoras
Fermat's Last Theorem:9|Fermat's last
Fundamental theorem of calculus:5|FTC
Binomial theorem:4|Binomial
Bayes' theorem:5|Bayes theorem|Bayes
Central limit theorem:3|CLT
Gödel's incompleteness theorems:2.5|Godel's incompleteness theorem|Incompleteness theorem|Gödel's incompleteness theorem
Fundamental theorem of arithmetic:2
Four colour theorem:2|Four color theorem
Mean value theorem:2|MVT
Intermediate value theorem:1.5|IVT
Euler's formula:1.5|Euler's theorem|Euler's identity
Fermat's little theorem:1
Fundamental theorem of algebra:1
Remainder theorem:1|Factor theorem
Thales' theorem:0.8|Thales theorem
Stokes' theorem:0.8|Stokes theorem
Green's theorem:0.6|Greens theorem
Divergence theorem:0.5|Gauss's theorem|Gauss theorem
Taylor's theorem:0.8|Taylor's theorem
L'Hôpital's rule:0.6|L'Hopital's rule|L'Hospital's rule
Rolle's theorem:0.5|Rolles theorem
Pick's theorem:0.3|Picks theorem
Wilson's theorem:0.3
Chinese remainder theorem:0.5|CRT
Lagrange's theorem:0.4
Cauchy's integral theorem:0.3|Cauchy's theorem
Noether's theorem:0.3|Noethers theorem
Brouwer fixed-point theorem:0.3|Brouwer's fixed point theorem|Brouwer fixed point theorem
Banach fixed-point theorem:0.15|Contraction mapping theorem
Hairy ball theorem:0.3
Ham sandwich theorem:0.15
Pigeonhole principle:0.6
Prime number theorem:0.5
Bolzano-Weierstrass theorem:0.2|Bolzano Weierstrass
Heine-Borel theorem:0.12|Heine Borel
Arrow's impossibility theorem:0.3|Arrow's theorem
Nash equilibrium existence theorem:0.05|Nash's theorem
Ptolemy's theorem:0.2
Ceva's theorem:0.1|Cevas theorem
Menelaus' theorem:0.08|Menelaus theorem
Apollonius' theorem:0.08|Apollonius theorem
Sylow theorems:0.12|Sylow's theorem
Cayley-Hamilton theorem:0.2|Cayley Hamilton
Rank-nullity theorem:0.2|Rank nullity
Spectral theorem:0.15
Riemann mapping theorem:0.1
Residue theorem:0.12
Law of large numbers:0.6
De Moivre's theorem:0.4|De Moivres theorem
Inscribed angle theorem:0.15
Squeeze theorem:0.4|Sandwich theorem
Extreme value theorem:0.3
Poincaré conjecture:0.2|Poincare conjecture|Poincaré theorem
Coase theorem:0.1
Stone-Weierstrass theorem:0.05
Hahn-Banach theorem:0.05|Hahn Banach
Fubini's theorem:0.1|Fubini
''')
R['ftse'] = dict(prompt='Name a company that has been in the FTSE 100 in recent years', topic='Financial markets', difficulty='hard', answers='''
HSBC:9
BP:9|British Petroleum
Shell:8|Royal Dutch Shell
Tesco:8
Barclays:7
Lloyds Banking Group:5|Lloyds
Unilever:5
AstraZeneca:5
GSK:3|GlaxoSmithKline
Vodafone:3
Rolls-Royce:3|Rolls Royce
BT Group:3|BT|British Telecom
Sainsbury's:2.5|J Sainsbury|Sainsbury
BAE Systems:2|BAE
Diageo:2
NatWest Group:2|NatWest|RBS
Marks and Spencer:2|M&S|Marks & Spencer
Rio Tinto:1.5
Aviva:1.5
Legal & General:1.2|Legal and General|L&G
Prudential:1
British American Tobacco:1|BAT
Burberry:1
Next:1
Reckitt:0.8|Reckitt Benckiser
easyJet:1|Easyjet
International Airlines Group:0.8|IAG|British Airways
Standard Chartered:0.6
Glencore:0.6
Anglo American:0.5
London Stock Exchange Group:0.5|LSEG
Centrica:0.5|British Gas
National Grid:0.6
SSE:0.4
Severn Trent:0.4
United Utilities:0.3
Sage Group:0.3|Sage
Experian:0.4
RELX:0.3
Compass Group:0.3|Compass
InterContinental Hotels Group:0.3|IHG
Whitbread:0.3|Premier Inn
Imperial Brands:0.3
Haleon:0.3
Kingfisher:0.3|B&Q
JD Sports:0.5|JD Sports Fashion|JD
Persimmon:0.3
Taylor Wimpey:0.3
Barratt Redrow:0.25|Barratt Developments|Barratt
Berkeley Group:0.15|Berkeley
Rightmove:0.4
Auto Trader:0.3|Auto Trader Group
Associated British Foods:0.3|ABF|Primark
Entain:0.15|Ladbrokes
Flutter Entertainment:0.2|Flutter|Paddy Power
WPP:0.15
Informa:0.08
Pearson:0.2
Smith & Nephew:0.12|Smith and Nephew
Halma:0.05
Croda International:0.05|Croda
Antofagasta:0.05
Ashtead Group:0.05|Ashtead|Sunbelt
Bunzl:0.05
Spirax Group:0.03|Spirax-Sarco|Spirax Sarco
Admiral Group:0.15|Admiral
Phoenix Group:0.08|Phoenix
M&G:0.08
Schroders:0.08
3i Group:0.05|3i
Intertek:0.04
Rentokil Initial:0.08|Rentokil
Beazley:0.03
Airtel Africa:0.03
Coca-Cola HBC:0.1|Coca Cola HBC
Melrose Industries:0.03|Melrose
Mondi:0.03
DCC:0.02
Frasers Group:0.2|Sports Direct|Frasers
Games Workshop:0.2
Howden Joinery:0.05|Howdens
Land Securities:0.05|Landsec
Segro:0.04|SEGRO
British Land:0.05
Unite Group:0.04|Unite Students
Weir Group:0.03|Weir
Smiths Group:0.03
''')
R['marketfailure'] = dict(prompt='Name a concept, policy or example linked to market failure (A-level Economics)', topic='A-level Edexcel Economics, market failure', difficulty='medium', answers='''
Externalities:12|Externality
Negative externality:9|Negative externalities|External cost
Public goods:9|Public good
Positive externality:6|Positive externalities|External benefit
Merit goods:6|Merit good
Demerit goods:6|Demerit good
Information failure:5|Asymmetric information|Imperfect information
Taxation:3|Indirect tax|Pigouvian tax|Tax
Subsidies:3|Subsidy
Pollution:3
Free rider problem:3|Free-rider problem|Free riding|Free rider
Monopoly:2.5|Monopoly power
Tragedy of the commons:2|Tragedy of commons
Minimum price:1.5|Minimum unit pricing|Price floor
Maximum price:1.2|Price ceiling|Price cap
Tradable pollution permits:1.5|Pollution permits|Emissions trading|Carbon permits|Cap and trade
Government failure:2
State provision:1|Government provision
Regulation:1.5
Non-excludability:1|Non-excludable
Non-rivalry:1|Non-rival
Moral hazard:1
Adverse selection:0.8
Deadweight loss:1|Welfare loss
Marginal social cost:0.8|MSC
Marginal social benefit:0.8|MSB
Social optimum:0.5|Socially optimal output
Property rights:0.5|Extension of property rights
Climate change:1.5|Global warming
Sugar tax:1.5|Soft Drinks Industry Levy|Sugar levy
Congestion charge:0.8|London congestion charge
Traffic congestion:0.5|Congestion
Lighthouse:0.6|Lighthouses
Street lighting:0.4|Streetlights
National defence:0.6|Defence|Defense
Education:0.6
Healthcare:0.6|NHS
Cigarettes:0.6|Smoking|Tobacco
Alcohol:0.5
Vaccinations:0.5|Vaccines
Quasi-public goods:0.5|Quasi public good
Immobility of labour:0.4|Factor immobility|Labour immobility
Geographical immobility:0.2
Occupational immobility:0.2
Unstable commodity prices:0.15|Commodity price instability
Principal-agent problem:0.3|Principal agent problem
Pigou:0.1|Arthur Pigou
Coase theorem:0.1|Coase
Nudge theory:0.4|Nudges|Behavioural economics
Information provision:0.3|Advertising campaigns
Buffer stocks:0.15|Buffer stock schemes
Law of unintended consequences:0.2|Unintended consequences
Regulatory capture:0.15
Excess burden:0.05
Market-based policies:0.2
Overfishing:0.3
Plastic bag charge:0.3|Plastic bag levy
''')
R['coldwar'] = dict(prompt='Name an event, crisis or conflict of the Cold War', topic='The Cold War', difficulty='medium', answers='''
Cuban Missile Crisis:22
Fall of the Berlin Wall:12|Berlin Wall|Fall of Berlin Wall
Vietnam War:12|Vietnam
Korean War:7|Korea
Space Race:6|Moon landing|Apollo 11
Berlin Blockade:4|Berlin Airlift
Bay of Pigs invasion:4|Bay of Pigs
Soviet-Afghan War:3|Soviet invasion of Afghanistan|Afghanistan War
Chernobyl disaster:2|Chernobyl
Sputnik launch:2|Sputnik
Hungarian Revolution:1.2|Hungarian uprising|1956 Hungarian Revolution
Prague Spring:1.2
Marshall Plan:1.5
Truman Doctrine:1
Formation of NATO:1.2|NATO
Warsaw Pact:1
Collapse of the Soviet Union:2|Dissolution of the USSR|Fall of the Soviet Union
U-2 incident:0.8|U2 incident|Gary Powers
Able Archer 83:0.5|Able Archer
Yalta Conference:0.6|Yalta
Potsdam Conference:0.5|Potsdam
Iron Curtain speech:0.6|Iron Curtain
McCarthyism:0.8|Red Scare
Arms race:1
SALT treaties:0.4|SALT I|SALT II|Strategic Arms Limitation Talks
INF Treaty:0.2|Intermediate-Range Nuclear Forces Treaty
Reykjavik Summit:0.3
Nixon's visit to China:0.4|Nixon in China
Détente:0.5|Detente
Glasnost:0.5|Perestroika
Solidarity movement:0.3|Solidarity
Velvet Revolution:0.4
Tet Offensive:0.4
Suez Crisis:0.4
Greek Civil War:0.15
Angolan Civil War:0.1
Chinese Civil War:0.2
Sino-Soviet split:0.2
1983 Soviet nuclear false alarm:0.1|Stanislav Petrov
Strategic Defense Initiative:0.3|Star Wars programme|SDI
Hungarian border opening:0.05|Pan-European Picnic
Brezhnev Doctrine:0.15
Mutually assured destruction:0.4|MAD
Kitchen Debate:0.1
Gulf of Tonkin incident:0.2|Gulf of Tonkin
Iran-Contra affair:0.2|Iran Contra
Soviet invasion of Czechoslovakia:0.2|Invasion of Czechoslovakia
Construction of the Berlin Wall:0.5
Chilean coup of 1973:0.1|Chilean coup|Pinochet coup
Nicaraguan Revolution:0.05|Contra War
''')
