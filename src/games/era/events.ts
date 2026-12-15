/** Era event bank: year|event. Negative years are BC. Facts checked against standard references. */
const RAW = `
-2560|The Great Pyramid of Giza is completed (approximately)
-776|The first recorded ancient Olympic Games are held at Olympia
-753|Traditional founding date of Rome
-490|Athenians defeat the Persians at the Battle of Marathon
-399|Socrates is sentenced to death in Athens
-323|Alexander the Great dies in Babylon
-221|Qin Shi Huang unifies China and becomes its first emperor
-44|Julius Caesar is assassinated on the Ides of March
-31|Octavian defeats Antony and Cleopatra at the Battle of Actium
43|The Roman invasion of Britain begins under Emperor Claudius
79|Mount Vesuvius erupts, burying Pompeii
122|Construction of Hadrian's Wall begins
313|The Edict of Milan grants tolerance to Christians in the Roman Empire
476|Romulus Augustulus is deposed, ending the Western Roman Empire
537|The Hagia Sophia is completed in Constantinople
622|Muhammad's migration from Mecca to Medina (the Hijra)
732|Charles Martel defeats an Umayyad army at the Battle of Tours
793|Vikings raid the monastery at Lindisfarne
800|Charlemagne is crowned Emperor by Pope Leo III
1066|William of Normandy wins the Battle of Hastings
1086|The Domesday Book survey is completed in England
1099|Crusaders capture Jerusalem in the First Crusade
1170|Thomas Becket is murdered in Canterbury Cathedral
1206|Genghis Khan is proclaimed ruler of the Mongols
1215|King John seals Magna Carta at Runnymede
1271|Marco Polo sets out on his journey to Asia
1314|Robert the Bruce wins the Battle of Bannockburn
1347|The Black Death reaches Europe
1381|The Peasants' Revolt breaks out in England
1415|Henry V's army wins the Battle of Agincourt
1431|Joan of Arc is burned at the stake in Rouen
1440|Johannes Gutenberg develops his movable-type printing press (around this year)
1453|Constantinople falls to the Ottoman Turks
1485|Henry Tudor defeats Richard III at the Battle of Bosworth Field
1492|Columbus makes landfall in the Americas
1498|Vasco da Gama reaches India by sea
1503|Leonardo da Vinci begins painting the Mona Lisa
1517|Martin Luther posts his Ninety-five Theses
1522|The first circumnavigation of the globe is completed by Magellan's surviving crew
1534|The Act of Supremacy makes Henry VIII head of the Church of England
1543|Copernicus publishes his heliocentric model of the solar system
1558|Elizabeth I becomes Queen of England
1588|The Spanish Armada is defeated
1600|The English East India Company is chartered
1605|The Gunpowder Plot to blow up Parliament is foiled
1607|Jamestown, the first permanent English settlement in America, is founded
1620|The Mayflower sails to America
1642|The English Civil War begins
1649|King Charles I is executed
1665|The Great Plague of London
1666|The Great Fire of London
1687|Isaac Newton publishes the Principia
1688|The Glorious Revolution in England
1694|The Bank of England is founded
1707|The Acts of Union unite England and Scotland
1720|The South Sea Bubble bursts
1755|An earthquake destroys much of Lisbon
1759|The British Museum opens to the public
1769|James Watt patents his improved steam engine
1773|The Boston Tea Party
1776|The US Declaration of Independence is adopted
1776|Adam Smith publishes The Wealth of Nations
1788|The First Fleet arrives in Australia
1789|The storming of the Bastille begins the French Revolution
1798|Thomas Malthus publishes An Essay on the Principle of Population
1805|Nelson wins the Battle of Trafalgar
1807|Britain abolishes the slave trade
1815|Napoleon is defeated at the Battle of Waterloo
1817|David Ricardo publishes his theory of comparative advantage
1825|The Stockton and Darlington Railway opens
1833|The Slavery Abolition Act is passed in Britain
1837|Queen Victoria comes to the throne
1840|The Penny Black, the first adhesive postage stamp, is issued
1846|The Corn Laws are repealed
1848|Marx and Engels publish The Communist Manifesto
1851|The Great Exhibition opens in Hyde Park
1859|Charles Darwin publishes On the Origin of Species
1861|The American Civil War begins
1863|The first section of the London Underground opens
1865|Abraham Lincoln is assassinated
1869|The Suez Canal opens
1876|Alexander Graham Bell patents the telephone
1879|Thomas Edison demonstrates a practical incandescent light bulb
1886|Karl Benz patents the first practical motor car
1889|The Eiffel Tower opens
1896|The first modern Olympic Games are held in Athens
1903|The Wright brothers make the first powered aeroplane flight
1905|Einstein publishes his paper on special relativity
1908|The Ford Model T goes on sale
1912|RMS Titanic sinks on its maiden voyage
1914|Archduke Franz Ferdinand is assassinated in Sarajevo
1917|The Bolsheviks seize power in the October Revolution
1918|The First World War armistice is signed
1918|Women over 30 gain the vote in the UK
1922|Howard Carter discovers Tutankhamun's tomb
1928|Alexander Fleming discovers penicillin
1929|The Wall Street Crash
1933|Adolf Hitler becomes Chancellor of Germany
1936|Keynes publishes The General Theory of Employment, Interest and Money
1939|Germany invades Poland
1944|The D-Day landings in Normandy
1944|The Bretton Woods conference sets up the post-war monetary system
1945|Atomic bombs are dropped on Hiroshima and Nagasaki
1947|India and Pakistan become independent
1948|The NHS is founded
1949|NATO is founded
1953|Watson and Crick describe the double helix structure of DNA
1953|Edmund Hillary and Tenzing Norgay reach the summit of Everest
1956|The Suez Crisis
1957|The Soviet Union launches Sputnik 1
1957|The Treaty of Rome establishes the European Economic Community
1961|The Berlin Wall is built
1961|Yuri Gagarin becomes the first human in space
1962|The Cuban Missile Crisis
1963|President John F. Kennedy is assassinated
1966|England win the football World Cup
1969|Apollo 11 lands on the Moon
1971|Decimal currency is introduced in the UK
1973|The UK joins the European Economic Community
1973|The OPEC oil embargo begins
1979|Margaret Thatcher becomes Prime Minister
1981|The first case reports of what became known as AIDS are published
1986|The Chernobyl nuclear disaster
1986|The "Big Bang" deregulates the City of London
1989|The Berlin Wall falls
1989|Tim Berners-Lee proposes the World Wide Web
1990|Nelson Mandela is released from prison
1991|The Soviet Union is dissolved
1992|Black Wednesday: the pound leaves the Exchange Rate Mechanism
1994|The Channel Tunnel opens
1997|The Bank of England is given independence over interest rates
1997|Hong Kong is handed over to China
1998|The Good Friday Agreement is signed
1999|The euro is launched as an accounting currency
2001|The September 11 attacks
2003|The Human Genome Project is declared complete
2004|Facebook is launched
2007|The first iPhone is released
2008|Lehman Brothers files for bankruptcy
2009|Bitcoin's first block is mined
2010|The Arab Spring begins in Tunisia (December)
2012|London hosts the Summer Olympics
2016|The UK votes to leave the European Union
2019|The first image of a black hole is published (the observations were made in 2017)
2020|The WHO declares COVID-19 a pandemic
2020|The UK formally leaves the European Union
2022|Queen Elizabeth II dies
2022|ChatGPT is released to the public
2023|The coronation of King Charles III
`

export interface EraEvent {
  year: number
  text: string
}

export const EVENTS: EraEvent[] = RAW.trim()
  .split('\n')
  .map((l) => {
    const i = l.indexOf('|')
    return { year: Number(l.slice(0, i)), text: l.slice(i + 1) }
  })
