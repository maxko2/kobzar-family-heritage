import type { Lang, SourceLink } from '../types/tree';

export const DYN_IDS = [
  'kobzar_roots',
  'lithuania_roots',
  'bykhov_shchedrin_roots',
  'erenburg_shchedrin_roots',
  'malamud_roots'
] as const;

export const DYN_COLORS = [
  'var(--c-kobzar)',
  'var(--c-lithuania)',
  'var(--c-shub)',
  '#c084fc',
  'var(--c-malamud)'
] as const;

export const LEDGER_1942_TITLES: Record<Lang, [string, string[]]> = {
  he: [
    '📜 תעתיק מיקרופילם הפינוי מ-1942 (GARF A-327-2-159 · יד ושם תיק JM/21952 · דף 8, משפחה 53)',
    ['שורה', 'שם במקור הרוסי', 'זיהוי בעץ', 'קרבה', 'לידה', 'בקרים לפני המלחמה', 'בפינוי (קרסנודאר 1942)', 'תיק']
  ],
  ru: [
    '📜 Архивный список эвакуации 1942 г. (ГАРФ A-327-2-159 · Яд Вашем JM/21952 · лист 8, семья №53)',
    ['Строка', 'ФИО в оригинале', 'Кто на древе', 'Родство', 'Год', 'До эвакуации (Крым)', 'В эвакуации (Краснодар, 1942)', 'Яд Вашем']
  ],
  en: [
    '📜 1942 WWII Evacuation Ledger Scan (GARF A-327-2-159 · Yad Vashem JM/21952 · Sheet 8, Family #53)',
    ['Row', 'Original Russian Name', 'Tree Identity', 'Relation', 'Birth', 'Pre-War (Crimea)', 'In Evacuation (Krasnodar 1942)', 'Record']
  ]
};

export interface Ledger1942Row {
  row: string;
  original: string;
  nodeId: string;
  relation: string;
  birth: string;
  preWar: string;
  evac: string;
  yvId: string;
  highlight: boolean;
}

export const LEDGER_1942_ROWS: Ledger1942Row[] = [
  { row: '135', original: 'Шуб Серафима Шаевна', nodeId: 'sara_shub', relation: 'глава / Head', birth: '1903 ✨', preWar: 'к-з Молотова (Найлебен)', evac: 'к-з II пятилетки', yvId: '7050276', highlight: false },
  { row: '136', original: 'Шуб Александр Изральев', nodeId: 'aleksei_shub_1926', relation: 'сын / Son', birth: '1926 ✨', preWar: 'Феодосия, Шк. 5 кл.', evac: 'к-з II пятилетки', yvId: '7050291', highlight: true },
  { row: '137', original: 'Шуб Тоня Изральевна', nodeId: 'bronya_shub', relation: 'дочь / Daughter', birth: '1928', preWar: 'Школа 3 кл.', evac: 'учащаяся', yvId: '7050304', highlight: false },
  { row: '138', original: 'Шуб Борис Изральевич', nodeId: 'boris_shub', relation: 'сын / Son', birth: '1930', preWar: 'Школа 3 кл.', evac: 'учащийся', yvId: '7050322', highlight: false },
  { row: '139', original: 'Шуб Ольга Изральевна', nodeId: 'olga_shub', relation: 'дочь / Daughter', birth: '1935', preWar: 'иждивенка', evac: 'иждивенка', yvId: '7050330', highlight: false },
  { row: '140', original: 'Шуб Марк Изральевич', nodeId: 'mikhail_shub', relation: 'сын / Son', birth: '1939', preWar: 'иждивенец', evac: 'иждивенец', yvId: '7050335', highlight: false },
  { row: '141', original: 'Шуб Хая Цалеровна', nodeId: 'khaya_shub', relation: 'бабушка / Grandma', birth: '1865 ✨', preWar: 'к-з Молотова (77 лет)', evac: 'иждивенка', yvId: '7050340', highlight: true }
];

