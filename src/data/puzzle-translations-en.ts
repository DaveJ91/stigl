/**
 * English translations for Week 1 & Week 2 titles, prompts, and fun facts
 * (Week 3 includes inline promptEn/funFactEn directly).
 * Authentic Bavarian/Alpine place names (Oberbayern, Südbayern, München, Bodensee,
 * Starnberger See, Ammersee, Tegernsee, Schliersee, Chiemsee, Königssee, Schwaben,
 * Fünfseenland, Allgäu, Tirol, etc.) are always kept in German.
 */
export const PUZZLE_TITLES_EN: Record<number, string> = {
  1: "Servus Südbayern!",
  2: "Peaks, Castles & U-Bahn",
  3: "Beer Gardens, S-Bahn & King Ludwig",
  4: "Fünfseenland & Isar Bridges",
  5: "Allgäu, Bodensee & Alpine Passes",
  6: "Kings, Churches & München Squares",
  7: "Sunday Trip to the Alpenvorland",
  8: "Augsburg, Lech & Pfaffenwinkel",
  9: "Chiemgau & Berchtesgadener Land",
  10: "Wirtshaus, Forests & Wanderlust",
  11: "Schwaben, Fugger & Voralpen",
  12: "Around Starnberg, Kochel & Tölz",
  13: "Stations, Peaks & Der Blaue Reiter",
  14: "Grand Finale at the Summit Cross",
};

export const QUESTION_TRANSLATIONS_EN: Record<
  string,
  { promptEn: string; funFactEn: string }
