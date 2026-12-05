/* Программа №1 «Тайна Буквоострова» — 1 класс. Содержание занятий. */
(function () {
  var LN = { 'А': 'а', 'О': 'о', 'У': 'у', 'Ы': 'ы', 'И': 'и', 'М': 'эм', 'С': 'эс', 'Л': 'эль', 'Н': 'эн', 'К': 'ка', 'Т': 'тэ', 'Д': 'дэ', 'Р': 'эр' };
  function ln(l) { return LN[l] || l.toLowerCase(); }
  function findL(t, opts) { return { text: 'Найди букву <b>' + t + '</b>', say: 'Найди букву ' + ln(t), options: opts, a: 0 }; }

  window.LEGACY = window.LEGACY || {}; window.LEGACY.g1 = {
    id: 'bukvoostrov1',
    fileTag: 'Буквоостров_1класс',
    title: 'Тайна Буквоострова',
    titleHtml: 'Тайна <span>Буквоострова</span>',
    subtitle: 'Большое приключение в стране букв и загадок',
    greeting: 'Привет! Я Лисёнок Тим. Нажми на большую кнопку «Начать», и мы отправимся в путешествие!',
    guide: 'fox', helper: 'turtle', instrFont: 34,
    homeScene: 'meadow', mapKind: 'island',
    mapNodes: [[230, 560], [300, 290], [560, 205], [770, 390], [560, 590]],
    collectionTitle: 'Волшебные кристаллы острова',
    defaultHint: 'Это я, Черепашка Ника! Посмотри внимательно — я подсветила подсказку.',
    praise: ['Молодец!', 'Отлично!', 'Здорово!', 'Верно!', 'Умница!', 'Так держать!', 'Супер!', 'Ура, получилось!', 'Прекрасно!'],
    praiseShort: ['Да!', 'Верно!', 'Так!', 'Есть!'],
    oops: ['Попробуй ещё раз!', 'Почти получилось!', 'Давай подумаем вместе.', 'Посмотри внимательнее.', 'Не спеши, ты справишься!'],
    reportNote: 'Прохождение игры не означает полного освоения чтения: проверьте навыки в живом чтении с ребёнком.',
    skills: {
      comp: 'Работа с компьютером (мышь, тачпад, клавиши)', safety: 'Правила безопасности за компьютером',
      letters: 'Узнавание букв', similar: 'Различение похожих букв', sound: 'Связь звука и буквы (первый звук слова)',
      'case': 'Заглавные и строчные буквы', vc: 'Гласные и согласные', syl: 'Чтение слогов', sylbuild: 'Составление слогов из букв',
      words: 'Чтение и составление слов', meaning: 'Понимание прочитанного', instr: 'Выполнение коротких инструкций',
      logic: 'Логическое мышление', typing: 'Набор букв на клавиатуре',
      diag_letters: 'Диагностика: знание букв', diag_syl: 'Диагностика: узнавание слогов на слух'
    },
    skillsKid: {
      comp: 'управлять мышкой и клавиатурой', safety: 'правила безопасности', letters: 'находить буквы', similar: 'различать похожие буквы',
      sound: 'слышать первый звук в слове', 'case': 'большие и маленькие буквы', vc: 'гласные и согласные', syl: 'читать слоги',
      sylbuild: 'собирать слоги', words: 'собирать слова', meaning: 'понимать прочитанное', instr: 'выполнять задания по порядку',
      logic: 'решать загадки и головоломки', typing: 'печатать буквы'
    },
    quest: [{ t: 'Ворота букв', pic: 'klyuch' }, { t: 'Мост слогов', pic: 'most' }, { t: 'Башня слов', pic: 'zamok' }, { t: 'Сад загадок', pic: 'derevo' }, { t: 'Комната инструкций', pic: 'kniga' }, { t: 'Сокровищница', pic: 'sunduk' }],
    passages: {},
    lessons: []
  };
  var P = window.LEGACY.g1;

  /* ================= ЗАНЯТИЕ 1 ================= */
  P.lessons.push({
    id: 'l1', title: 'Я управляю компьютером!', short: 'Компьютерная поляна', icon: 'noutbuk', scene: 'meadow',
    topics: ['ноутбук и мышка', 'клавиатура', 'правила', 'знакомые буквы'],
    medal: { t: 'Знаток компьютера', c: '#3FB0F2', i: 'hand' }, reward: { t: 'Голубой кристалл', c: '#3FB0F2' },
    endTitle: 'Ты управляешь компьютером!', endSay: 'Ура! Теперь ты умеешь управлять компьютером!',
    steps: [
      { type: 'talk', stage: 'hello', mood: 'cheer', ill: 'noutbuk', text: 'Привет! Я Лисёнок <b>Тим</b>. Сегодня мы научимся управлять компьютером!', btn: 'Привет, Тим!' },
      { type: 'talk', stage: 'computer', ill: 'laptop', text: 'Это <b>ноутбук</b>. У него есть экран, клавиатура и тачпад.', say: 'Это ноутбук. У него есть экран, клавиатура и тачпад. Нажимай на зелёную кнопку «Дальше», когда будешь готов.' },
      { type: 'hotspot', stage: 'computer', img: 'laptop', explore: true, title: 'Части ноутбука', skill: 'comp',
        text: 'Нажми на каждую часть ноутбука и послушай, как она называется.',
        spots: [
          { id: 'screen', x: 14, y: 4, w: 72, h: 53, label: 'Экран', say: 'Это экран. На нём мы видим картинки и задания.' },
          { id: 'keyboard', x: 13, y: 61, w: 70, h: 26, label: 'Клавиатура', say: 'Это клавиатура. На ней есть буквы.' },
          { id: 'touchpad', x: 36, y: 86, w: 28, h: 9, label: 'Тачпад', say: 'Это тачпад. По нему водят пальцем, как мышкой.' },
          { id: 'power', x: 84, y: 58, w: 7, h: 7, label: 'Кнопка включения', say: 'Это кнопка включения. Её нажимает только учитель!' }
        ] },
      { type: 'hotspot', stage: 'computer', img: 'laptop', a: 'screen', title: 'Где экран', skill: 'comp', text: 'Покажи, где <b>экран</b>. Нажми на него.', hint: 'Экран — это большая картинка сверху.',
        spots: [{ id: 'screen', x: 14, y: 4, w: 72, h: 53, label: 'Экран' }, { id: 'keyboard', x: 13, y: 61, w: 70, h: 26, label: 'Клавиатура' }, { id: 'touchpad', x: 36, y: 86, w: 28, h: 9, label: 'Тачпад' }] },
      { type: 'hotspot', stage: 'computer', img: 'laptop', a: 'keyboard', title: 'Где клавиатура', skill: 'comp', text: 'А где <b>клавиатура</b>? Нажми на неё.', hint: 'Клавиатура — там, где много маленьких клавиш с буквами.',
        spots: [{ id: 'screen', x: 14, y: 4, w: 72, h: 53, label: 'Экран' }, { id: 'keyboard', x: 13, y: 61, w: 70, h: 26, label: 'Клавиатура' }, { id: 'touchpad', x: 36, y: 86, w: 28, h: 9, label: 'Тачпад' }] },
      { type: 'talk', stage: 'computer', ill: 'mouse', text: 'Это <b>мышка</b>. Она двигает стрелочку на экране.',
        points: [{ icon: 'hand', t: 'Двигай мышку по столу — стрелочка бежит по экрану.' }, { icon: 'check', t: 'Чтобы нажать, щёлкни <b>левой</b> кнопкой один раз.' }, { icon: 'run', t: 'Нет мышки? Води пальцем по <b>тачпаду</b>.' }] },
      { type: 'hover', stage: 'computer', count: 5, title: 'Стрелочка к звёздочке', skill: 'comp', text: 'Передвинь стрелочку к звёздочке. Собери 5 звёзд!', hint: 'Медленно веди мышку прямо к звёздочке.' },
      { type: 'bigbutton', stage: 'computer', title: 'Большая красная кнопка', skill: 'comp', text: 'Нажми на большую красную кнопку!', hint: 'Наведи стрелочку на кнопку и щёлкни левой кнопкой мышки.',
        rounds: [{ size: 260, pos: [50, 50] }, { size: 190, pos: [24, 40], text: 'Кнопка убежала! Найди и нажми её.' }, { size: 140, pos: [76, 62], text: 'Она стала меньше. Нажми точно!' }] },
      { type: 'hunt', stage: 'computer', target: 'zayac', title: 'Найди зайчика', skill: 'comp', text: 'Найди мышкой <b>зайчика</b> и нажми на него!', hint: 'У зайчика длинные уши. Он прячется за кустом.',
        rounds: [{ decoys: ['yozh', 'belka', 'ptica'] }, { decoys: ['kot', 'lisa', 'utka', 'medved'], text: 'Зайчик снова спрятался. Найди его!' }] },
      { type: 'choice', stage: 'computer', title: 'Нажми на правильную картинку', skill: 'comp', adapt: true,
        rounds: [
          { text: 'Нажми на картинку, где <b>яблоко</b>.', options: [{ pic: 'yabloko' }, { pic: 'grusha' }, { pic: 'banan' }, { pic: 'limon' }], a: 0 },
          { text: 'Нажми на картинку, где <b>дом</b>.', options: [{ pic: 'dom' }, { pic: 'most' }, { pic: 'stol' }, { pic: 'zamok' }], a: 0 },
          { text: 'Нажми на картинку, где <b>кот</b>.', options: [{ pic: 'kot' }, { pic: 'zayac' }, { pic: 'lisa' }, { pic: 'krot' }], a: 0 }
        ] },
      { type: 'dbl', stage: 'computer', title: 'Двойное нажатие', skill: 'comp', hint: 'Нажми два раза очень быстро, как будто стучишь: тук-тук!',
        rounds: [{ obj: 'podarok', inside: 'zvezda', text: 'Двойное нажатие! Нажми на подарок <b>два раза быстро-быстро</b>.' }, { obj: 'sunduk', inside: 'klyuch', text: 'Открой сундук: нажми на него два раза быстро!' }] },
      { type: 'dragtrain', stage: 'computer', title: 'Перетаскивание', skill: 'comp', items: ['yabloko', 'yabloko', 'yabloko'], target: 'korzina',
        text: 'Нажми на яблоко и <b>держи</b> кнопку. Тяни яблоко в корзину и отпусти.', hint: 'Не отпускай кнопку, пока яблоко не окажется над корзиной.' },
      { type: 'talk', stage: 'computer', kbd: true, hlKeys: ['Space', 'Enter', 'Backspace'], text: 'Это <b>клавиатура</b>. Самая длинная клавиша — пробел. <b>Enter</b> — «готово». <b>⌫</b> стирает букву.',
        say: 'Это клавиатура. На клавишах написаны буквы. Самая длинная клавиша — пробел. Клавиша Энтер значит «готово». Клавиша со стрелочкой стирает букву.' },
      { type: 'keypress', stage: 'computer', title: 'Найди букву на клавиатуре', skill: 'typing', hint: 'Я подсветила нужную клавишу жёлтым.',
        rounds: [{ key: 'А', show: true, text: 'Найди на клавиатуре букву <b>А</b> и нажми её.', say: 'Найди на клавиатуре букву а и нажми её. Она подсвечена жёлтым.' },
          { key: 'О', show: true, text: 'Теперь найди букву <b>О</b>.', say: 'Теперь найди букву о и нажми её.' },
          { key: 'М', text: 'Найди сам букву <b>М</b>.', say: 'Найди сам букву эм.' }] },
      { type: 'keypress', stage: 'computer', title: 'Пробел и Enter', skill: 'typing',
        rounds: [{ code: 'Space', show: true, text: 'Нажми самую длинную клавишу — <b>пробел</b>.' }, { code: 'Enter', show: true, text: 'Нажми клавишу <b>Enter</b>. Она справа.', say: 'Нажми клавишу Энтер. Она справа.' }] },
      { type: 'type', stage: 'computer', title: 'Напечатай буквы', skill: 'typing', showKeys: true, hint: 'Ищи на клавиатуре подсвеченную клавишу.',
        rounds: [{ sample: { word: 'АУ' }, answer: 'АУ', text: 'Напечатай: <b>АУ</b>. Как будто кричишь в лесу!', say: 'Напечатай: а-у. Как будто кричишь в лесу!' },
          { sample: { word: 'МАМА' }, answer: 'МАМА', text: 'Напечатай слово <b>МАМА</b>.', say: 'Напечатай слово мама.', minLevel: 2 }] },
      { type: 'type', stage: 'computer', free: true, initial: 'КОТТ', answer: 'КОТ', expectBackspace: true, sample: { word: 'КОТ' }, title: 'Стираем букву', skill: 'typing',
        text: 'Тут лишняя буква Т. Нажми клавишу <b>⌫</b>, чтобы стереть её.', say: 'Тут лишняя буква. Нажми клавишу со стрелочкой — бэкспейс, чтобы стереть её.', hint: 'Клавиша ⌫ — справа, в самом верхнем ряду букв.' },
      { type: 'choice', stage: 'computer', title: 'Кнопки игры', skill: 'comp', kind: 'icon', keepOrder: true,
        rounds: [
          { text: 'Какая кнопка ведёт <b>назад</b>, к прошлому заданию?', options: [{ icon: 'back' }, { icon: 'speaker' }, { icon: 'map' }, { icon: 'lamp' }], a: 0, hint: 'Стрелочка смотрит назад, влево.' },
          { text: 'Какая кнопка помогает <b>послушать</b> задание ещё раз?', options: [{ icon: 'back' }, { icon: 'speaker' }, { icon: 'map' }, { icon: 'lamp' }], a: 1, hint: 'На ней нарисован динамик со звуком.' },
          { text: 'Какая кнопка даёт <b>подсказку</b>?', options: [{ icon: 'back' }, { icon: 'speaker' }, { icon: 'map' }, { icon: 'lamp' }], a: 3, hint: 'Подсказка — это лампочка-идея.' }
        ] },
      { type: 'explore', stage: 'computer', rules: true, title: 'Правила безопасности', text: 'Правила безопасности. Нажми на каждую картинку и послушай.',
        items: [
          { pic: 'r_wires', t: 'Не трогай провода', yes: false, say: 'Не трогай провода и розетки.' },
          { pic: 'r_buttons', t: 'Не нажимай незнакомые кнопки', yes: false, say: 'Не нажимай незнакомые кнопки ноутбука.' },
          { pic: 'r_drink', t: 'Не ешь и не пей рядом', yes: false, say: 'Не ешь и не пей рядом с компьютером.' },
          { pic: 'r_hit', t: 'Не стучи по клавишам', yes: false, say: 'Не бей по клавиатуре. Нажимай клавиши мягко.' },
          { pic: 'r_posture', t: 'Сиди прямо', yes: true, say: 'Сиди удобно и прямо. Спина ровная.' },
          { pic: 'r_settings', t: 'Не меняй настройки', yes: false, say: 'Не трогай чужие настройки.' },
          { pic: 'r_teacher', t: 'Не работает? Позови учителя', yes: true, say: 'Если что-то не работает, подними руку и позови учителя.' },
          { pic: 'r_close', t: 'Не закрывай программу', yes: false, say: 'Не закрывай программу без разрешения.' }
        ] },
      { type: 'sort', stage: 'play', title: 'Можно или нельзя?', skill: 'safety', text: 'Игра «Можно или нельзя?» Перетащи каждую картинку в нужную корзинку.', hint: 'Подумай: так безопасно для тебя и компьютера?',
        bins: [{ t: 'Можно', icon: 'check', color: '#22B07D' }, { t: 'Нельзя', icon: 'hand', color: '#F08A3C' }],
        items: [{ pic: 'r_posture', b: 0, say: 'сидеть прямо' }, { pic: 'r_teacher', b: 0, say: 'позвать учителя' }, { pic: 'r_gentle', b: 0, say: 'мягко нажимать клавиши' }, { pic: 'r_clean', b: 0, say: 'чистые руки' },
          { pic: 'r_drink', b: 1, say: 'пить рядом с ноутбуком' }, { pic: 'r_food', b: 1, say: 'есть рядом с ноутбуком' }, { pic: 'r_wires', b: 1, say: 'трогать провода' }, { pic: 'r_hit', b: 1, say: 'стучать по клавиатуре' }] },
      { type: 'brk', stage: 'break', text: 'Физминутка! Встань и повторяй за мной.', moves: ['Потянись вверх, как высокое дерево', 'Покрути головой: вправо — влево', 'Поморгай глазками пять раз', 'Сядь прямо и улыбнись!'] },
      { type: 'talk', stage: 'diag', mood: 'happy', ill: 'lupa', text: 'Покажи, какие буквы ты уже знаешь. Не знаешь букву — ничего страшного, нажми «Не знаю».' },
      { type: 'choice', stage: 'diag', diag: true, skill: 'diag_letters', title: 'Диагностика: буквы', text: 'Послушай и найди букву, которую я называю.',
        rounds: [['А', ['А', 'О', 'М', 'Л']], ['О', ['О', 'С', 'А', 'У']], ['М', ['М', 'Н', 'Л', 'Т']], ['С', ['С', 'О', 'Э', 'К']], ['У', ['У', 'Ч', 'И', 'А']], ['Т', ['Т', 'Г', 'П', 'К']], ['К', ['К', 'Ж', 'Н', 'Р']], ['Л', ['Л', 'Д', 'П', 'А']], ['И', ['И', 'Н', 'Й', 'П']], ['Н', ['Н', 'И', 'П', 'М']]].map(function (r) {
          return { sample: { listen: 'буква ' + ln(r[0]) }, say: 'Найди букву ' + ln(r[0]), options: r[1], a: 0 };
        }) },
      { type: 'choice', stage: 'diag', diag: true, skill: 'diag_syl', title: 'Диагностика: слоги', text: 'Какой слог я назвала? Послушай и нажми.',
        rounds: [['ма', ['МА', 'МО', 'МУ']], ['со', ['СА', 'СО', 'СУ']], ['лу', ['ЛА', 'ЛО', 'ЛУ']], ['ты', ['ТА', 'ТЫ', 'ТО']]].map(function (r) {
          var a = r[1].indexOf(r[0].toUpperCase());
          return { sample: { listen: r[0] }, say: 'Какой слог я сказала? ' + r[0], options: r[1], a: a };
        }) },
      { type: 'talk', stage: 'diag', computeLevel: true, mood: 'cheer', ill: 'zvezda', text: 'Спасибо! Теперь я знаю, какие задания тебе подойдут. Играем дальше!' },
      { type: 'memory', stage: 'play', title: 'Одинаковые буквы', skill: 'letters', adapt: true, speak: true, text: 'Найди одинаковые буквы: открывай по две карточки.', hint: 'Запоминай, где какая буква спряталась.',
        pairs: [['А', 'А'], ['О', 'О'], ['М', 'М'], ['С', 'С'], ['У', 'У'], ['Т', 'Т']] },
      { type: 'choice', stage: 'play', title: 'Буква по образцу', skill: 'letters', adapt: true, text: 'Посмотри на образец и найди такую же букву.',
        rounds: [{ sample: { letter: 'М' }, options: ['М', 'Н', 'Л', 'А', 'Т'], a: 0 }, { sample: { letter: 'У' }, options: ['У', 'Ч', 'И', 'Ж', 'А'], a: 0 }, { sample: { letter: 'К' }, options: ['К', 'Н', 'Ж', 'Х', 'И'], a: 0 }, { sample: { letter: 'Л' }, options: ['Л', 'Д', 'П', 'А', 'Я'], a: 0 }] },
      { type: 'match', stage: 'play', title: 'Буква и картинка', skill: 'sound', text: 'Соедини букву с картинкой. Слово начинается с этой буквы.', hint: 'Скажи слово вслух. Какой звук ты слышишь первым?',
        pairs: [['А', { pic: 'arbuz', say: 'арбуз' }], ['О', { pic: 'oblako', say: 'облако' }], ['У', { pic: 'utka', say: 'утка' }], ['М', { pic: 'mak', say: 'мак' }], ['К', { pic: 'kot', say: 'кот' }]] },
      { type: 'choice', stage: 'logic', title: 'Лишняя буква', skill: 'letters', keepOrder: true, text: 'Найди лишнюю букву в ряду.', hint: 'Одна буква не похожа на остальные.',
        rounds: [{ options: ['А', 'А', 'О', 'А'], a: 2 }, { options: ['М', 'М', 'М', 'Л'], a: 3 }, { options: ['С', 'У', 'С', 'С'], a: 1 }, { options: ['Т', 'Т', 'Г', 'Т'], a: 2 }] },
      { type: 'choice', stage: 'hard', title: 'Похожие буквы', skill: 'similar', text: 'Буквы очень похожи! Найди точно такую же, как образец.', hint: 'Посмотри на хвостики и палочки у буквы.',
        rounds: [{ sample: { letter: 'Ш' }, options: ['Ш', 'Щ', 'Ц', 'Ч'], a: 0 }, { sample: { letter: 'О' }, options: ['О', 'С', 'Ю', 'Э'], a: 0 }, { sample: { letter: 'П' }, options: ['П', 'Н', 'И', 'Л'], a: 0 }, { sample: { letter: 'Е' }, options: ['Е', 'Ё', 'Э', 'З'], a: 0 }] },
      { type: 'pop', stage: 'final', title: 'Пузыри с буквой О', skill: 'letters', target: 'О', others: ['С', 'Э', 'Ю', 'А', 'Ф'], need: 6, text: 'Итоговая игра! Лови пузыри с буквой <b>О</b>. Нажимай только на О!', say: 'Итоговая игра! Лови пузыри с буквой о. Нажимай только на о!', targetSay: 'Лови букву о' }
    ]
  });

  /* ================= ЗАНЯТИЕ 2 ================= */
  P.lessons.push({
    id: 'l2', title: 'Охота за буквами', short: 'Буквенный лес', icon: 'lupa', scene: 'forest',
    topics: ['звуки и буквы', 'гласные и согласные', 'первый звук'],
    medal: { t: 'Охотник за буквами', c: '#3FBF7F', i: 'eye' }, reward: { t: 'Зелёный кристалл', c: '#3FBF7F' },
    endTitle: 'Охота удалась!', endSay: 'Ура! Ты поймал много букв!',
    steps: [
      { type: 'talk', stage: 'hello', mood: 'cheer', ill: 'lupa', text: 'Мы в <b>Буквенном лесу</b>! Здесь прячутся буквы. Будем на них охотиться!' },
      { type: 'talk', stage: 'explain', text: 'Звуки мы <b>слышим</b>, а буквы — <b>видим</b>.',
        points: [{ icon: 'ear', t: 'Звуки мы <b>слышим</b> и говорим.' }, { icon: 'eye', t: 'Буквы мы <b>видим</b>, читаем и пишем.' }, { pic: 'kot', t: 'Слово «кот» начинается со звука [к]. Пишем букву <b>К</b>.' }],
        say: 'Звуки мы слышим и говорим. Буквы мы видим, читаем и пишем. Слово кот начинается со звука к. Пишем букву ка.' },
      { type: 'explore', stage: 'explain', title: 'Гласные буквы', kind: 'letter', text: 'Это <b>гласные</b> буквы. Их можно петь! Нажми на каждую.',
        items: ['А', 'О', 'У', 'Ы', 'И'].map(function (l) { return { t: l, say: 'буква ' + ln(l) + '. ' + ln(l) + '-' + ln(l) + '-' + ln(l) }; }) },
      { type: 'explore', stage: 'explain', title: 'Согласные буквы', kind: 'letter', text: 'А это <b>согласные</b> буквы. Нажми на каждую и послушай.',
        items: ['М', 'С', 'Л', 'Н', 'К', 'Т', 'Д', 'Р'].map(function (l) { return { t: l, say: 'буква ' + ln(l) }; }) },
      { type: 'choice', stage: 'train', title: 'Найди букву', skill: 'letters', adapt: true, hint: 'Сравни каждую букву с той, что в задании.',
        rounds: [findL('М', ['М', 'Н', 'Л', 'А', 'Т']), findL('С', ['С', 'О', 'Э', 'К', 'Т']), findL('Л', ['Л', 'Д', 'П', 'М', 'А']), findL('Т', ['Т', 'Г', 'П', 'Ш', 'К']), findL('Р', ['Р', 'В', 'Ф', 'Ь', 'Б'])] },
      { type: 'pop', stage: 'play', title: 'Пузыри с буквой С', skill: 'letters', target: 'С', others: ['О', 'Э', 'Е', 'З', 'А'], need: 6, text: 'Лови пузыри с буквой <b>С</b>!', say: 'Лови пузыри с буквой эс!', targetSay: 'Лови букву эс' },
      { type: 'choice', stage: 'play', title: 'Первая буква слова', skill: 'sound', adapt: true, hint: 'Скажи слово медленно. Первый звук — первая буква.',
        rounds: [['kot', 'кот', ['К', 'Т', 'О', 'М']], ['mak', 'мак', ['М', 'К', 'А', 'Н']], ['sok', 'сок', ['С', 'О', 'К', 'Т']], ['luna', 'луна', ['Л', 'Н', 'А', 'М']], ['ryba', 'рыба', ['Р', 'Ы', 'Л', 'Д']], ['tort', 'торт', ['Т', 'Р', 'К', 'О']], ['dom', 'дом', ['Д', 'М', 'Т', 'О']]].map(function (r) {
          return { sample: { pic: r[0] }, text: 'С какой буквы начинается слово <b>' + r[1] + '</b>?', say: 'С какой буквы начинается слово ' + r[1] + '? ' + r[1] + '.', options: r[2], a: 0 };
        }) },
      { type: 'match', stage: 'play', title: 'Большая и маленькая буква', skill: 'case', text: 'У каждой буквы есть большая и маленькая. Соедини пары!', hint: 'Маленькая буква часто похожа на большую.',
        pairs: [['А', 'а'], ['М', 'м'], ['О', 'о'], ['С', 'с'], ['Т', 'т']] },
      { type: 'memory', stage: 'play', title: 'Пары букв', skill: 'case', adapt: true, speak: true, text: 'Найди пары: большую и маленькую букву.',
        pairs: [['У', 'у'], ['Л', 'л'], ['К', 'к'], ['Н', 'н'], ['Д', 'д'], ['Р', 'р']] },
      { type: 'choice', stage: 'train', title: 'Буквы разными шрифтами', skill: 'letters', text: 'Найди такую же букву. Она написана <b>по-другому</b>!', hint: 'Не смотри на украшения. Смотри, из каких палочек буква.',
        rounds: [
          { sample: { letter: 'А' }, options: [{ t: 'А', font: 'serif' }, { t: 'Л', font: 'serif' }, { t: 'Д', font: 'italic' }, { t: 'Я', font: 'serif' }], a: 0 },
          { sample: { letter: 'М' }, options: [{ t: 'М', font: 'italic' }, { t: 'Н', font: 'italic' }, { t: 'Л', font: 'serif' }, { t: 'Ш', font: 'serif' }], a: 0 },
          { sample: { letter: 'К' }, options: [{ t: 'К', font: 'serif' }, { t: 'Ж', font: 'serif' }, { t: 'Х', font: 'italic' }, { t: 'И', font: 'serif' }], a: 0 },
          { sample: { letter: 'Т' }, options: [{ t: 'Т', font: 'italic' }, { t: 'Г', font: 'serif' }, { t: 'П', font: 'italic' }, { t: 'Ш', font: 'serif' }], a: 0 }
        ] },
      { type: 'brk', stage: 'break', text: 'Физминутка в лесу! Повторяй движения.', moves: ['Покажи, какой высокий лес: руки вверх!', 'Присядь, как маленький ёжик', 'Попрыгай, как зайчик: три прыжка', 'Сядь ровно — продолжаем охоту!'] },
      { type: 'sort', stage: 'play', title: 'Гласные и согласные', skill: 'vc', text: 'Разложи буквы по домикам: <b>гласные</b> поются, <b>согласные</b> — нет.', hint: 'Попробуй спеть букву: а-а-а. Если поётся — она гласная.',
        bins: [{ t: 'Гласные', icon: 'ear', color: '#D93A55' }, { t: 'Согласные', icon: 'hand', color: '#3D52D5' }],
        items: [{ t: 'А', b: 0, say: 'а' }, { t: 'О', b: 0, say: 'о' }, { t: 'У', b: 0, say: 'у' }, { t: 'И', b: 0, say: 'и' }, { t: 'М', b: 1, say: 'эм' }, { t: 'С', b: 1, say: 'эс' }, { t: 'Л', b: 1, say: 'эль' }, { t: 'К', b: 1, say: 'ка' }] },
      { type: 'choice', stage: 'logic', title: 'Лишняя буква (гласные/согласные)', skill: 'vc', keepOrder: true, text: 'Какая буква лишняя? Подумай: гласная она или согласная.', hint: 'Три буквы одной команды, а одна — из другой.',
        rounds: [{ options: ['А', 'О', 'М', 'У'], a: 2 }, { options: ['С', 'Т', 'И', 'К'], a: 2 }, { options: ['Ы', 'Л', 'А', 'О'], a: 1 }] },
      { type: 'multi', stage: 'play', title: 'Все такие буквы', skill: 'similar', hint: 'Проверь каждую карточку по очереди.',
        rounds: [{ text: 'Найди <b>все</b> буквы <b>О</b> и нажми «Проверить».', say: 'Найди все буквы о. Потом нажми зелёную кнопку «Проверить».', options: ['О', 'С', 'О', 'Э', 'О', 'Ю', 'Ф', 'О'], a: [0, 2, 4, 7] },
          { text: 'Найди <b>все</b> буквы <b>М</b>.', say: 'Найди все буквы эм.', options: ['М', 'Н', 'Л', 'М', 'А', 'М', 'Т', 'П'], a: [0, 3, 5] }] },
      { type: 'choice', stage: 'play', title: 'Картинка на букву', skill: 'sound', hint: 'Назови каждую картинку вслух.',
        rounds: [['М', ['mak', 'kot', 'dom']], ['Л', ['luna', 'ryba', 'syr']], ['С', ['syr', 'kit', 'ruka']], ['К', ['kit', 'mylo', 'tort']], ['Т', ['tort', 'dom', 'lama']]].map(function (r) {
          return { sample: { letter: r[0] }, text: 'Какое слово начинается с буквы <b>' + r[0] + '</b>?', say: 'Какое слово начинается с буквы ' + ln(r[0]) + '? Нажми на картинку.', options: r[1].map(function (p) { return { pic: p }; }), a: 0 };
        }) },
      { type: 'build', stage: 'train', title: 'Буквы по образцу', skill: 'letters', adapt: true, text: 'Собери буквы так же, как на образце.', hint: 'Бери буквы по порядку: первую, вторую, третью.',
        rounds: [{ sample: { word: 'МАК' }, target: ['М', 'А', 'К'], extra: ['Н', 'О'] }, { sample: { word: 'ДОМ' }, target: ['Д', 'О', 'М'], extra: ['Л', 'А'] }, { sample: { word: 'ЛУК' }, target: ['Л', 'У', 'К'], extra: ['Д', 'Ж'] }] },
      { type: 'choice', stage: 'train', title: 'Такое же сочетание', skill: 'similar', text: 'Найди такое же сочетание букв. Важен порядок!', hint: 'Какая буква стоит первой?',
        rounds: [{ sample: { word: 'АУ' }, options: ['АУ', 'УА', 'АО', 'ОУ'], a: 0 }, { sample: { word: 'МА' }, options: ['МА', 'АМ', 'МО', 'НА'], a: 0 }, { sample: { word: 'ОС' }, options: ['ОС', 'СО', 'ОТ', 'ОК'], a: 0 }] },
      { type: 'keypress', stage: 'play', title: 'Буквы на клавиатуре', skill: 'typing', hint: 'Подсветила нужную клавишу.',
        rounds: ['М', 'А', 'К', 'О'].map(function (l) { return { key: l, text: 'Найди на клавиатуре букву <b>' + l + '</b> и нажми.', say: 'Найди на клавиатуре букву ' + ln(l) + ' и нажми.' }; }) },
      { type: 'choice', stage: 'logic', title: 'Продолжи ряд', skill: 'logic', text: 'Что дальше? Продолжи ряд.', hint: 'Найди, что повторяется.',
        rounds: [{ sample: { seq: ['А', 'О', 'А', 'О', '?'] }, options: ['А', 'О', 'У'], a: 0 },
          { sample: { seq: ['М', 'М', 'С', 'М', 'М', '?'] }, options: ['М', 'С', 'Л'], a: 1 },
          { sample: { seq: [{ shape: 'circle', color: '#FF8A3D' }, { shape: 'square', color: '#5B6CFF' }, { shape: 'circle', color: '#FF8A3D' }, { shape: 'square', color: '#5B6CFF' }, '?'] }, options: [{ shape: 'circle', color: '#FF8A3D' }, { shape: 'square', color: '#5B6CFF' }, { shape: 'triangle', color: '#3FD0B4' }], a: 0 },
          { sample: { seq: ['А', 'О', 'У', 'А', 'О', '?'] }, options: ['А', 'О', 'У'], a: 2 }] },
      { type: 'choice', stage: 'logic', title: 'Что лишнее (картинки)', skill: 'logic', hint: 'Подумай, что общего у трёх картинок.',
        rounds: [{ text: 'Что лишнее? Три картинки — фрукты.', options: [{ pic: 'yabloko' }, { pic: 'grusha' }, { pic: 'banan' }, { pic: 'mashina' }], a: 3 },
          { text: 'Что лишнее? Три картинки — животные.', options: [{ pic: 'kot' }, { pic: 'zayac' }, { pic: 'slon' }, { pic: 'stol' }], a: 3 },
          { text: 'Что лишнее? Подумай сам!', options: [{ pic: 'luna' }, { pic: 'solnce' }, { pic: 'zvezda' }, { pic: 'myach' }], a: 3, hint: 'Луна, солнце и звезда — на небе.' }] },
      { type: 'match', stage: 'final', title: 'Итог: буква и картинка', skill: 'sound', text: 'Итоговое задание: соедини букву и картинку, которая на неё начинается.', hint: 'Назови картинку и послушай первый звук.',
        pairs: [['Л', { pic: 'lisa', say: 'лиса' }], ['С', { pic: 'slon', say: 'слон' }], ['Р', { pic: 'rak', say: 'рак' }], ['Т', { pic: 'tort', say: 'торт' }], ['Д', { pic: 'dom', say: 'дом' }]] }
    ]
  });

  /* ================= ЗАНЯТИЕ 3 ================= */
  function sylListen(s, opts) { return { sample: { listen: s.toLowerCase() }, say: 'Какой слог я сказал? ' + s.toLowerCase(), options: opts, a: opts.indexOf(s) }; }
  P.lessons.push({
    id: 'l3', title: 'Волшебная фабрика слогов', short: 'Фабрика слогов', icon: 'fabrika', scene: 'factory', char: 'hedgehog',
    topics: ['слияние букв', 'слоги с М, С, Л, Н, Т, К'],
    medal: { t: 'Мастер слогов', c: '#FF6B8B', i: 'puzzle' }, reward: { t: 'Розовый кристалл', c: '#FF6B8B' },
    endTitle: 'Слоги получаются!', endSay: 'Ура! Ты научился собирать и читать слоги!',
    steps: [
      { type: 'talk', stage: 'hello', mood: 'cheer', ill: 'fabrika', text: 'Привет! Я Ёжик <b>Слогоша</b>. На моей фабрике буквы дружат и становятся слогами!' },
      { type: 'talk', stage: 'explain', ill: 'char:hedgehog:happy', text: 'Секрет фабрики: согласная буква <b>бежит</b> к гласной — и получается <b>слог</b>!',
        points: [{ t: '<span style="color:#3D52D5;font-size:46px">М</span> + <span style="color:#D93A55;font-size:46px">А</span> = <b style="font-size:46px">МА</b>' }, { icon: 'run', t: 'Тянем первую букву и сразу поём вторую: м-м-ма!' }],
        say: 'Секрет фабрики: согласная буква бежит к гласной, и получается слог. Эм и а — получается ма. Тянем первую букву и сразу поём вторую: м-м-ма!' },
      { type: 'demo', stage: 'demo', parts: ['М', 'А'], sayParts: ['ммм', 'а'], sayWhole: 'ма', text: 'Смотри: я бегу от <b>М</b> к <b>А</b> и пою: м-м-ма! Получился слог <b>МА</b>.', say: 'Смотри: я бегу от буквы эм к букве а и пою: м-м-ма! Получился слог ма.' },
      { type: 'symachine', stage: 'train', cons: ['М'], vows: ['А', 'О', 'У', 'Ы', 'И'], text: 'Теперь ты! Нажимай на гласные — и я побегу к ним.', say: 'Теперь ты! Нажимай на розовые гласные буквы, и я побегу к ним. Слушай, какой слог получится.' },
      { type: 'choice', stage: 'train', title: 'Такой же слог', skill: 'syl', adapt: true, text: 'Найди такой же слог, как на образце.', hint: 'Сначала смотри на первую букву, потом на вторую.',
        rounds: [{ sample: { word: 'МО' }, options: ['МО', 'МУ', 'ОМ', 'МА'], a: 0 }, { sample: { word: 'МЫ' }, options: ['МЫ', 'МИ', 'ЫМ', 'МУ'], a: 0 }, { sample: { word: 'МУ' }, options: ['МУ', 'УМ', 'МО', 'МЫ'], a: 0 }, { sample: { word: 'МИ' }, options: ['МИ', 'ИМ', 'МЫ', 'НИ'], a: 0 }] },
      { type: 'choice', stage: 'train', title: 'Слог на слух', skill: 'syl', hint: 'Нажми «Послушай» ещё раз и сравни.', text: 'Послушай слог и нажми на него.',
        rounds: [sylListen('МО', ['МА', 'МО', 'МУ']), sylListen('МУ', ['МУ', 'МЫ', 'МО']), sylListen('МА', ['МО', 'МИ', 'МА']), sylListen('МЫ', ['МЫ', 'МУ', 'МИ']), sylListen('МИ', ['МА', 'МИ', 'МЫ'])] },
      { type: 'build', stage: 'play', title: 'Собери слог', skill: 'sylbuild', adapt: true, hint: 'Сначала согласная, потом гласная.',
        rounds: [['М', 'У', ['А', 'С']], ['М', 'А', ['О', 'Л']], ['М', 'Ы', ['И', 'Н']], ['М', 'И', ['Ы', 'Т']]].map(function (r) {
          var s = r[0] + r[1]; return { text: 'Собери слог <b>' + s + '</b>.', say: 'Собери слог ' + s.toLowerCase() + '.', target: [r[0], r[1]], extra: r[2] };
        }) },
      { type: 'symachine', stage: 'train', cons: ['С'], vows: ['А', 'О', 'У', 'Ы'], text: 'Новая буква — <b>С</b>! Собери с ней слоги.', say: 'Новая буква эс! Нажимай на гласные и собирай слоги.' },
      { type: 'memory', stage: 'play', title: 'Пары слогов', skill: 'syl', adapt: true, speak: true, text: 'Найди одинаковые слоги.',
        pairs: [['МА', 'МА'], ['МО', 'МО'], ['СА', 'СА'], ['СУ', 'СУ'], ['МУ', 'МУ'], ['СЫ', 'СЫ']] },
      { type: 'brk', stage: 'break', text: 'Физминутка на фабрике!', moves: ['Покрути руками, как колёса машин', 'Потопай ногами: топ-топ-топ', 'Хлопни в ладоши три раза', 'Сядь прямо — фабрика работает!'] },
      { type: 'symachine', stage: 'train', cons: ['Л'], vows: ['А', 'О', 'У', 'Ы', 'И'], text: 'Буква <b>Л</b> тоже хочет дружить с гласными!', say: 'Буква эль тоже хочет дружить с гласными! Собери слоги.' },
      { type: 'pop', stage: 'play', title: 'Пузыри со слогом ЛО', skill: 'syl', target: 'ЛО', others: ['ЛА', 'ЛУ', 'ОЛ', 'МО', 'СО'], need: 5, text: 'Лови пузыри со слогом <b>ЛО</b>!', say: 'Лови пузыри со слогом ло!', targetSay: 'Лови слог ло' },
      { type: 'choice', stage: 'play', title: 'Первый слог слова', skill: 'syl', adapt: true, hint: 'Скажи слово по слогам: лу-на.',
        rounds: [['luna', 'луна', 'лу-на', ['ЛУ', 'ЛА', 'ЛО']], ['mak', 'мак', 'мак', ['МА', 'МО', 'МУ']], ['sok', 'сок', 'сок', ['СО', 'СА', 'СУ']], ['mylo', 'мыло', 'мы-ло', ['МЫ', 'МИ', 'МА']], ['lisa', 'лиса', 'ли-са', ['ЛИ', 'ЛА', 'ЛУ']], ['syr', 'сыр', 'сыр', ['СЫ', 'СА', 'СО']]].map(function (r) {
          return { sample: { pic: r[0] }, text: 'Каким слогом начинается слово <b>' + r[1] + '</b>?', say: 'Каким слогом начинается слово ' + r[1] + '? ' + r[2] + '.', options: r[3], a: 0 };
        }) },
      { type: 'choice', stage: 'play', title: 'Прочитай слог — найди картинку', skill: 'syl', text: 'Прочитай слог. Какая картинка начинается с него?', hint: 'Назови все картинки вслух.',
        rounds: [{ sample: { word: 'СО' }, options: [{ pic: 'sok' }, { pic: 'mak' }, { pic: 'luna' }], a: 0 }, { sample: { word: 'ЛУ' }, options: [{ pic: 'luk' }, { pic: 'lisa' }, { pic: 'lama' }], a: 0 },
          { sample: { word: 'МА' }, options: [{ pic: 'mak' }, { pic: 'mylo' }, { pic: 'lisa' }], a: 0 }, { sample: { word: 'СЫ' }, options: [{ pic: 'syr' }, { pic: 'sok' }, { pic: 'sani' }], a: 0 }, { sample: { word: 'ЛИ' }, options: [{ pic: 'limon' }, { pic: 'luna' }, { pic: 'lodka' }], a: 0 }] },
      { type: 'sort', stage: 'play', title: 'Слоги с М и С', skill: 'syl', text: 'Разложи слоги: с буквой <b>М</b> — налево, с буквой <b>С</b> — направо.', say: 'Разложи слоги: с буквой эм налево, с буквой эс направо.',
        bins: [{ t: 'Слоги с М' }, { t: 'Слоги с С' }], items: [{ t: 'МА', b: 0 }, { t: 'МО', b: 0 }, { t: 'МЫ', b: 0 }, { t: 'СУ', b: 1 }, { t: 'СА', b: 1 }, { t: 'СЫ', b: 1 }] },
      { type: 'choice', stage: 'logic', title: 'Продолжи ряд слогов', skill: 'logic', text: 'Что дальше? Продолжи ряд.', hint: 'Что повторяется снова и снова?',
        rounds: [{ sample: { seq: ['МА', 'МО', 'МА', 'МО', '?'] }, options: ['МА', 'МО', 'МУ'], a: 0 }, { sample: { seq: ['СА', 'СО', 'СУ', 'СА', 'СО', '?'] }, options: ['СА', 'СУ', 'СЫ'], a: 1 },
          { sample: { seq: [{ shape: 'triangle', color: '#FFC531' }, { shape: 'circle', color: '#3FD0B4' }, { shape: 'circle', color: '#3FD0B4' }, { shape: 'triangle', color: '#FFC531' }, { shape: 'circle', color: '#3FD0B4' }, { shape: 'circle', color: '#3FD0B4' }, '?'] }, options: [{ shape: 'circle', color: '#3FD0B4' }, { shape: 'triangle', color: '#FFC531' }, { shape: 'star', color: '#FF6B8B' }], a: 1 }] },
      { type: 'symachine', stage: 'hard', cons: ['Н', 'Т', 'К'], vows: ['А', 'О', 'У'], text: 'Новые буквы <b>Н</b>, <b>Т</b>, <b>К</b>! Выбери букву сверху, потом гласную.', say: 'Новые буквы: эн, тэ и ка! Нажми на букву сверху, а потом на гласные. Собери все слоги.' },
      { type: 'type', stage: 'play', title: 'Напечатай слог', skill: 'typing', text: 'Напечатай слог на клавиатуре.', hint: 'Найди первую букву, потом вторую.',
        rounds: ['МА', 'СО', 'ЛУ'].map(function (s) { return { sample: { word: s }, answer: s, text: 'Напечатай слог <b>' + s + '</b>.', say: 'Напечатай слог ' + s.toLowerCase() + '.' }; }) },
      { type: 'multi', stage: 'hard', title: 'Все слоги с буквой', skill: 'syl', hint: 'Смотри на гласную в каждом слоге.',
        rounds: [{ text: 'Выбери <b>все</b> слоги с буквой <b>А</b>.', say: 'Выбери все слоги с буквой а. Потом нажми «Проверить».', options: ['МА', 'СО', 'ЛА', 'МУ', 'НА', 'ТЫ', 'КО'], a: [0, 2, 4] },
          { text: 'Выбери <b>все</b> слоги с буквой <b>У</b>.', say: 'Выбери все слоги с буквой у.', options: ['МУ', 'СА', 'ЛУ', 'НО', 'ТУ', 'КИ'], a: [0, 2, 4] }] },
      { type: 'build', stage: 'hard', title: 'Слог на слух', skill: 'sylbuild', adapt: true, text: 'Послушай и собери слог из букв.', hint: 'Какой звук ты слышишь первым?',
        rounds: [['но', ['Н', 'О'], ['М', 'А', 'У']], ['ту', ['Т', 'У'], ['К', 'А', 'О']], ['ка', ['К', 'А'], ['Т', 'О', 'Н']]].map(function (r) { return { sample: { listen: r[0] }, say: 'Послушай и собери слог ' + r[0], target: r[1], extra: r[2] }; }) },
      { type: 'choice', stage: 'final', title: 'Лишний слог', skill: 'syl', keepOrder: true, text: 'Найди лишний слог.', hint: 'Прочитай каждый слог.',
        rounds: [{ options: ['МА', 'МА', 'МУ', 'МА'], a: 2 }, { options: ['СО', 'СО', 'СО', 'ОС'], a: 3 }, { options: ['ЛУ', 'НУ', 'ЛУ', 'ЛУ'], a: 1 }] },
      { type: 'instr', stage: 'final', guided: true, title: 'Слоги по порядку', skill: 'instr', text: 'Итоговое задание: выполни инструкцию по порядку.', say: 'Итоговое задание. Сначала нажми на слог ма. Потом на слог со. Потом на слог лу.',
        items: [{ id: 'ma', t: 'МА' }, { id: 'so', t: 'СО' }, { id: 'lu', t: 'ЛУ' }, { id: 'mo', t: 'МО' }, { id: 'sa', t: 'СА' }, { id: 'la', t: 'ЛА' }],
        steps: [{ t: 'Нажми на слог <b>МА</b>', target: 'ma' }, { t: 'Потом на слог <b>СО</b>', target: 'so' }, { t: 'Потом на слог <b>ЛУ</b>', target: 'lu' }] }
    ]
  });

  /* ================= ЗАНЯТИЕ 4 ================= */
  P.lessons.push({
    id: 'l4', title: 'Собираем первые слова', short: 'Город слов', icon: 'gorod', scene: 'town',
    topics: ['слова из слогов', 'слова из букв', 'смысл слова'],
    medal: { t: 'Строитель слов', c: '#FFB31A', i: 'puzzle' }, reward: { t: 'Золотой кристалл', c: '#FFB31A' },
    endTitle: 'Ты читаешь слова!', endSay: 'Ура! Ты собрал и прочитал свои первые слова!',
    steps: [
      { type: 'talk', stage: 'hello', mood: 'cheer', ill: 'gorod', text: 'Мы в <b>Городе слов</b>! Здесь из слогов строят целые слова.' },
      { type: 'demo', stage: 'demo', parts: ['МА', 'МА'], sayParts: ['ма', 'ма'], sayWhole: 'мама', text: 'Смотри: <b>МА</b> и <b>МА</b> — получается слово <b>МАМА</b>!', say: 'Смотри: ма и ма. Получается слово мама!' },
      { type: 'build', stage: 'train', title: 'Слово из слогов', skill: 'words', adapt: true, speakPieces: true, hint: 'Скажи слово по слогам, хлопая в ладоши.',
        rounds: [['mama', 'маму', 'МАМА', ['МА', 'МА'], ['МО']], ['luna', 'луну', 'ЛУНА', ['ЛУ', 'НА'], ['ЛА']], ['ruka', 'руку', 'РУКА', ['РУ', 'КА'], ['РЫ']], ['lisa', 'лису', 'ЛИСА', ['ЛИ', 'СА'], ['СО']], ['mylo', 'мыло', 'МЫЛО', ['МЫ', 'ЛО'], ['МУ']]].map(function (r) {
          return { sample: { pic: r[0] }, target: r[3], extra: r[4], text: 'Собери слово из слогов.', say: 'Собери слово из слогов. На картинке ' + r[2].toLowerCase() + '.', after: r[2].toLowerCase() };
        }) },
      { type: 'choice', stage: 'play', title: 'Прочитай слово — найди картинку', skill: 'meaning', adapt: true, text: 'Прочитай слово и найди картинку.', hint: 'Читай по буквам медленно, потом быстро.',
        rounds: [['КОТ', ['kot', 'kit', 'sok', 'krot']], ['КИТ', ['kit', 'kot', 'tort', 'luk']], ['СЫР', ['syr', 'sok', 'som', 'luk']], ['ДОМ', ['dom', 'som', 'tort', 'most']], ['ТОРТ', ['tort', 'krot', 'kot', 'stol']], ['КРОТ', ['krot', 'kot', 'tort', 'kit']]].map(function (r) {
          return { sample: { word: r[0] }, say: 'Прочитай слово и найди картинку.', options: r[1].map(function (p) { return { pic: p }; }), a: 0 };
        }) },
      { type: 'choice', stage: 'play', title: 'Найди слово на слух', skill: 'words', text: 'Послушай слово и найди его.', hint: 'Сравни первую букву каждого слова.',
        rounds: [['сыр', ['СЫР', 'СОК', 'СОМ']], ['лук', ['ЛУК', 'МАК', 'РАК']], ['кит', ['КИТ', 'КОТ', 'ТОК']], ['мост', ['МОСТ', 'ТОРТ', 'КРОТ']]].map(function (r) { return { sample: { listen: r[0] }, say: 'Найди слово ' + r[0], options: r[1], a: 0 }; }) },
      { type: 'order', stage: 'play', title: 'Слоги по порядку', skill: 'words', speakPieces: true, text: 'Расставь слоги по порядку, чтобы получилось слово.', hint: 'Какой слог ты слышишь в начале слова?',
        rounds: [['limon', 'лимон', ['ЛИ', 'МОН']], ['kukla', 'кукла', ['КУК', 'ЛА']], ['lodka', 'лодка', ['ЛОД', 'КА']], ['sani', 'сани', ['СА', 'НИ']]].map(function (r) { return { sample: { pic: r[0] }, target: r[2], say: 'Расставь слоги по порядку. На картинке ' + r[1] + '.', after: r[1] }; }) },
      { type: 'brk', stage: 'break', text: 'Физминутка в городе!', moves: ['Шагаем на месте, как по улице', 'Руки в стороны — мы самолёты', 'Тянемся вверх, как высокие дома', 'Садимся — строим новые слова!'] },
      { type: 'fill', stage: 'play', title: 'Пропущенный слог', skill: 'words', text: 'Какого слога не хватает? Перетащи его.', hint: 'Посмотри на картинку и скажи слово.',
        rounds: [{ sample: { pic: 'luna' }, parts: ['ЛУ', { g: 0 }], options: ['НА', 'МА', 'СА'], answers: ['НА'] }, { sample: { pic: 'ruka' }, parts: ['РУ', { g: 0 }], options: ['КА', 'ЛА', 'МА'], answers: ['КА'] },
          { sample: { pic: 'lisa' }, parts: [{ g: 0 }, 'СА'], options: ['ЛИ', 'ЛУ', 'МИ'], answers: ['ЛИ'] }, { sample: { pic: 'mylo' }, parts: ['МЫ', { g: 0 }], options: ['ЛО', 'ЛА', 'НО'], answers: ['ЛО'] }] },
      { type: 'build', stage: 'play', title: 'Слово из букв', skill: 'words', adapt: true, text: 'Собери слово из букв.', hint: 'Скажи слово медленно и слушай каждый звук.',
        rounds: [['kot', 'кот', ['К', 'О', 'Т'], ['Д', 'А']], ['dom', 'дом', ['Д', 'О', 'М'], ['Т', 'Н']], ['sok', 'сок', ['С', 'О', 'К'], ['М', 'У']], ['rak', 'рак', ['Р', 'А', 'К'], ['Л', 'О']], ['syr', 'сыр', ['С', 'Ы', 'Р'], ['И', 'Л']]].map(function (r) {
          return { sample: { pic: r[0] }, target: r[2], extra: r[3], say: 'Собери слово из букв. На картинке ' + r[1] + '.', after: r[1] };
        }) },
      { type: 'match', stage: 'play', title: 'Слово и картинка', skill: 'meaning', text: 'Соедини слово и картинку.', hint: 'Прочитай слово по слогам.',
        pairs: [['КИТ', { pic: 'kit' }], ['СЛОН', { pic: 'slon' }], ['ТОРТ', { pic: 'tort' }], ['ЛОДКА', { pic: 'lodka' }]] },
      { type: 'choice', stage: 'logic', title: 'Лишнее слово', skill: 'meaning', hint: 'Прочитай все слова. Я покажу картинки-подсказки.',
        rounds: [{ text: 'Прочитай слова. Какое лишнее? Три слова — животные.', options: [{ t: 'КОТ', hpic: 'kot' }, { t: 'СЛОН', hpic: 'slon' }, { t: 'ЛИСА', hpic: 'lisa' }, { t: 'ЛУК', hpic: 'luk' }], a: 3 },
          { text: 'Какое слово лишнее? Три — это еда.', options: [{ t: 'ЛИМОН', hpic: 'limon' }, { t: 'ТОРТ', hpic: 'tort' }, { t: 'СЫР', hpic: 'syr' }, { t: 'СТОЛ', hpic: 'stol' }], a: 3 }] },
      { type: 'sort', stage: 'logic', title: 'Можно съесть или нет', skill: 'meaning', text: 'Прочитай слово. Его можно съесть? Перетащи в нужную корзинку.', hint: 'Нажми на слово — я его прочитаю.',
        bins: [{ t: 'Можно съесть', pic: 'yabloko' }, { t: 'Нельзя съесть', pic: 'stol' }],
        items: [{ t: 'СЫР', b: 0 }, { t: 'ТОРТ', b: 0 }, { t: 'ЛИМОН', b: 0 }, { t: 'ЛУК', b: 0 }, { t: 'СТОЛ', b: 1 }, { t: 'МОСТ', b: 1 }, { t: 'КУКЛА', b: 1 }, { t: 'ЛОДКА', b: 1 }] },
      { type: 'type', stage: 'play', title: 'Напечатай слово', skill: 'typing', text: 'Напечатай слово по образцу.', hint: 'Печатай буквы по одной слева направо.',
        rounds: ['КОТ', 'ДОМ', 'МАМА'].map(function (w) { return { sample: { word: w }, answer: w, say: 'Напечатай слово ' + w.toLowerCase() + '.' }; }) },
      { type: 'choice', stage: 'play', title: 'Загадки', skill: 'meaning', text: 'Послушай загадку и выбери слово-отгадку.', hint: 'Нажми «Послушай» ещё раз.',
        rounds: [['Огромный, живёт в море и пускает фонтан.', ['КИТ', 'КОТ', 'ТОРТ']], ['Рыжая, пушистая, с длинным хвостом. Живёт в лесу.', ['ЛИСА', 'ЛУНА', 'ЛАМА']], ['Светит ночью на небе.', ['ЛУНА', 'ЛУК', 'ЛИСА']], ['Сладкий, со свечками, бывает на день рождения.', ['ТОРТ', 'КРОТ', 'СТОЛ']]].map(function (r) {
          return { sample: { listen: r[0] }, say: 'Загадка. ' + r[0] + ' Выбери слово.', options: r[1], a: 0 };
        }) },
      { type: 'instr', stage: 'play', guided: true, title: 'Слушай и делай', skill: 'instr', text: 'Прочитай и выполни по порядку.',
        items: [{ id: 'kot', pic: 'kot' }, { id: 'dom', pic: 'dom' }, { id: 'luna', pic: 'luna' }, { id: 'tort', pic: 'tort' }, { id: 'slon', pic: 'slon' }, { id: 'lodka', pic: 'lodka' }],
        rounds: [{ steps: [{ t: 'Нажми на <b>КОТА</b>', target: 'kot' }, { t: 'Потом нажми на <b>ДОМ</b>', target: 'dom' }], say: 'Нажми на кота. Потом нажми на дом.' },
          { steps: [{ t: 'Нажми на <b>ЛУНУ</b>', target: 'luna' }, { t: 'Потом на <b>ТОРТ</b>', target: 'tort' }, { t: 'Потом на <b>СЛОНА</b>', target: 'slon' }], say: 'Нажми на луну. Потом на торт. Потом на слона.' }] },
      { type: 'choice', stage: 'hard', title: 'Предложение и картинка', skill: 'meaning', text: 'Прочитай предложение и найди картинку.', hint: 'Главное слово — последнее.',
        rounds: [['Тут кот.', ['kot', 'kit', 'krot']], ['Там слон.', ['slon', 'som', 'stol']], ['Тут лодка.', ['lodka', 'kukla', 'luna']], ['Там торт.', ['tort', 'krot', 'kot']]].map(function (r) {
          return { sample: { text: r[0] }, say: 'Прочитай предложение и найди картинку.', options: r[1].map(function (p) { return { pic: p }; }), a: 0 };
        }) },
      { type: 'build', stage: 'final', title: 'Итог: длинное слово', skill: 'words', speakPieces: true, text: 'Итоговое задание: собери слово и прочитай его.', hint: 'Есть лишние слоги! Смотри на картинку.',
        rounds: [{ sample: { pic: 'limon' }, target: ['ЛИ', 'МОН'], extra: ['ЛА', 'МАН'], after: 'лимон' }, { sample: { pic: 'kukla' }, target: ['КУК', 'ЛА'], extra: ['КОК', 'ЛО'], after: 'кукла' }] }
    ]
  });

  /* ================= ЗАНЯТИЕ 5 ================= */
  P.lessons.push({
    id: 'l5', title: 'Большое приключение читателя', short: 'Замок читателя', icon: 'zamok', scene: 'castle',
    topics: ['буквы', 'слоги', 'слова', 'инструкции', 'логика'],
    medal: { t: 'Великий читатель', c: '#8B6CFF', i: 'trophy' }, reward: { t: 'Фиолетовый кристалл', c: '#8B6CFF' },
    endTitle: 'Сокровищница открыта!', endSay: 'Ура! Ты прошёл все испытания и открыл сокровищницу!',
    steps: [
      { type: 'talk', stage: 'quest', quest: 0, mood: 'cheer', text: 'Это <b>Замок читателя</b>! Пройди 6 испытаний, чтобы открыть сокровищницу. Первое — <b>Ворота букв</b>.' },
      { type: 'pop', stage: 'quest', title: 'Ворота: пузыри с Т', skill: 'letters', target: 'Т', others: ['Г', 'П', 'Ш', 'Л', 'И'], need: 6, text: 'Лови пузыри с буквой <b>Т</b>!', say: 'Лови пузыри с буквой тэ!', targetSay: 'Лови букву тэ' },
      { type: 'choice', stage: 'quest', title: 'Ворота: похожие буквы', skill: 'similar', text: 'Найди точно такую же букву.', hint: 'Сравни палочки и хвостики.',
        rounds: [{ sample: { letter: 'Щ' }, options: ['Ш', 'Щ', 'Ц', 'Ч'], a: 1 }, { sample: { letter: 'Л' }, options: ['Д', 'П', 'Л', 'А'], a: 2 }, { sample: { letter: 'Ю' }, options: ['О', 'Ю', 'С', 'Э'], a: 1 }] },
      { type: 'choice', stage: 'quest', title: 'Ворота: первая буква', skill: 'sound', adapt: true, hint: 'Скажи слово и послушай первый звук.',
        rounds: [['slon', 'слон', ['С', 'Л', 'Н', 'О']], ['rak', 'рак', ['Р', 'К', 'А', 'Л']], ['kit', 'кит', ['К', 'Т', 'И', 'Н']]].map(function (r) {
          return { sample: { pic: r[0] }, text: 'С какой буквы начинается слово <b>' + r[1] + '</b>?', say: 'С какой буквы начинается слово ' + r[1] + '?', options: r[2], a: 0 };
        }) },
      { type: 'talk', stage: 'quest', quest: 1, mood: 'cheer', text: 'Ворота открыты! Следующее испытание — <b>Мост слогов</b>.' },
      { type: 'choice', stage: 'quest', title: 'Мост: слог на слух', skill: 'syl', text: 'Послушай слог и нажми на него.', hint: 'Нажми «Послушай» ещё раз.',
        rounds: [sylListen('ЛУ', ['ЛУ', 'ЛА', 'ЛО']), sylListen('СЫ', ['СА', 'СЫ', 'СО']), sylListen('КО', ['КА', 'КУ', 'КО'])] },
      { type: 'build', stage: 'quest', title: 'Мост: собери слог', skill: 'sylbuild', adapt: true, text: 'Послушай и собери слог.', hint: 'Сначала согласная, потом гласная.',
        rounds: [{ sample: { listen: 'ми' }, say: 'Собери слог ми', target: ['М', 'И'], extra: ['Ы', 'Н'] }, { sample: { listen: 'ло' }, say: 'Собери слог ло', target: ['Л', 'О'], extra: ['А', 'Д'] }] },
      { type: 'talk', stage: 'quest', quest: 2, mood: 'cheer', text: 'Мост позади! Впереди <b>Башня слов</b>.' },
      { type: 'build', stage: 'quest', title: 'Башня: слово из слогов', skill: 'words', adapt: true, speakPieces: true, text: 'Собери слово из слогов.', hint: 'Посмотри на картинку.',
        rounds: [{ sample: { pic: 'noty' }, target: ['НО', 'ТЫ'], extra: ['НА', 'ТУ'], after: 'ноты' }, { sample: { pic: 'lama' }, target: ['ЛА', 'МА'], extra: ['ЛО', 'МО'], after: 'лама' }] },
      { type: 'choice', stage: 'quest', title: 'Башня: слово и картинка', skill: 'meaning', text: 'Прочитай слово и найди картинку.', hint: 'Читай по слогам.',
        rounds: [['МОСТ', ['most', 'tort', 'kot']], ['КУКЛА', ['kukla', 'lodka', 'lama']], ['САНИ', ['sani', 'syr', 'slon']]].map(function (r) { return { sample: { word: r[0] }, options: r[1].map(function (p) { return { pic: p }; }), a: 0 }; }) },
      { type: 'type', stage: 'quest', title: 'Башня: напечатай слово', skill: 'typing', minLevel: 2, text: 'Что на картинке? Напечатай это слово.', hint: 'Скажи слово медленно и печатай звук за звуком.',
        rounds: [{ sample: { pic: 'kit' }, answer: 'КИТ', say: 'Что на картинке? Напечатай это слово.' }, { sample: { pic: 'sok' }, answer: 'СОК' }] },
      { type: 'type', stage: 'quest', title: 'Башня: напечатай по образцу', skill: 'typing', maxLevel: 1, text: 'Напечатай слово по образцу.', hint: 'Подсвечу нужную клавишу.',
        rounds: [{ sample: { word: 'КИТ' }, answer: 'КИТ', say: 'Напечатай слово кит.' }, { sample: { word: 'СОК' }, answer: 'СОК', say: 'Напечатай слово сок.' }] },
      { type: 'talk', stage: 'quest', quest: 3, mood: 'cheer', text: 'Башня покорена! Теперь — <b>Сад загадок</b>.' },
      { type: 'choice', stage: 'logic', title: 'Сад: что дальше', skill: 'logic', text: 'Что дальше? Продолжи ряд.', hint: 'Найди, что повторяется.',
        rounds: [{ sample: { seq: [{ shape: 'star', color: '#FFC531' }, { shape: 'heart', color: '#FF6B8B' }, { shape: 'star', color: '#FFC531' }, { shape: 'heart', color: '#FF6B8B' }, '?'] }, options: [{ shape: 'heart', color: '#FF6B8B' }, { shape: 'star', color: '#FFC531' }, { shape: 'circle', color: '#5B6CFF' }], a: 1 },
          { sample: { seq: [{ pic: 'yabloko' }, { pic: 'grusha' }, { pic: 'grusha' }, { pic: 'yabloko' }, { pic: 'grusha' }, { pic: 'grusha' }, '?'] }, options: [{ pic: 'grusha' }, { pic: 'yabloko' }, { pic: 'banan' }], a: 1 },
          { sample: { seq: [{ dice: 1 }, { dice: 2 }, { dice: 3 }, '?'] }, options: [{ dice: 3 }, { dice: 4 }, { dice: 6 }], a: 1, hint: 'Каждый раз точек становится на одну больше.' }] },
      { type: 'choice', stage: 'logic', title: 'Сад: что лишнее', skill: 'logic', hint: 'Что общего у трёх картинок?',
        rounds: [{ text: 'Что лишнее?', options: [{ pic: 'kot' }, { pic: 'lisa' }, { pic: 'zayac' }, { pic: 'mashina' }], a: 3 }, { text: 'Что лишнее?', options: [{ pic: 'syr' }, { pic: 'tort' }, { pic: 'limon' }, { pic: 'kukla' }], a: 3 }] },
      { type: 'memory', stage: 'logic', title: 'Сад: картинка и слово', skill: 'meaning', adapt: true, text: 'Найди пары: картинку и её слово.', hint: 'Запоминай, где лежат карточки.',
        pairs: [[{ pic: 'kot' }, 'КОТ'], [{ pic: 'dom' }, 'ДОМ'], [{ pic: 'mak' }, 'МАК'], [{ pic: 'sok' }, 'СОК'], [{ pic: 'luk' }, 'ЛУК']] },
      { type: 'talk', stage: 'quest', quest: 4, mood: 'cheer', text: 'Загадки разгаданы! Это <b>Комната инструкций</b>. Читай и выполняй по порядку!' },
      { type: 'instr', stage: 'quest', title: 'Комната: три шага', skill: 'instr', text: 'Прочитай инструкцию и выполни все шаги по порядку.', say: 'Нажми на лису. Потом на луну. Потом на дом.',
        items: [{ id: 'kot', pic: 'kot' }, { id: 'dom', pic: 'dom' }, { id: 'luna', pic: 'luna' }, { id: 'tort', pic: 'tort' }, { id: 'kit', pic: 'kit' }, { id: 'lisa', pic: 'lisa' }],
        steps: [{ t: 'Нажми на <b>ЛИСУ</b>', target: 'lisa' }, { t: 'Потом на <b>ЛУНУ</b>', target: 'luna' }, { t: 'Потом на <b>ДОМ</b>', target: 'dom' }] },
      { type: 'choice', stage: 'quest', title: 'Комната: понимание инструкции', skill: 'instr', keepOrder: true, hint: 'Считай слева направо: первая, вторая, третья.',
        rounds: [{ text: 'Нажми на <b>третью</b> картинку.', options: [{ pic: 'kot' }, { pic: 'dom' }, { pic: 'sok' }, { pic: 'mak' }], a: 2 },
          { text: 'Нажми на <b>первую</b> букву слова ЛУНА.', say: 'Нажми на первую букву слова луна.', options: ['Л', 'У', 'Н', 'А'], a: 0 },
          { text: 'Нажми на <b>последнюю</b> букву слова КОТ.', say: 'Нажми на последнюю букву слова кот.', options: ['К', 'О', 'Т'], a: 2 }] },
      { type: 'talk', stage: 'quest', quest: 5, mood: 'cheer', text: 'Последнее испытание — <b>Сокровищница</b>!' },
      { type: 'choice', stage: 'final', title: 'Сокровищница: предложение', skill: 'meaning', text: 'Прочитай предложение и найди картинку.', hint: 'Прочитай последнее слово очень внимательно.',
        rounds: [['Тут кит.', ['kit', 'kot', 'krot']], ['Там лиса.', ['lisa', 'lama', 'luna']], ['Тут мама.', ['mama', 'mylo', 'mak']]].map(function (r) { return { sample: { text: r[0] }, options: r[1].map(function (p) { return { pic: p }; }), a: 0 }; }) },
      { type: 'build', stage: 'final', title: 'Волшебное слово', skill: 'words', adapt: true, sample: { pic: 'sunduk' }, target: ['К', 'Л', 'А', 'Д'], extra: ['Т', 'О'], text: 'Собери волшебное слово <b>КЛАД</b>, чтобы открыть сундук!', say: 'Собери волшебное слово клад, чтобы открыть сундук!', after: 'клад! Сундук открыт!' },
      { type: 'talk', stage: 'quest', quest: 6, mood: 'cheer', ill: 'sunduk', text: 'Сокровищница открыта! Ты настоящий <b>читатель</b>! Забирай свою награду и диплом.' }
    ]
  });
})();