export const TIMELINE_ITEMS: Record<Lang, [string, string, string][]> = {
  he: [
    ['1649–1756', 'פנקסי הקוזאקים הזפורוז\'ים', 'נושאי השם קובזר (ואסיל, פיודור, יאצקו, איסקו ולסקו קובזר) מתועדים במרשמים הצבאיים ובגילדות הפייטנים.'],
    ['~1835–1860', 'בצלאל, ציל מלמוד וייסוד מושבת שצ\'דרין (1842)', 'לידת אבותינו הקדומים בצלאל (צאלר, אבי חיה שוב) וציל/צילי מלמוד (אבי מויסיי צילייביץ\' מז\'בוקריץ\'); ב-1842 מייסד ה\'צמח צדק\' את שצ\'דרין.'],
    ['1861–1865', 'פנקס סטארי ביחוב ולידת חיה שוב', 'משפחת שוב מתועדת בפנקס 1861 בביחוב (НИАБ 2151-1-82); ב-1865 נולדת חיה בת בצלאל — אמו של ישראל שוב.'],
    ['1897–1918', 'ז\'בוקריץ\', שנדרובקה, ישראל שוב (1899) ושרה ארנבורג (1903)', 'מויסיי צילייביץ\' ומילה מלמוד בז\'בוקריץ\' (בניהם גריגורי 1911, שיקה 1915, אברם 1918) ופאבל רדצסקי; ישראל שוב נולד בסטארי ביחוב ונישא בשצ\'דרין לשרה בת שייע וחיה גיטה ארנבורג (לבית מכטין; 8–9 אחים, בהם לייב ~1884, נחום 1899 ואח/ות שהיגרו לפילדלפיה ב-1912).'],
    ['1926–1939', 'מושבות קרים (ניילבן ופריילבן), ילדי שוב ולידת סבא ולנטין (1937)', 'אלכסיי (1926), ברוניה (1928), בוריס (1930), אולגה בשצ\'דרין (12.9.1935), ולנטין מלמוד בפריילבן (1937) ומיטה / מאיר / מארק / מיכאל (1939).'],
    ['1941–1948', 'גיוס 18.8.1941, גטו שצ\'דרין, קרבות קובאן, הפינוי והשורדים', 'ישראל שוב וגריגורי מלמוד (סטרשינה מפקד תותח, דיוו\' 351, נפל 14.9.1943 בקובאן) גויסו באותו יום 18.8.1941! אחי שרה לייב ונחום ארנבורג ומשפחותיהם נרצחו בגטו שצ\'דרין ב-8.3.1942; אחי גריגורי שיקה (1915) ואברם (1918) נעדרו ב-1944; מויסיי צילייביץ\' שרד בז\'בוקריץ\' (1948), ואתי מלמוד (קולחוז פובדה) ושרה שוב (קולחוז מולוטוב, עם חיה בת ה-77 ו-5 ילדיה) חיו אחרי המלחמה באותה מועצה כפרית (Клиновский с/с)!'],
    ['1956–1984', 'היישוב גר"ס בסימפרופול', 'סבתא לנה (מליטא) וסבא אלכסנדר קובזר, וסבא ולנטין וסבתא אולגה בגר"ס (אינה 1970, ותיק העבודה 1984).'],
    ['1992–2026', 'העלייה לישראל (קיץ 1999) והדור הצעיר', 'ולנטין, אולגה, אינה, יוליה (1992) ומקסים (1997) עולים לישראל בקיץ 1999 (כנראה אוגוסט); דור 7 נולד בישראל – עידן (2022) וליאן (ינואר 2026).']
  ],
  ru: [
    ['1649–1756', 'Реестры Войска Запорожского', 'Казаки с фамилией Кобзарь зафиксированы в полках 1649 г. и куренях Сечи 1756 г.'],
    ['~1835–1860', 'Бецалель, Циль Маламуд и основание Щедрина (1842)', 'Рождение предков Бецалеля (отца Хаи Шуб) и Циля Маламуда (отца Моисея Цильевича из Жабокрича); в 1842 г. основана колония Щедрин.'],
    ['1861–1865', 'Податная тетрадь Быхова и рождение Хаи Шуб', 'Семья Шуб в списке Старого Быхова 1861 г. (НИАБ 2151-1-82); в 1865 г. рождается Хая Цалеровна Шуб — мать Израиля Шуба.'],
    ['1897–1918', 'Жабокрич, Шендеровка, Израиль Шуб (1899) и Сара Эренбург (1903)', 'Моисей Цильевич и Мила Маламуд в Жабокриче (сыновья Григорий 1911, Шика 1915, Абрам 1918) и Павел Радецкий; Израиль Шуб рождается в Старом Быхове и женится на Саре, дочери Шаи и Хаи Гиты Эренбург (урожд. Махтин; 8–9 братьев и сестёр, включая Лейба ~1884, Нахума 1899 и эмиграцию в США в 1912 г.).'],
    ['1926–1939', 'Колонии Крыма (Найлебен и Фрайлебен), дети Шуб и Валентин (1937)', 'Алексей (1926), Броня (1928), Борис (1930), Ольга в Щедрине (12.09.1935), Валентин Маламуд во Фрайлебене (1937), Митя / Меир / Марк / Михаил (1939).'],
    ['1941–1948', 'Призыв 18.08.1941, гетто Щедрина, Кубань и эвакуация', 'Израиль Шуб и Григорий Маламуд (старшина, ком. орудия 351 сд, погиб 14.09.1943 на Кубани) призваны в ОДИН ДЕНЬ 18.08.1941! Братья Сары Лейба и Нахум Эренбург с семьями погибли в гетто Щедрина 8.03.1942; братья Григория Шика (1915) и Абрам (1918) пропали в 1944 г.; Моисей Цильевич выжил в с. Жабокрич (1948), а Этя Маламуд (к-з Победа) и Сара Шуб (к-з Молотова, спасшая 77-летнюю Хаю и 5 детей) жили после войны в одном Клиновском сельсовете!'],
    ['1956–1984', 'Симферополь и посёлок ГРЭС', 'Бабушка Лена (из Литвы) и дедушка Александр Кобзарь, а также Валентин и Ольга Маламуд в ГРЭСе (Инна 1970, «Ветеран труда» 1984).'],
    ['1992–2026', 'Репатриация в Израиль (лето 1999) и 7-е поколение', 'Валентин, Ольга, Инна, Юлия (1992) и Максим (1997) репатриируются летом 1999 г. (вероятно, в августе); в Израиле рождаются Идан (2022) и Лиан (январь 2026).']
  ],
  en: [
    ['1649–1756', 'Zaporozhian Cossack Registers', 'Kobzar ancestors documented in the 1649 Host Register and 1756 Sich Register.'],
    ['~1835–1860', 'Betzalel, Tsil Malamud & Founding of Shchedrin (1842)', 'Birth of 3rd-great-grandfathers Betzalel (father of Khaya Shub) and Tsil Malamud (father of Moisey Tsilyevich of Zhabokrich); Tzemach Tzedek establishes Shchedrin (1842).'],
    ['1861–1865', 'Stary Bykhov Tax Roll & Khaya Shub', 'Shub recorded in 1861 Bykhov tax roll (NIAB 2151-1-82); Khaya Tsalerovna Shub born in 1865—mother of Israel Shub.'],
    ['1897–1918', 'Zhabokrich, Shenderovka, Israel Shub (1899) & Sara Erenburg (1903)', 'Moisey Tsilyevich & Mila Malamud in Zhabokrich (sons Grigory 1911, Shika 1915, Abram 1918) and Pavel Radetsky; Israel Shub born in Stary Bykhov and marries Sara, daughter of Shaya & Khaya Gita Erenburg (née Machtin; 8–9 siblings including Leyb ~1884, Nakhum 1899 & 1912 Philadelphia emigrants).'],
    ['1926–1939', 'Crimean Colonies (Nayleben & Frayleben), Shub Kids & Valentin (1937)', 'Aleksei (1926), Bronya (1928), Boris (1930), Olga in Shchedrin (1935), Valentin Malamud in Frayleben (1937), Mitya / Meir / Mark / Mikhail (1939).'],
    ['1941–1948', '18 Aug 1941 Draft, Shchedrin Ghetto, Kuban Front & Evacuation', 'Israel Shub and Grigory Malamud (Master Sgt. Gun Cmdr, 351st Div., KIA 14 Sep 1943 in Kuban) were drafted on the EXACT same day 18 Aug 1941! Sara\'s brothers Leyba & Nakhum Erenburg and their families were murdered in Shchedrin ghetto on Mar 8, 1942; Grigory\'s brothers Shika (1915) & Abram (1918) went MIA in 1944; father Moisey Tsilyevich survived in Zhabokrich (1948), while Eti Malamud (Kolkhoz Pobeda) and Sara Shub (Kolkhoz Molotova, saving 77-year-old Khaya & 5 kids) lived postwar in the exact same Klinovskiy village council!'],
    ['1956–1984', 'Simferopol & Gresovskiy (GRES)', 'Grandma Lena (from Lithuania) & Grandpa Alexander Kobzar; Valentin & Olga in GRES (Inna 1970, Labor Medal 1984).'],
    ['1992–2026', 'Aliyah to Israel (Summer 1999) & 7th Generation', 'Valentin, Olga, Ina, Yulia (1992) & Maxim (1997) arrive in Israel in Summer 1999 (likely August); Idan (2022) & Lian (Jan 2026) born in Israel.']
  ]
};