> = {
  // Day 1
  "d1-q1": {
    promptEn: "Name a lake in Oberbayern or the Allgäu",
    funFactEn: "At over 127 m deep, Starnberger See holds more water than any other German lake except the Bodensee.",
  },
  "d1-q2": {
    promptEn: "Name a München district or well-known neighbourhood",
    funFactEn: "München officially has 25 boroughs — though local neighbourhood names like Glockenbach and Lehel are much more common in everyday life.",
  },
  "d1-q3": {
    promptEn: "Name a brewery from München, Oberbayern, or the Allgäu",
    funFactEn: "Founded in 1040 in Freising, Weihenstephan is considered the world's oldest continuously operating brewery.",
  },
  "d1-q4": {
    promptEn: "Name a city or town between Bodensee, Augsburg, and Königssee",
    funFactEn: "Bad Tölz sits right where the Isar leaves the Alps — centuries ago, hundreds of timber rafts launched here toward München.",
  },
  "d1-q5": {
    promptEn: "Name a classic Bavarian word or greeting",
    funFactEn: "“Servus” comes from the Latin word for “servant” (“at your service”) — and works equally well for hello and goodbye.",
  },
  "d1-q6": {
    promptEn: "Name a sports club from München, Oberbayern, or Schwaben/Allgäu",
    funFactEn: "In 2000, tiny SpVgg Unterhaching stunned Bayer Leverkusen on the final matchday, handing FC Bayern the Bundesliga title.",
  },
  "d1-q7": {
    promptEn: "Name a famous München or Oberbayern film, TV, or stage character",
    funFactEn: "Meister Eder's real workshop from Pumuckl stood in München's Lehel district at Widenmayerstraße 2 until 1985.",
  },
  // Day 2
  "d2-q1": {
    promptEn: "Name a mountain or peak in the Bayerische Alpen (Oberbayern or Allgäu)",
    funFactEn: "At 2,962 m, the Zugspitze is not only Germany's highest peak, it also houses Germany's highest church.",
  },
  "d2-q2": {
    promptEn: "Name a München U-Bahn (metro) station",
    funFactEn: "München's U-Bahn opened in 1971 just ahead of the 1972 Olympics — today the network has 96 stations.",
  },
  "d2-q3": {
    promptEn: "Name a palace, castle, or monastery in Südbayern",
    funFactEn: "King Ludwig II spent only 172 days in Schloss Neuschwanstein before his mysterious death at Starnberger See in 1886.",
  },
  "d2-q4": {
    promptEn: "Name a classic Bavarian pub dish or Brotzeit staple",
    funFactEn: "Since an 1812 royal decree, guests in traditional München beer gardens may bring their own food — as long as they buy their beer there.",
  },
  "d2-q5": {
    promptEn: "Name a Bavarian folk festival, custom, or tradition",
    funFactEn: "München's Kocherlball at the Chinesischer Turm kicks off at 6 AM — originally a dance for domestic workers before their morning shift.",
  },
  "d2-q6": {
    promptEn: "Name a river flowing through München, Oberbayern, or Schwaben/Allgäu",
    funFactEn: "The Isar rises in Tirol's Karwendel mountains, flows 292 km through Bad Tölz and München, and joins the Donau near Deggendorf.",
  },
  "d2-q7": {
    promptEn: "Name a well-known company headquartered in München, Oberbayern, Augsburg, or the Allgäu",
    funFactEn: "BMW's iconic four-cylinder headquarters in München opened in 1973 and has been a protected architectural landmark since 1999.",
  },
  // Day 3
  "d3-q1": {
    promptEn: "Name a well-known beer garden in München or Oberbayern",
    funFactEn: "Königlicher Hirschgarten in Nymphenburg seats around 8,000 guests, making it the largest beer garden in the world.",
  },
  "d3-q2": {
    promptEn: "Name a München S-Bahn terminus or station",
    funFactEn: "The S8 line connects Herrsching on Ammersee straight through downtown München to Flughafen München.",
  },
  "d3-q3": {
    promptEn: "Name a cable car or cogwheel mountain railway in Bayern",
    funFactEn: "Since 1930, the Bayerische Zugspitzbahn has climbed from Garmisch-Partenkirchen through a 4.5 km mountain tunnel up to the glacier.",
  },
  "d3-q4": {
    promptEn: "Name a district (Landkreis) in Oberbayern",
    funFactEn: "Oberbayern consists of 20 rural districts (Landkreise) plus 3 independent cities: München, Ingolstadt, and Rosenheim.",
  },
  "d3-q5": {
    promptEn: "Name a big tent at München's Oktoberfest",
    funFactEn: "The Hofbräu-Festzelt holds nearly 10,000 revellers and is one of the few tents with a standing area right in the middle.",
  },
  "d3-q6": {
    promptEn: "Name a well-known winter sports town in the Bayerische Alpen",
    funFactEn: "Every January 1 since 1953, Garmisch-Partenkirchen's Große Olympiaschanze has hosted the iconic New Year's Day ski jump.",
  },
  "d3-q7": {
    promptEn: "Name a band or musician from München or Südbayern",
    funFactEn: "LaBrassBanda from Übersee on Chiemsee famously perform barefoot in Lederhosen, blending brass music with techno and ska.",
  },
  // Day 4
  "d4-q1": {
    promptEn: "Name a bridge crossing the Isar in München",
    funFactEn: "Corneliusbrücke leads straight to Museumsinsel and offers one of München's most famous views of the Deutsches Museum.",
  },
  "d4-q2": {
    promptEn: "Name a town or village right on Starnberger See or Ammersee",
    funFactEn: "Paddle steamers have crossed Ammersee since 1879 — historic vessels like the Diessen and Herrsching still sail today.",
  },
  "d4-q3": {
    promptEn: "Name a license plate code from Oberbayern, Schwaben, or the Allgäu",
    funFactEn: "Historic district plate codes like WOR (Wolfratshausen), SOG (Schongau), and FÜS (Füssen) made a huge comeback after Germany's plate reform.",
  },
  "d4-q4": {
    promptEn: "Name a Bavarian beer style or classic Wirtshaus drink",
    funFactEn: "München's famous “Helles” lager was only invented in 1894 by Spaten to compete against the booming popularity of Bohemian Pilsner.",
  },
  "d4-q5": {
    promptEn: "Name a piece or accessory of traditional Bavarian Tracht",
    funFactEn: "Where you tie a Dirndl bow traditionally signals relationship status: left = single, right = taken, center front = virgin, back = widowed or waitress.",
  },
  "d4-q6": {
    promptEn: "Name a famous FC Bayern player (past or present)",
    funFactEn: "Gerd Müller scored an astonishing 365 goals in 427 Bundesliga appearances for FC Bayern.",
  },
  "d4-q7": {
    promptEn: "Name a museum, theatre, or cultural venue in München or Augsburg",
    funFactEn: "Sitting on its own Isar island, München's Deutsches Museum is one of the world's largest science and technology museums.",
  },
  // Day 5
  "d5-q1": {
    promptEn: "Name a town, market village, or valley in the Allgäu or on the Bodensee",
    funFactEn: "Lindau's historic old town sits entirely on a 68-hectare island in the Bodensee, linked to the mainland by a bridge and railway causeway.",
  },
  "d5-q2": {
    promptEn: "Name a famous gorge (Klamm) or waterfall in Südbayern",
    funFactEn: "Partnachklamm near Garmisch-Partenkirchen is over 700 m long and 80 m deep — freezing into a cathedral of icicles every winter.",
  },
  "d5-q3": {
    promptEn: "Name a well-known park or garden in München",
    funFactEn: "At 3.75 km², München's Englischer Garten is even bigger than New York's Central Park.",
  },
  "d5-q4": {
    promptEn: "Name a cheese variety or specialty from the Allgäu or Oberbayern",
    funFactEn: "Allgäuer Bergkäse carries protected EU origin status and often ages for well over 12 months in mountain dairies.",
  },
  "d5-q5": {
    promptEn: "Name an Alpine pass or scenic mountain road in Bayern or the Austrian borderlands",
    funFactEn: "Between 1928 and 1935, the twisting Kesselberg road between Kochelsee and Walchensee hosted famous international hill-climb races.",
  },
  "d5-q6": {
    promptEn: "Name a famous Bavarian winter sports athlete",
    funFactEn: "Rosi Mittermaier from Reit im Winkl became “Gold-Rosi” after winning two golds and a silver at the 1976 Innsbruck Winter Olympics.",
  },
  "d5-q7": {
    promptEn: "Name an Autobahn or major federal highway (B-road) through München, Oberbayern, or the Allgäu",
    funFactEn: "The A8 toward Salzburg was laid out in the 1930s as the first “Alpine Autobahn” — and its Irschenberg climb is legendary for holiday jams.",
  },
  // Day 6
  "d6-q1": {
    promptEn: "Name a famous square (Platz) in München",
    funFactEn: "Odeonsplatz is named after a grand concert hall that once stood there — today it's famed for the Feldherrnhalle and yellow Theatinerkirche.",
  },
  "d6-q2": {
    promptEn: "Name a Bavarian king, prince regent, or famous Wittelsbach ruler",
    funFactEn: "Under Prinzregent Luitpold (1886–1912), München experienced a golden cultural era — honored in both Prinzregentenstraße and Prinzregententorte.",
  },
  "d6-q3": {
    promptEn: "Name a staffed Alpine hut (Alm or Berghütte) in the Bayerische Alpen",
    funFactEn: "Opened in 1897 right on the Zugspitze summit, the Münchner Haus is Germany's highest mountain hut.",
  },
  "d6-q4": {
    promptEn: "Name a Bavarian dessert, cake, or sweet pastry",
    funFactEn: "A traditional Prinzregententorte has seven thin sponge layers — representing Bayern's seven administrative regions.",
  },
  "d6-q5": {
    promptEn: "Name a famous church or chapel in München, Oberbayern, or the Allgäu",
    funFactEn: "The Wieskirche near Steingaden is a UNESCO World Heritage site and considered the crown jewel of Bavarian Rococo.",
  },
  "d6-q6": {
    promptEn: "Name a stadium, arena, or famous sports venue in Südbayern",
    funFactEn: "München's 1972 Olympiastadion tent roof was originally meant to be dismantled after the Games — today it's an architectural icon.",
  },
  "d6-q7": {
    promptEn: "Name a famous film or TV series set in München or Südbayern",
    funFactEn: "Helmut Dietl's 1983 cult series Monaco Franze captured 1980s München charm like nothing before or since.",
  },
  // Day 7
  "d7-q1": {
    promptEn: "Name an Austrian town, lake, or region right across the Südbayern border",
    funFactEn: "Austria's Kleinwalsertal valley can only be reached by road via Oberstdorf in the Allgäu.",
  },
  "d7-q2": {
    promptEn: "Name a famous street in München",
    funFactEn: "Leopoldstraße meets Ludwigstraße at the Siegestor arch, forming one of Europe's grandest urban boulevards.",
  },
  "d7-q3": {
    promptEn: "Name a wild animal native to the Bayerische Alpen or Oberbayern",
    funFactEn: "Around 45 breeding pairs of Golden Eagles now soar over the Bayerische Alpen again, especially in Berchtesgaden, Karwendel, and Allgäu.",
  },
  "d7-q4": {
    promptEn: "Name a traditional inn or beer hall (Wirtshaus) in München",
    funFactEn: "Duke Wilhelm V founded the Hofbräuhaus in 1589 simply because he wasn't satisfied with the local München beer of the time.",
  },
  "d7-q5": {
    promptEn: "Name a traditional Bavarian Alpine flower or mountain plant",
    funFactEn: "Edelweiß has been legally protected since 1886 and usually grows on limestone crags above 1,800 m.",
  },
  "d7-q6": {
    promptEn: "Name a famous swimming pool, Freibad, or thermal spa in Südbayern",
    funFactEn: "At 185,000 m², Therme Erding is the world's largest thermal spa, fed by geothermal water from 2,350 m underground.",
  },
  "d7-q7": {
    promptEn: "Name a famous landmark or sight in München or Augsburg",
    funFactEn: "Founded in 1521, Augsburg's Fuggerei is the world's oldest social housing complex — annual base rent is still a symbolic €0.88.",
  },
  // Day 8
  "d8-q1": {
    promptEn: "Name a town in the Pfaffenwinkel or between Weilheim, Landsberg, and Garmisch",
    funFactEn: "“Pfaffenwinkel” (“Priests' Corner”) earned its name from the extraordinary density of baroque monasteries between the Lech and Loisach rivers.",
  },
  "d8-q2": {
    promptEn: "Name a university, college, or research institute in München, Oberbayern, or Augsburg",
    funFactEn: "München is the only city in Germany home to two Universities of Excellence: LMU and TUM.",
  },
  "d8-q3": {
    promptEn: "Name a town or village around Tegernsee or Schliersee",
    funFactEn: "Five independent municipalities share the shores of Tegernsee: Gmund, Tegernsee, Rottach-Egern, Kreuth, and Bad Wiessee.",
  },
  "d8-q4": {
    promptEn: "Name a Bavarian sausage or meat specialty",
    funFactEn: "Legend says München's Weißwurst was invented by accident on Shrove Sunday in 1857 right on Marienplatz.",
  },
  "d8-q5": {
    promptEn: "Name a traditional Bavarian card game or a Schafkopf card/term",
    funFactEn: "In Schafkopf, the four Ober cards (Eichel, Gras, Herz, Schellen) plus the four Unter cards and Herz are permanent trumps.",
  },
  "d8-q6": {
    promptEn: "Name a German football club with a notable rivalry with Bayern's teams",
    funFactEn: "The very first München derby between FC Bayern and TSV 1860 took place on September 21, 1902.",
  },
  "d8-q7": {
    promptEn: "Name a famous München or Bavarian figure from history, art, or science",
    funFactEn: "Born in München in 1895, composer Carl Orff wrote Carmina Burana based on medieval manuscripts found at Kloster Benediktbeuern.",
  },
  // Day 9
  "d9-q1": {
    promptEn: "Name a town or village in Chiemgau or Berchtesgadener Land",
    funFactEn: "Around 250 people live on Chiemsee's car-free Fraueninsel island.",
  },
  "d9-q2": {
    promptEn: "Name an island in a Bavarian lake (including Bodensee)",
    funFactEn: "Roseninsel (Rose Island) is Starnberger See's only island — where King Ludwig II often met Empress Sisi.",
  },
  "d9-q3": {
    promptEn: "Name a München tram line number, terminus, or major tram hub",
    funFactEn: "München's tram has run since 1876 (originally horse-drawn) — Line 19 still crosses the entire city from Pasing to Berg am Laim.",
  },
  "d9-q4": {
    promptEn: "Name a Bavarian bread, roll, or bakery classic",
    funFactEn: "An authentic Bavarian Brezn has a thick split belly and thin crispy arms — quite distinct from Schwaben pretzels.",
  },
  "d9-q5": {
    promptEn: "Name an instrument played in a Bavarian brass band or Stubenmusik group",
    funFactEn: "Traditional quiet “Stubenmusik” is played indoors around the hearth with zither, hammered dulcimer, harp, and guitar.",
  },
  "d9-q6": {
    promptEn: "Name a ski resort in the Bayerische Alpen",
    funFactEn: "Zugspitzplatt is Germany's only glacier ski area, often offering natural snow from November into May.",
  },
  "d9-q7": {
    promptEn: "Name a radio station, newspaper, or media outlet from Bayern",
    funFactEn: "Süddeutsche Zeitung published its first issue in München on October 6, 1945 — holding Bayern's very first post-war newspaper license.",
  },
  // Day 10
  "d10-q1": {
    promptEn: "Name a nature reserve, moorland, or national park in Südbayern",
    funFactEn: "The Murnauer Moos south of Staffelsee is the largest intact natural moorland in Central Europe.",
  },
  "d10-q2": {
    promptEn: "Name a major München cemetery, train station, or transport hub",
    funFactEn: "München Hauptbahnhof handles ~410,000 travellers daily, making it one of Germany's three busiest rail stations.",
  },
  "d10-q3": {
    promptEn: "Name a spa town starting with “Bad” in Südbayern",
    funFactEn: "Salt has been harvested in Bad Reichenhall for over 4,000 years — its 19th-century Alte Saline is an architectural gem.",
  },
  "d10-q4": {
    promptEn: "Name a Bavarian mineral water, soda, or cult alcohol-free drink",
    funFactEn: "Spezi was invented in the 1950s by Augsburg's Brauhaus Riegele — today Paulaner Spezi has cult status nationwide.",
  },
  "d10-q5": {
    promptEn: "Name a Bavarian dialect word for a person, body part, or mood",
    funFactEn: "Calling someone “a rechta Grantler” (a proper grump) is often almost affectionate in Bayern — prickly outside, warmhearted inside.",
  },
  "d10-q6": {
    promptEn: "Name a famous cycling route or long-distance hiking trail through Südbayern",
    funFactEn: "The 350 km Maximiliansweg traverses the entire Bayerische Alpen in 22 stages — from Bodensee all the way to Berchtesgaden.",
  },
  "d10-q7": {
    promptEn: "Name a famous cinema, nightclub, or concert venue in München",
    funFactEn: "München's Olympiahalle has hosted music history since 1972 — from Queen and the Rolling Stones to Nirvana's final ever concert in 1994.",
  },
  // Day 11
  "d11-q1": {
    promptEn: "Name a neighbourhood, landmark, or sight in Augsburg",
    funFactEn: "Augsburg's historic water-management system of canals, water towers, and Renaissance fountains became a UNESCO World Heritage site in 2019.",
  },
  "d11-q2": {
    promptEn: "Name a popular hike in München's Hausberge (Tölzer Land, Tegernsee, Schliersee, Kochel)",
    funFactEn: "Herzogstand above Walchensee was a favourite retreat of King Ludwig II, who built a royal hunting lodge near its summit.",
  },
  "d11-q3": {
    promptEn: "Name a suburban town directly bordering München",
    funFactEn: "Grünwald south of München is home to Bavaria Filmstadt, where classics like Das Boot and The NeverEnding Story were filmed.",
  },
  "d11-q4": {
    promptEn: "Name an ingredient or side on a classic Bavarian Brotzeit platter",
    funFactEn: "White radish (Radi) is traditionally spiral-cut, salted, and left to “weep” so it loses its harsh bite before serving.",
  },
  "d11-q5": {
    promptEn: "Name a classic Bavarian proverb or everyday saying",
    funFactEn: "“Mia san mia” (“We are who we are”) dates back to 19th-century Austro-Bavarian pride long before FC Bayern made it world-famous.",
  },
  "d11-q6": {
    promptEn: "Name a sport competed at the 1972 München Summer Olympics",
    funFactEn: "Canoe slalom made its Olympic debut in 1972 — not in München, but on Augsburg's purpose-built Eiskanal whitewater course.",
  },
  "d11-q7": {
    promptEn: "Name a classic souvenir from München, Oberbayern, or the Allgäu",
    funFactEn: "A traditional Bavarian Maß beer mug holds 1.069 litres to the rim — leaving room for a proper head of foam.",
  },
  // Day 12
  "d12-q1": {
    promptEn: "Name a town in Tölzer Land or along the Isar south of München",
    funFactEn: "Created in 1959 to protect München from flooding, the emerald Sylvensteinsee submerged the historic village of Fall.",
  },
  "d12-q2": {
    promptEn: "Name a popular family day-trip park, zoo, or adventure spot in Südbayern",
    funFactEn: "Glentleiten open-air museum above Kochelsee preserves over 60 historic Oberbayern farmhouses, mills, and Alpine huts.",
  },
  "d12-q3": {
    promptEn: "Name a historic München city gate, monument, or famous fountain",
    funFactEn: "Three of medieval München's four grand city gates still stand today: Isartor, Karlstor, and Sendlinger Tor.",
  },
  "d12-q4": {
    promptEn: "Name a fish from Bavarian lakes or rivers often found on menus",
    funFactEn: "Renke (known as Felchen at the Bodensee) is the signature freshly caught fish of Starnberger See, Ammersee, Tegernsee, and Chiemsee.",
  },
  "d12-q5": {
    promptEn: "Name a Bavarian dialect word for food, drinks, or the Wirtshaus",
    funFactEn: "A half-litre beer is simply called “a Hoibe” in Bavarian — ordering a “small beer” in München usually earns a cheeky smile.",
  },
  "d12-q6": {
    promptEn: "Name an outdoor summer sport popular around Bayern's lakes and Alps",
    funFactEn: "München's Eisbach wave at the edge of the Englischer Garten has been a world-famous river-surfing spot since 1972.",
  },
  "d12-q7": {
    promptEn: "Name a famous Bavarian cabaret artist or comedian",
    funFactEn: "Founded in Schwabing in 1956, the Lach- und Schießgesellschaft shaped German political cabaret for decades.",
  },
  // Day 13
  "d13-q1": {
    promptEn: "Name a major regional or long-distance train station in Südbayern (other than München Hbf)",
    funFactEn: "Rosenheim is southeastern Bayern's rail hub, linking lines toward Salzburg, Innsbruck, and the Mangfalltal.",
  },
  "d13-q2": {
    promptEn: "Name a mountain range in the Bayerische or neighbouring Northern Alps",
    funFactEn: "The Wettersteingebirge includes not only the Zugspitze, but also the iconic Alpspitze and dramatic Höllental valley.",
  },
  "d13-q3": {
    promptEn: "Name a well-known hospital or clinic in München",
    funFactEn: "Opened in 1974, Klinikum Großhadern is affectionately nicknamed “the Toaster” by München locals because of its bold brutalist silhouette.",
  },
  "d13-q4": {
    promptEn: "Name a classic Oktoberfest ride or fairground attraction",
    funFactEn: "The Teufelsrad (“Devil's Wheel”) has been spinning laughing Oktoberfest guests off its wooden turntable since 1910.",
  },
  "d13-q5": {
    promptEn: "Name an official public holiday or traditional Bavarian festive day (including Augsburg)",
    funFactEn: "Thanks to the Augsburger Hohes Friedensfest on August 8, Augsburg enjoys 14 public holidays a year — the most of any German city.",
  },
  "d13-q6": {
    promptEn: "Name a well-known running, marathon, or cycling event in Südbayern",
    funFactEn: "Both the München Marathon and Stadtlauf finish dramatically right inside the historic 1972 Olympiastadion.",
  },
  "d13-q7": {
    promptEn: "Name an artist of “Der Blaue Reiter” (München & Murnau / Blaues Land)",
    funFactEn: "From 1908 onward, Gabriele Münter and Wassily Kandinsky spent summers in Murnau — the intense Alpine light transformed modern art.",
  },
  // Day 14
  "d14-q1": {
    promptEn: "Name a region or holiday landscape in Südbayern",
    funFactEn: "The “Blaues Land” around Staffelsee and Murnau takes its name from the luminous blue mountain light painted by the Der Blaue Reiter artists.",
  },
  "d14-q2": {
    promptEn: "Name a 2,000 m+ mountain peak in the Bayerische Alpen",
    funFactEn: "Well over 100 peaks in the Bayerische Alpen top 2,000 metres — mostly in the Wetterstein, Karwendel, Allgäu, and Berchtesgadener Alpen.",
  },
  "d14-q3": {
    promptEn: "Name a popular München market, flea market, or shopping street",
    funFactEn: "The Viktualienmarkt moved from Marienplatz to its current home in 1807 when farmers' stalls outgrew the town square.",
  },
  "d14-q4": {
    promptEn: "Name a well-known café, pastry shop, or coffee roaster in München",
    funFactEn: "Café Luitpold (1888) was once a 20-hall grand palace — its palm garden still echoes München's golden coffeehouse era.",
  },
  "d14-q5": {
    promptEn: "Name a Bavarian mythical creature, legend, or folk hero",
    funFactEn: "Bayern's mythical Wolpertinger is said to roam deep Alpine woods with the body of a hare, duck wings, deer antlers, and fangs.",
  },
  "d14-q6": {
    promptEn: "Name a classic weekend hut-hiking or ski-touring area in Bayern",
    funFactEn: "Rotwand (1,884 m) above Spitzingsee is München's classic backyard ski tour — easily reachable by regional train.",
  },
  "d14-q7": {
    promptEn: "Name a regional train, transit system, or classic mode of transport in Südbayern",
    funFactEn: "The Bayerische Regiobahn (BRB) carries thousands of München hikers every weekend straight to Tegernsee, Schliersee, Bayrischzell, and Lenggries.",
  },
};
