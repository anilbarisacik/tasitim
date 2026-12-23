/* Taşıtım — Sıfır araç başlangıç fiyatları (Aralık 2026).
   Kaynak: markaların Aralık 2026 resmî fiyat listelerini aktaran haberler (her markanın kaynak bağlantısı aşağıda).
   Fiyatlar tavsiye edilen anahtar teslim başlangıç fiyatıdır; "kamp" varsa nakit kampanyalı başlangıç fiyatıdır.
   Her ay güncellenmelidir. Alanlar: [model, liste, kampanyalı|null, kasa, yakıt] */
'use strict';
T.NEWCARS_AT = '2026-12';
T.NEWCARS_SRC = {
  'Renault': 'https://www.webtekno.com/renault-aralik-2026-fiyat-listesi-h229720.html',
  'Fiat': 'https://www.webtekno.com/fiat-aralik-2026-fiyat-listesi-h229858.html',
  'Togg': 'https://www.cnbce.com/otomotiv/toggdan-yil-sonu-firsati-aralik-kampanyasinda-faizsiz-kredi-ve-yeni-fiyatlar-aciklandi-g43241',
  'Toyota': 'https://www.webtekno.com/toyota-aralik-2026-fiyat-listesi-h229723.html',
  'Volkswagen': 'https://www.webtekno.com/volkswagen-aralik-2026-fiyat-listesi-h230086.html',
  'Hyundai': 'https://www.webtekno.com/hyundai-aralik-2026-fiyat-listesi-h229855.html',
  'Peugeot': 'https://www.webtekno.com/peugeot-aralik-2026-fiyat-indirim-kredi-kampanya-h230207.html',
  'Opel': 'https://www.webtekno.com/opel-aralik-2026-fiyat-listesi-h229930.html',
  'Citroën': 'https://www.webtekno.com/citroen-aralik-2026-fiyat-listesi-h229997.html',
  'Dacia': 'https://www.webtekno.com/dacia-aralik-2026-fiyat-listesi-h229747.html',
  'Skoda': 'https://www.webtekno.com/skoda-aralik-2026-fiyat-listesi-h229973.html',
  'Ford': 'https://www.webtekno.com/ford-aralik-2026-fiyat-listesi-h230030.html',
  'Kia': 'https://www.webtekno.com/kia-aralik-2026-fiyat-listesi-h230047.html',
  'Nissan': 'https://www.webtekno.com/aralik-2026-nissan-fiyat-listesi-h229786.html',
  'Honda': 'https://www.webtekno.com/honda-aralik-2026-fiyat-indirim-kredi-kampanya-h230401.html',
  'BYD': 'https://www.webtekno.com/aralik-2026-byd-fiyat-listesi-h230000.html',
  'Chery': 'https://www.webtekno.com/chery-aralik-2026-fiyat-indirim-kredi-kampanya-h230410.html',
  'Omoda & Jaecoo': 'https://www.webtekno.com/aralik-2026-omoda-ve-jaecoo-fiyat-listesi-h229954.html',
  'MG': 'https://www.webtekno.com/mg-aralik-2026-fiyat-indirim-kredi-kampanya-h230533.html',
  'Suzuki': 'https://www.webtekno.com/suzuki-aralik-2026-fiyat-indirim-kredi-kampanya-h230536.html',
  'SEAT': 'https://www.webtekno.com/seat-aralik-2026-fiyat-listesi-h229814.html',
  'Cupra': 'https://www.webtekno.com/cupra-aralik-2026-fiyat-indirim-kredi-kampanya-h230407.html',
  'Tesla': 'https://webtekno.com/tesla-aralik-2026-fiyat-listesi-h230035.html',
  'Volvo': 'https://www.webtekno.com/volvo-aralik-2026-fiyat-listesi-h230029.html',
  'Lexus': 'https://www.webtekno.com/lexus-aralik-2026-fiyat-listesi-h230608.html',
  'Audi': 'https://www.webtekno.com/aralik-2026-audi-fiyat-listesi-h229735.html',
  'BMW': 'https://www.webtekno.com/bmw-aralik-2026-fiyat-listesi-h229807.html',
  'Mercedes-Benz': 'https://www.webtekno.com/mercedes-benz-aralik-2026-fiyat-listesi-h229984.html'
};
T.NEWCARS = {
  'Renault': [['Yeni Clio', 1830000, null, 'Hatchback', 'Benzin'], ['R5 E-Tech', 2101000, null, 'Hatchback', 'Elektrik'], ['Captur', 2325000, null, 'SUV', 'Hibrit'], ['Duster', 1865000, null, 'SUV', 'Benzin'], ['Megane E-Tech', 2386000, null, 'SUV', 'Elektrik'], ['Megane Sedan', 1841000, null, 'Sedan', 'Benzin'], ['Boreal', 2379000, 2269000, 'SUV', 'Benzin'], ['Austral', 2900000, null, 'SUV', 'Hibrit'], ['Scenic E-Tech', 3490000, null, 'SUV', 'Elektrik'], ['Rafale', 4050000, null, 'SUV', 'Hibrit']],
  'Fiat': [['Egea Sedan', 1499900, null, 'Sedan', 'Dizel'], ['Fastback', 1699000, 1499000, 'SUV', 'Benzin'], ['Grizzly', 1799000, 1599000, 'SUV', 'Benzin'], ['Egea Cross', 1990900, 1890900, 'SUV', 'Dizel'], ['Grande Panda Elektrikli', 1609900, null, 'SUV', 'Elektrik'], ['500e', 2379900, null, 'Hatchback', 'Elektrik'], ['Topolino', 629900, 579900, 'Mikro', 'Elektrik'], ['600', 1989900, 1854900, 'SUV', 'Hibrit']],
  'Togg': [['T10X', 1909048, null, 'SUV', 'Elektrik'], ['T10F', 1884980, null, 'Sedan', 'Elektrik']],
  'Toyota': [['Corolla', 2545500, 1973500, 'Sedan', 'Benzin'], ['Yaris Hybrid', 2555000, 2108500, 'Hatchback', 'Hibrit'], ['C-HR Hybrid', 2867000, 2290000, 'SUV', 'Hibrit'], ['Corolla Hatchback Hybrid', 2968000, 2328000, 'Hatchback', 'Hibrit'], ['Corolla Hybrid', 2976000, null, 'Sedan', 'Hibrit'], ['Yaris Cross Hybrid', 2935000, 2545000, 'SUV', 'Hibrit'], ['Corolla Cross Hybrid', 3422000, 2907500, 'SUV', 'Hibrit'], ['Land Cruiser Prado', 17550000, 12490000, 'SUV', 'Dizel']],
  'Volkswagen': [['Taigo', 2292100, null, 'SUV', 'Benzin'], ['T-Cross', 2541100, null, 'SUV', 'Benzin'], ['Golf', 2390100, null, 'Hatchback', 'Benzin'], ['Yeni T-Roc', 2916100, null, 'SUV', 'Benzin'], ['Tiguan', 3600100, null, 'SUV', 'Benzin'], ['Tayron', 4083100, null, 'SUV', 'Benzin'], ['Passat', 4010100, null, 'Station Wagon', 'Benzin'], ['ID.4', 3126250, null, 'SUV', 'Elektrik'], ['Golf GTI', 5936100, null, 'Hatchback', 'Benzin'], ['Golf R', 7462100, null, 'Hatchback', 'Benzin']],
  'Hyundai': [['i20', 1582000, 1575000, 'Hatchback', 'Benzin'], ['i30', 2120000, 1999000, 'Hatchback', 'Benzin'], ['Bayon', 1672000, 1645000, 'SUV', 'Benzin'], ['Kona', 2385000, null, 'SUV', 'Hibrit'], ['Tucson', 2552935, 2349000, 'SUV', 'Benzin'], ['Inster', 1670000, 1520000, 'SUV', 'Elektrik'], ['Kona Elektrik', 2479000, 2349000, 'SUV', 'Elektrik'], ['IONIQ 5', 3350000, null, 'SUV', 'Elektrik'], ['IONIQ 3', 1799000, null, 'Hatchback', 'Elektrik'], ['Yeni IONIQ 6', 3246000, 3243000, 'Sedan', 'Elektrik'], ['IONIQ 9', 6040000, null, 'SUV', 'Elektrik']],
  'Peugeot': [['E-208', 2080000, null, 'Hatchback', 'Elektrik'], ['308', 2360000, null, 'Hatchback', 'Dizel'], ['2008', 2353000, null, 'SUV', 'Hibrit'], ['E-2008', 2245000, null, 'SUV', 'Elektrik'], ['Yeni 408', 2685000, null, 'Sedan', 'Hibrit'], ['3008', 2967000, 2755000, 'SUV', 'Hibrit'], ['E-3008', 3486500, null, 'SUV', 'Elektrik'], ['5008', 3426000, null, 'SUV', 'Hibrit'], ['E-5008', 3734000, null, 'SUV', 'Elektrik']],
  'Opel': [['Corsa', 1535000, null, 'Hatchback', 'Benzin'], ['Corsa Elektrik', 1890000, null, 'Hatchback', 'Elektrik'], ['Frontera', 2190000, 1976000, 'SUV', 'Hibrit'], ['Frontera Elektrik', 1935000, null, 'SUV', 'Elektrik'], ['Mokka', 1990000, 1770000, 'SUV', 'Benzin'], ['Mokka GSE', 3570000, 2890000, 'SUV', 'Elektrik'], ['Yeni Astra', 2350000, 2090000, 'Hatchback', 'Benzin'], ['Grandland Hybrid', 2875000, 2600000, 'SUV', 'Hibrit'], ['Grandland Elektrik', 2485000, null, 'SUV', 'Elektrik']],
  'Citroën': [['C5 Aircross Hybrid', 2865000, 2399000, 'SUV', 'Hibrit'], ['e-C4 X', 2340000, 2150000, 'Sedan', 'Elektrik'], ['C4 X Hybrid', 2295000, 2140000, 'Sedan', 'Hibrit'], ['e-C4', 2375000, 2150000, 'Hatchback', 'Elektrik'], ['C4 Hybrid', 2295000, 2140000, 'Hatchback', 'Hibrit'], ['C3 Aircross Hybrid', 2280000, null, 'SUV', 'Hibrit'], ['e-C3', 1740000, 1620000, 'Hatchback', 'Elektrik'], ['Ami', 605000, 575000, 'Mikro', 'Elektrik']],
  'Dacia': [['Yeni Logan', 1470000, 1328000, 'Sedan', 'Benzin'], ['Yeni Sandero', 1460000, 1390000, 'Hatchback', 'Benzin'], ['Yeni Sandero Stepway', 1806000, 1630000, 'Hatchback', 'LPG & Benzin'], ['Yeni Jogger', 1650000, 1550000, 'MPV', 'Benzin'], ['Striker', 2199000, 1999000, 'SUV', 'Hibrit']],
  'Skoda': [['Fabia', 2010900, 1840500, 'Hatchback', 'Benzin'], ['Scala', 2055900, null, 'Hatchback', 'Benzin'], ['Octavia', 2780900, null, 'Sedan', 'Benzin'], ['Superb', 3775900, null, 'Sedan', 'Benzin'], ['Kamiq', 2150900, 1963700, 'SUV', 'Benzin'], ['Karoq', 3320900, null, 'SUV', 'Benzin'], ['Kodiaq', 4050900, null, 'SUV', 'Benzin'], ['Yeni Elroq', 3315900, 2482400, 'SUV', 'Elektrik'], ['Yeni Enyaq', 4100900, null, 'SUV', 'Elektrik'], ['Yeni Enyaq Coupe', 4200900, null, 'SUV', 'Elektrik']],
  'Ford': [['Puma', 1998700, null, 'SUV', 'Hibrit'], ['Puma Gen-E', 2076000, null, 'SUV', 'Elektrik'], ['Explorer', 2094100, null, 'SUV', 'Elektrik'], ['Capri', 2431700, null, 'SUV', 'Elektrik'], ['Kuga', 2535600, null, 'SUV', 'Benzin']],
  'Kia': [['Picanto', 1460000, null, 'Hatchback', 'Benzin'], ['EV2', 1819000, 1749000, 'SUV', 'Elektrik'], ['Stonic', 1960000, 1830000, 'SUV', 'Benzin'], ['XCeed', 2099000, null, 'Hatchback', 'Hibrit'], ['Sportage', 2249000, 2139000, 'SUV', 'Benzin'], ['Niro EV', 2299000, null, 'SUV', 'Elektrik'], ['EV3', 2450000, null, 'SUV', 'Elektrik'], ['Seltos', 2549000, 2249000, 'SUV', 'Benzin'], ['EV6', 3790000, null, 'SUV', 'Elektrik'], ['Sorento', 5980000, 5780000, 'SUV', 'Hibrit'], ['EV9', 6540000, 6390000, 'SUV', 'Elektrik']],
  'Nissan': [['Juke', 2351600, 1999000, 'SUV', 'Benzin'], ['Qashqai', 2855800, 2269000, 'SUV', 'Hibrit'], ['Qashqai e-POWER', 4542800, 3996600, 'SUV', 'Hibrit'], ['X-Trail', 5098300, 4350000, 'SUV', 'Hibrit']],
  'Honda': [['Jazz e:HEV', 2665000, null, 'Hatchback', 'Hibrit'], ['HR-V e:HEV', 2820000, 2389000, 'SUV', 'Hibrit'], ['ZR-V e:HEV', 5530000, null, 'SUV', 'Hibrit'], ['Prelude e:HEV', 5770000, null, 'Coupe', 'Hibrit'], ['CR-V e:HEV', 6345000, null, 'SUV', 'Hibrit']],
  'BYD': [['Seal', 4077000, 3772000, 'Sedan', 'Elektrik'], ['Tang', 5418000, null, 'SUV', 'Elektrik']],
  'Chery': [['Tiggo 7', 2180000, 1999900, 'SUV', 'Benzin'], ['Tiggo 8', 2850000, null, 'SUV', 'Benzin']],
  'Omoda & Jaecoo': [['Omoda 5', 2015000, null, 'SUV', 'Benzin'], ['Omoda 7', 2800000, null, 'SUV', 'Hibrit'], ['Jaecoo 7', 2350000, null, 'SUV', 'Benzin']],
  'MG': [['ZS Hybrid+', 2610000, 2385000, 'SUV', 'Hibrit'], ['HS', 2565000, 2385000, 'SUV', 'Benzin'], ['HS Hybrid+', 3295000, 3145000, 'SUV', 'Hibrit'], ['MG7', 3110000, 2910000, 'Sedan', 'Benzin']],
  'Suzuki': [['Swift Hibrit', 2079000, null, 'Hatchback', 'Hibrit'], ['Vitara Hibrit', 2178000, 2133000, 'SUV', 'Hibrit'], ['S-Cross Hibrit', 2365000, 2235000, 'SUV', 'Hibrit']],
  'SEAT': [['Yeni Ibiza', 1985100, null, 'Hatchback', 'Benzin'], ['Yeni Arona', 2050100, null, 'SUV', 'Benzin'], ['Leon', 2560100, null, 'Hatchback', 'Benzin'], ['Ateca', 2665100, null, 'SUV', 'Benzin']],
  'Cupra': [['Leon', 2755100, null, 'Hatchback', 'Hibrit'], ['Formentor', 2860100, null, 'SUV', 'Hibrit'], ['Terramar', 3470100, null, 'SUV', 'Hibrit']],
  'Tesla': [['Model Y', 3229332, null, 'SUV', 'Elektrik']],
  'Volvo': [['EX30', 2472390, null, 'SUV', 'Elektrik'], ['EC40', 4396184, null, 'SUV', 'Elektrik'], ['EX40', 4609229, null, 'SUV', 'Elektrik'], ['V60', 5937559, null, 'Station Wagon', 'Hibrit'], ['ES90', 7027440, null, 'Sedan', 'Elektrik'], ['XC60 Mild Hybrid', 7271014, null, 'SUV', 'Hibrit'], ['XC60 Plug-in Hybrid', 7944934, null, 'SUV', 'Hibrit'], ['XC90 Mild Hybrid', 11102054, null, 'SUV', 'Hibrit'], ['XC90 Plug-in Hybrid', 12331310, null, 'SUV', 'Hibrit']],
  'Lexus': [['LBX Hybrid', 3220000, null, 'SUV', 'Hibrit'], ['NX Hybrid', 8700000, null, 'SUV', 'Hibrit']],
  'Audi': [['A3', 3614616, null, 'Hatchback', 'Benzin'], ['Yeni A3', 4416144, null, 'Hatchback', 'Benzin'], ['Yeni Q3', 5985624, null, 'SUV', 'Benzin'], ['Yeni Q4 e-tron', 4832764, null, 'SUV', 'Elektrik'], ['Yeni A5', 8901073, null, 'Sedan', 'Benzin'], ['A6 e-tron', 8342060, null, 'Sedan', 'Elektrik'], ['Q6 e-tron', 9340519, null, 'SUV', 'Elektrik'], ['Yeni Q5', 10267673, null, 'SUV', 'Benzin'], ['Q7', 11589334, null, 'SUV', 'Benzin'], ['Yeni e-tron GT', 12137866, null, 'Sedan', 'Elektrik'], ['Yeni A6', 13503428, null, 'Sedan', 'Benzin'], ['Yeni Q7', 16523331, null, 'SUV', 'Benzin'], ['Q8', 17697910, null, 'SUV', 'Benzin'], ['A8', 24459306, null, 'Sedan', 'Benzin']],
  'BMW': [['1 Serisi', 4079500, null, 'Hatchback', 'Benzin'], ['iX1', 4304800, null, 'SUV', 'Elektrik'], ['2 Serisi Gran Coupé', 4329700, null, 'Sedan', 'Benzin'], ['2 Serisi Active Tourer', 4514200, null, 'MPV', 'Benzin'], ['iX2', 4747900, null, 'SUV', 'Elektrik'], ['X1', 4903700, null, 'SUV', 'Benzin'], ['i4', 5688000, null, 'Sedan', 'Elektrik'], ['X2', 5862200, null, 'SUV', 'Benzin'], ['3 Serisi Sedan', 5886300, null, 'Sedan', 'Benzin'], ['iX3', 6819500, null, 'SUV', 'Elektrik'], ['4 Serisi Gran Coupé', 6862000, null, 'Sedan', 'Benzin'], ['4 Serisi Coupé', 7274400, null, 'Coupe', 'Benzin'], ['X3', 7388800, null, 'SUV', 'Benzin'], ['i5', 7921300, null, 'Sedan', 'Elektrik'], ['5 Serisi Sedan', 9385500, null, 'Sedan', 'Benzin'], ['4 Serisi Cabrio', 10550700, null, 'Cabrio', 'Benzin']],
  'Mercedes-Benz': [['A-Serisi', 3420500, null, 'Hatchback', 'Benzin'], ['CLA', 4449000, null, 'Sedan', 'Elektrik'], ['GLA', 4555000, null, 'SUV', 'Elektrik'], ['GLB', 4661000, null, 'SUV', 'Elektrik'], ['CLA Shooting Brake', 5017000, null, 'Station Wagon', 'Benzin'], ['GLC', 5863000, null, 'SUV', 'Elektrik'], ['C-Serisi All-Terrain', 6183000, null, 'Station Wagon', 'Benzin'], ['EQE', 6292000, null, 'Sedan', 'Elektrik'], ['C-Serisi', 6360000, null, 'Sedan', 'Elektrik'], ['GLC Coupé', 7637000, null, 'SUV', 'Benzin'], ['E-Serisi', 8689000, null, 'Sedan', 'Benzin'], ['CLE Coupé', 8897500, null, 'Coupe', 'Benzin'], ['CLE Cabriolet', 9976000, null, 'Cabrio', 'Benzin'], ['EQS', 11845000, null, 'Sedan', 'Elektrik'], ['GLE', 14281000, null, 'SUV', 'Dizel'], ['GLE Coupé', 14784000, null, 'SUV', 'Dizel'], ['G-Serisi', 15715000, null, 'SUV', 'Elektrik'], ['GLS', 22606000, null, 'SUV', 'Dizel'], ['S-Serisi', 24259000, null, 'Sedan', 'Dizel']]
};
T.newCars = () => Object.entries(T.NEWCARS).flatMap(([brand, list]) => list.map(([model, list_, camp, body, fuel]) => ({ brand, model, list: list_, camp, price: camp || list_, body, fuel, src: T.NEWCARS_SRC[brand] })));