export const DNA_INFO: Record<Lang, { title: string; desc: string; bars: [string, number, string][] }> = {
  he: {
    title: '🧬 אימות DNA אוטוזומלי של 4 השושלות (MyHeritage DNA v2.5 · דור 6)',
    desc: 'בדיקת ה-DNA מאשרת במדויק את 4 ענפי הסבים והסבתות: 51.9% יהודי אשכנזי (100% מענפי מלמוד ושוב) ו-48.1% מזרח-אירופאי, בלטי ובלקני (מענפי קובזר ולנה מליטא — מוכיח שמוצאה של לנה הוא ליטאי-בלטי אתני ולא יהודי-ליטאי, ומרמז על שורשי קובזר בדרום/מערב אוקראינה או קרים).',
    bars: [
      ['יהודי אשכנזי — מזרח אירופה (מלמוד + שוב)', 45.4, '#38bdf8'],
      ['מזרח אירופאי (קובזר + לנה)', 28.7, '#f59e0b'],
      ['בלטי (לנה קובזר — ליטא האתנית)', 14.0, '#10b981'],
      ['יהודי אשכנזי — מרכז אירופה (מלמוד + שוב)', 6.5, '#a78bfa'],
      ['בלקני (דרום/מערב אוקראינה או קרים — קובזר)', 5.4, '#fb7185']
    ]
  },
  ru: {
    title: '🧬 ДНК-подтверждение 4 ветвей рода (MyHeritage DNA v2.5 · 6-е поколение)',
    desc: 'Анализ ДНК точно подтверждает происхождение 4 дедушек и бабушек: 51,9% евреи-ашкеназы (линии Маламуд и Шуб) и 48,1% Восточная Европа, Балтия и Балканы (ветви Кобзарь и Елены из Литвы — доказывает этническое балтийское/литовское происхождение Лены и указывает на юг/запад Украины или Крым по линии Кобзарь).',
    bars: [
      ['Евреи-ашкеназы — Восточная Европа (Маламуд + Шуб)', 45.4, '#38bdf8'],
      ['Восточная Европа (Кобзарь + Лена)', 28.7, '#f59e0b'],
      ['Балтия (Елена Кобзарь — этническая Литва)', 14.0, '#10b981'],
      ['Евреи-ашкеназы — Центральная Европа (Маламуд + Шуб)', 6.5, '#a78bfa'],
      ['Балканы (юг/запад Украины или Крым — Кобзарь)', 5.4, '#fb7185']
    ]
  },
  en: {
    title: '🧬 Autosomal DNA Verification of All 4 Grandparent Lines (MyHeritage v2.5 · Gen 6)',
    desc: 'DNA results precisely confirm all four grandparental branches: 51.9% Ashkenazi Jewish (100% from Malamud & Shub) and 48.1% Eastern European, Baltic & Balkan (Kobzar & Lena from Lithuania — proving Lena\'s ethnic Baltic/Lithuanian heritage and pointing to Southern/Western Ukraine or Crimea for Kobzar).',
    bars: [
      ['Ashkenazi Jewish — Eastern Europe (Malamud + Shub)', 45.4, '#38bdf8'],
      ['Eastern European (Kobzar + Lena)', 28.7, '#f59e0b'],
      ['Baltic (Lena Kobzar — Ethnic Lithuania)', 14.0, '#10b981'],
      ['Ashkenazi Jewish — Central Europe (Malamud + Shub)', 6.5, '#a78bfa'],
      ['Balkan (Southern/Western Ukraine or Crimea — Kobzar)', 5.4, '#fb7185']
    ]
  }
};

