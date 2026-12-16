MŪSŲ MAŽAS PASAULIS ♥

KAS VIDUJE?
- index.html – pagrindinis puslapis
- istorija.html – kartu praleistų dienų skaičiuoklė, sukaktis ir svarbių įvykių sąrašas
- laikrodis.html – meilės laikrodis, susitikimų atgalinis laikas ir skaitikliai, suderinamumo žaidimas, streak, pirmosios datos, atstumas, laiko juostos ir rankinis orų palyginimas
- akimirkos.html – asmeninis prisiminimų dienoraštis
- laiskas.html – laiško kūrimas, juodraščio saugojimas, kopijavimas ir TXT atsisiuntimas
- mintys.html – mintys, mėgstamiausios frazės, pasimatymų idėjos ir klausimai pokalbiui
- apie.html – meilės rūšys
- style.css / script.js – dizainas ir funkcijos
- manifest.webmanifest / sw.js / icon.svg / icon-192.png / icon-512.png – įdiegimas ir veikimas neprisijungus

GREITAS NAUDOJIMAS
1. Išarchyvuokite ZIP į kompiuterį ar telefoną.
2. Atidarykite index.html naršyklėje. Pagrindinės funkcijos veikia ir be interneto.
3. Pradžios datą įrašykite skiltyje „Mūsų istorija“ arba „Meilės laikrodis“ – tikslų laiką nustatykite laikrodžio puslapyje.
4. „Meilės laikrodyje“ suveskite suplanuoto susitikimo laiką, pirmųjų kartų datas, atstumą, laiko juostas ir atsakymus į žaidimą.
5. Po susitikimo paspauskite „Susitikome!“, o žinučių ir širdelių skaitiklius pildykite rankiniu būdu.

ĮDIEGIMAS KAIP PROGRAMĖLĖ IR PILNAS PUSLAPIŲ TALPYKLINIMAS
Service Worker naršyklėse veikia per HTTPS arba localhost, bet ne atidarius failą tiesiogiai (file://).
Kompiuteryje, kuriame įdiegtas Python:
1. Atidarykite terminalą šiame išarchyvuotame aplanke.
2. Paleiskite: python -m http.server 8000
3. Naršyklėje atidarykite: http://localhost:8000
4. Palaukite, kol puslapis bus užkrautas, tada galite atsijungti nuo interneto – svetainė bus talpykloje.
5. Palaikomoje naršyklėje pasirinkite „Install app“ / „Įdiegti programą“ (jei mygtukas pasirodo, galite spausti ir svetainėje).
6. iPhone Safari naršyklėje naudokite „Share“ → „Add to Home Screen“.

PRIVATUMAS IR DUOMENYS
Datos, prisiminimai, temos pasirinkimas, mėgstamos mintys ir laiško juodraštis saugomi naršyklės localStorage šiame įrenginyje. Jie automatiškai nesinchronizuojami tarp įrenginių ir gali būti prarasti išvalius naršyklės duomenis. Nenaudojami išoriniai šriftai, CDN ar interneto API.

PAPILDOMŲ FUNKCIJŲ APRIBOJIMAI
- Visa informacija saugoma tik toje naršyklėje/įrenginyje, kuriame ją įvedėte. Automatinio sinchronizavimo tarp dviejų telefonų nėra.
- Atstumas įvedamas apytiksliai rankiniu būdu; svetainė neseka GPS vietos.
- Orų būsenas pasirenkate rankiniu būdu, nes automatinė orų prognozė reikalautų interneto. Laiko juostų laikrodžiai veikia ir neprisijungus.
- Žinučių ir širdelių skaitikliai nėra prijungti prie SMS, „iMessage“ ar kitų pokalbių programėlių – juos pildote patys.
- Suderinamumo procentas yra tik žaidimas pagal vienodus atsakymus, ne psichologinis ar mokslinis įvertinimas.


NAUJOS FUNKCIJOS v3:
- Redaguoti svetainę: redaguoti.html. Keiskite vardus, pavadinimą, tekstus, spalvas, datas ir skaitiklius.
- Susitikimų skaitiklis palaiko labai didelius skaičius ir begalybės (∞) rodymo režimą.
- Pridėtas interaktyvus skaičių žaidimų puslapis: širdelių rinkimas, skaičiaus spėjimas ir dienos skaičius.
- Redagavimo puslapyje galima eksportuoti / importuoti visų vietinių duomenų JSON atsarginę kopiją.
- Visos naujos funkcijos veikia be išorinio interneto ryšio.