export const ARCH_HEADS: Record<Lang, [string, string, string]> = {
  he: [
    '🧭 ציר הזמן ההיסטורי (1649 – 2026)',
    '🔎 מפת הארכיונים הפתוחים להמשך צלילה (מעודכן ומקושר)',
    'מלמוד ורדצסקי (פמיאט נרודה ЦАМО · ויניצה ГАВО · קייב ДАКО · יד ושם): פמיאט נרודה 84634504 (גריגורי 1911 ז\'בוקריץ\', דיוו\' 351, קבורה ח. לנינסקי 14.9.1943) · ЦАМО 58-977522-17 (האב מויסיי צילייביץ\' בז\'בוקריץ\' 1948 + בניו גריגורי, שיקה 1915 ואברם 1918) · 67476809 (אתי מלמוד — קלינובסקי ס/ס, קולחוז פובדה) · יד ושם 1204179 · 6421793 / 6421930 · 12775292 + 91445704 (רדוצקי בשנדרובקה) · ДАКО 12-3-650 (1875) · ГАКО 1-129-625 (1893) · שוב וארנבורג: פמיאט נרודה 33999937 (ישראל שוב, 18.8.1941, פלוגת הנדסה 3, שרה בקלינובסקי ס/ס קולחוז מולוטוב) · НИАБ 2150 / 2151-1-82 · יד ושם 14332764, 9824022 (מועמדי ארנבורג בשצ\'דרין) · ldorvdor.net · KehilaLinks Scadryn · Centropa · ГААРК Ф. Р-30 · לנה מליטא: ePaveldas.lt, EAIS ו-LVIA · קובזר: ridni.org ו-Familio · קבורה: gravez.me.'
  ],
  ru: [
    '🧭 Хронология рода (1649 – 2026)',
    '🔎 Актуальная карта открытых архивов (с прямыми ссылками)',
    'Маламуд и Радецкие (Память народа ЦАМО · ГАВО · ДАКО · Яд Вашем): Память народа 84634504 (Григорий 1911 Жабокрич, 351 сд, х. Ленинский 14.09.1943) · ЦАМО 58-977522-17 (отец Моисей Цильевич в Жабокриче 1948 + сыновья Григорий, Шика 1915, Абрам 1918) · 67476809 (Этя Маламуд — Клиновский с/с, к-з Победа) · Яд Вашем 1204179 · 6421793 / 6421930 · 12775292 + 91445704 (Радуцкие в Шендеровке) · ДАКО 12-3-650 (1875) · ГАКО 1-129-625 (1893) · Шуб и Эренбург: Память народа 33999937 (Израиль Шуб, 18.08.1941, 3 осапр, Сара в Клиновском с/с к-з Молотова) · НИАБ 2150 / 2151-1-82 · Яд Вашем 14332764, 9824022 (кандидаты Эренбург в Щедрине) · ldorvdor.net · KehilaLinks Scadryn · Centropa · ГААРК Ф. Р-30 · Лена из Литвы: ePaveldas.lt, EAIS и LVIA · Кобзарь: ridni.org и Familio · Некрополи: gravez.me.'
  ],
  en: [
    '🧭 Historical Timeline (1649 – 2026)',
    '🔎 Updated Open Archival Sources & Direct Links',
    'Malamud & Radetsky (Pamyat Naroda TsAMO · DAVO · DAKO · Yad Vashem): Pamyat Naroda 84634504 (Grigory b. 1911 Zhabokrich, 351st Div., Kh. Leninsky 14 Sep 1943) · TsAMO 58-977522-17 (Father Moisey Tsilyevich in Zhabokrich 1948 + sons Grigory, Shika 1915, Abram 1918) · 67476809 (Etya Malamud — Klinovskiy s/s, Kolkhoz Pobeda) · YV 1204179 · 6421793 / 6421930 · 12775292 + 91445704 (Radutsky in Shenderovka) · DAKO 12-3-650 (1875) · DAKO 1-129-625 (1893) · Shub & Erenburg: Pamyat Naroda 33999937 (Israel Shub, 18 Aug 1941, 3rd Sapper Co., Sara at Klinovskiy s/s Kolkhoz Molotova) · NIAB 2150 / 2151-1-82 · YV 14332764, 9824022 (Shchedrin Erenburg candidates) · ldorvdor.net · KehilaLinks Scadryn · Centropa · GAARK R-30 · Lena from Lithuania: ePaveldas.lt, EAIS & LVIA · Kobzar: ridni.org & Familio · Burials: gravez.me.'
  ]
};

export const ARCH_QUICK_LINKS: SourceLink[] = [
  { url: 'https://uk.wikisource.org/wiki/%D0%9A%D0%B0%D1%82%D0%B5%D0%B3%D0%BE%D1%80%D1%96%D1%8F:%D0%96%D0%B0%D0%B1%D0%BE%D0%BA%D1%80%D0%B8%D1%87', he: '📚 ספרי מטריקה יהודיים של ז\'בוקריץ\' 1854–1899 (ДАХмО 227-5д, Wikisource)', ru: '📚 Еврейские метрические книги м. Жабокрич 1854–1899 (ДАХмО 227-5д)', en: '📚 Digitized Zhabokrich Jewish Metrical Books 1854–1899 (DAKhMO 227-5d)' },
  { url: 'https://pamyat-naroda.ru/heroes/person-hero84634504/', he: '🎖️ פמיאט נרודה 84634504 — גריגורי מלמוד (דיוו\' 351, קובאן 14.9.1943)', ru: '🎖️ Память народа 84634504 — Григорий Маламуд (351 сд, 14.09.1943)', en: '🎖️ Pamyat Naroda 84634504 — Grigory Malamud (351st Div., 14 Sep 1943)' },
  { url: 'https://pamyat-naroda.ru/heroes/person-hero33999937/', he: '🎖️ פמיאט נרודה 33999937 — ישראל שוב (18.8.1941, פלוגת הנדסה 3)', ru: '🎖️ Память народа 33999937 — Израиль Шуб (18.08.1941, 3 осапр)', en: '🎖️ Pamyat Naroda 33999937 — Israel Shub (18 Aug 1941, 3rd Sapper Co.)' },
  { url: 'https://pamyat-naroda.ru/heroes/memorial-chelovek_dopolnitelnoe_donesenie73180534/', he: '📜 ЦАМО 58-977522-17 — מויסיי צילייביץ\' מלמוד ו-3 בניו (ז\'בוקריץ\' 1948)', ru: '📜 ЦАМО 58-977522-17 — Моисей Цильевич Меломуд и 3 сына (Жабокрич 1948)', en: '📜 TsAMO 58-977522-17 — Moisey Tsilyevich Melomud & 3 Sons (1948)' },
  { url: 'https://collections.yadvashem.org/en/names/1204179', he: '🕯️ יד ושם 1204179 — גריגורי מלמוד (דינה שרי)', ru: '🕯️ Яд Вашем 1204179 — Григорий Маламуд (Дина Шери)', en: '🕯️ Yad Vashem 1204179 — Grigori Malamud (Dina Sheri)' },
  { url: 'https://commons.wikimedia.org/wiki/File:%D0%94%D0%90%D0%9A%D0%9E_12-3-650._1875_%D1%80%D1%96%D0%BA._%D0%9F%D0%B5%D1%80%D0%B5%D0%BF%D0%B8%D1%81_%D1%94%D0%B2%D1%80%D0%B5%D1%97%D0%B2_%D0%BC%D1%96%D1%81%D1%82%D0%B5%D1%87%D0%BE%D0%BA_%D0%A1%D1%82%D0%B5%D0%B1%D0%BB%D1%96%D0%B2%2C_%D0%A8%D0%B5%D0%BD%D0%B4%D0%B5%D1%80%D1%96%D0%B2%D0%BA%D0%B0_%D1%82%D0%B0_%D1%96%D0%BD%D1%88%D0%B8%D1%85_%D0%9A%D0%B0%D0%BD%D1%96%D0%B2%D1%81%D1%8C%D0%BA%D0%BE%D0%B3%D0%BE_%D0%BF%D0%BE%D0%B2%D1%96%D1%82%D1%83.pdf', he: '📄 PDF מפקד 1875 סטבלב ושנדרובקה (ДАКО 12-3-650)', ru: '📄 PDF переписи 1875 Стеблев/Шендеровка', en: '📄 1875 Stebliv/Shenderovka Census PDF' },
  { url: 'https://commons.wikimedia.org/wiki/File:%D0%93%D0%90%D0%9A%D0%9E_1-129-625._1893_%D0%B3%D0%BE%D0%B4._%D0%9E_%D0%B2%D1%8B%D0%B4%D0%B0%D1%87%D0%B5_%D0%BF%D0%BE%D1%81%D0%BE%D0%B1%D0%B8%D1%8F_%D0%B8%D0%B7_%D0%BE%D1%81%D1%82%D0%B0%D1%82%D0%BA%D0%BE%D0%B2_%D0%A1%D1%82%D0%B5%D0%B1%D0%BB%D0%B5%D0%B2%D1%81%D0%BA%D0%BE%D0%B3%D0%BE_%D0%BA%D0%BE%D1%80%D0%BE%D0%B1%D0%BE%D1%87%D0%BD%D0%BE%D0%B3%D0%BE_%D1%81%D0%B1%D0%BE%D1%80%D0%B0.pdf', he: '✍️ PDF סטבלב 1893 — חתימות מלמוד (ГАКО 1-129-625)', ru: '✍️ PDF Стеблев 1893 — подписи Маламуд (ГАКО 1-129-625)', en: '✍️ 1893 Stebliv PDF — Malamud Signatures' },
  { url: 'https://uk.wikisource.org/wiki/%D0%90%D1%80%D1%85%D1%96%D0%B2:%D0%94%D0%90%D0%9A%D0%9E/384/7', he: '📑 אינדקס מפקד 1897 (ДАКО 384-7)', ru: '📑 Опись переписи 1897 (ДАКО 384-7)', en: '📑 1897 Census Index (DAKO 384-7)' },
  { url: 'https://www.ldorvdor.net/schedrinnernecrology.html', he: '🕯️ נקרולוג שצ\'דרין — ארנבורג ומכטין (L\'Dor V\'Dor)', ru: '🕯️ Некролог Щедрина — Эренбург и Махтин', en: '🕯️ Shchedrin Necrology (L\'Dor V\'Dor)' },
  { url: 'https://kehilalinks.jewishgen.org/Scadryn/trees.html', he: '🌳 עצי שצ\'דרין — שוב וארנבורג (KehilaLinks)', ru: '🌳 Древа Щедрина — Шуб и Эренбург', en: '🌳 Shchedrin Trees (KehilaLinks)' },
  { url: 'https://www.centropa.org/en/biographies/grigory-erenburg', he: '🎙️ ריאיון Centropa — גריגורי ארנבורג', ru: '🎙️ Centropa — Григорий Эренбург', en: '🎙️ Centropa — Grigory Erenburg' }
];
