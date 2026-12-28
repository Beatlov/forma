# Реестр зависимостей «Формы» 0.15.8

[Выводы и методика](AUDIT_16_1_1.md) · [Воспроизведение](AUDIT_METHOD.md)

## Связи областей

Число после названия — количество различных пар «источник → адресат». Включены ссылки на функции, переданные как значения. Внутренние связи показаны отдельно. Пуск учитывается как один источник.

| Область | Узлов | Внутренних связей | Внешние зависимости |
|---|---:|---:|---|
| Пуск | 1 | 0 | UI 5, Модель 2, Пути 2, Торговля 2, Сохранения 2, Склад 1, Рынок 1, Финансы 1, Заказы 1, Процессы 1, Цикл 1 |
| Графика | 15 | 30 | Пути 9, UI 4, Стройка 3, Торговля 2, Карта 2, Склад 1 |
| UI | 76 | 195 | Торговля 27, Заказы 9, Пути 9, Филиалы 7, Мир 6, Финансы 6, Карта 6, Склад 4, Сохранения 3, Каталог 3, Процессы 3, Стройка 2, Рынок 1, Модель 1 |
| Пути | 12 | 17 | Мир 1, Торговля 1 |
| Модель | 2 | 0 | — |
| Стройка | 20 | 25 | Пути 25, UI 8, Торговля 4, Финансы 2, Карта 2, Каталог 1 |
| Склад | 10 | 6 | UI 3, Пути 1, Финансы 1 |
| Процессы | 4 | 4 | Склад 6, Заказы 5, UI 4, Пути 2, Торговля 2, Финансы 1 |
| Торговля | 45 | 65 | Пути 16, UI 15, Склад 13, Финансы 3, Заказы 1, Рынок 1 |
| Рынок | 5 | 2 | Торговля 9, Финансы 2, Заказы 2, UI 1, Мир 1 |
| Мир | 6 | 6 | UI 4, Пути 3, Филиалы 1, Финансы 1, Сохранения 1 |
| Финансы | 10 | 8 | Мир 2, UI 2, Заказы 1, Склад 1 |
| Заказы | 7 | 2 | Процессы 1, UI 1 |
| Филиалы | 12 | 17 | UI 10, Склад 5, Мир 2, Заказы 2, Финансы 2, Сохранения 1, Модель 1 |
| Цикл | 2 | 2 | Филиалы 2, Финансы 1, Процессы 1, Торговля 1, Заказы 1, Склад 1, Графика 1, UI 1 |
| Сохранения | 18 | 21 | UI 18, Финансы 2, Торговля 1 |
| Каталог | 12 | 12 | UI 11, Графика 3, Стройка 1, Модель 1 |
| Карта | 38 | 81 | UI 40, Торговля 7, Каталог 5, Пути 4, Стройка 3, Графика 2, Модель 1, Склад 1 |

## Функции и обработчики

Строки относятся к [исходному файлу](https://github.com/Beatlov/forma/blob/ef8f4e4745fb96ab1c12335c53ef5dc0e0ac13c3/index.html). fn — объявление, λ — выражение, event — присваивание обработчика. Вложенные функции перечислены под владельцем и учтены в его зависимостях. «Состояние» включает глобальные данные и константы, без разделения чтения и записи. «Среда» — прямые обращения к выбранным API.

### Пуск

| Строка | Имя | Вызовы | Ссылки как значения | Состояние | Среда | Вложенные |
|---:|---|---|---|---|---|---|
| 172 | `«пуск»` старт | $, obj, W, edge, hire, put, marketState, startBooks, retail, newOrders, save, resumeGame, cancel, availableZone, onresize, sizeText, velocity, openTab | frame | cm, D, cv, G, H, devSuffix, workerAccess, tradeNeed, T, categories, categoryKey, category | document, location, setInterval, localStorage, performance, requestAnimationFrame | λ@686, λ@687, λ@1721, λ@2003 |
### Графика

| Строка | Имя | Вызовы | Ссылки как значения | Состояние | Среда | Вложенные |
|---:|---|---|---|---|---|---|
| 173 | `fresh` fn | — | — | matrix, c | — | — |
| 178 | `draw` fn | W, paintWorld | — | c, px, raster, yard, cv, ox, z, oy | — | — |
| 187 | `art` fn | fresh | — | tiles, line, c | document | fill@192, cut@193, block@198 |
| 210 | `floorPlan` fn | W, art | — | yard, line, iron | — | λ@212, rand@214, bush@226 |
| 252 | `sprite` fn | spec, art | — | D, px, line, oak, iron, paper, steel, pine, sea, honey, cherry | — | λ@255, plate@256, wood@257, carton@266, bolts@271 |
| 364 | `portrait` fn | $, fresh, sprite, person | — | px, c, G, starterTill, colors | document | — |
| 579 | `paintEdges` fn | r, wall, fmt | — | tool | — | — |
| 589 | `wall` fn | W, edge, fresh, r | — | G, H, c, line, iron, steel | — | — |
| 613 | `walls` fn | wall, W, r | — | G, H, line | — | — |
| 1206 | `shopDraw` fn | tills, zone, r, sprite, person, box | — | G, tab, lane, desk, routes, ink | — | — |
| 2650 | `drawBuild` fn | $, hit, paintEdges, edgePlan, ghost, lockReason, placement, sprite, r, fmt | — | tab, tool, noTool, hover, pointer, drag, T, moving, c, z, ox, oy, panel | innerWidth, innerHeight | — |
| 2691 | `r` fn | — | — | matrix, c | — | — |
| 2699 | `box` fn | r | — | ink | — | — |
| 2701 | `person` fn | hit, W, art | — | facing, colors, G, line, steel | — | λ@2711 |
| 2747 | `paintWorld` fn | fresh, r, floorPlan, sprite, walls, shopDraw, W, person, paintSelection, drawBuild | — | raster, yard, c, px, G, grid, z, colors, routes, ink | — | λ@2752 |
### UI

| Строка | Имя | Вызовы | Ссылки как значения | Состояние | Среда | Вложенные |
|---:|---|---|---|---|---|---|
| 379 | `$` λ | — | — | — | document | — |
| 379 | `fmt` λ | — | — | — | — | — |
| 379 | `esc` λ | — | — | — | — | — |
| 379 | `btn` λ | — | — | — | — | — |
| 381 | `sizeText` λ | — | — | cm | — | — |
| 388 | `say` fn | $ | — | toast | clearTimeout, setTimeout | λ@388 |
| 682 | `packFields` fn | field | — | — | — | — |
| 683 | `packing` fn | num | — | — | — | — |
| 684 | `detail` fn | label, spec | — | T | — | — |
| 685 | `summary` fn | bins | — | — | — | λ@685, λ@685, λ@685 |
| 797 | `saleSelect` fn | opt | — | — | — | λ@798 |
| 800 | `readPlan` fn | $ | — | — | — | λ@800 |
| 801 | `customMode` fn | readPlan, rack, $, compatible | — | edit, plans | — | — |
| 808 | `selectPlan` fn | $, customMode | — | — | — | λ@810 |
| 812 | `keepPlan` fn | $, readPlan, compatible, rack, say | — | edit, G, modes | — | λ@816 |
| 819 | `applyRack` fn | rack, num, readPlan, displays, $, locked, say, compatible, rackBusy, openTab | — | edit, G | — | λ@821, λ@823, λ@824, λ@825 |
| 833 | `rackTitle` fn | — | — | T | — | — |
| 834 | `rackEditor` fn | defaultMode, btn, sec, rackTitle, locked, esc, field, offer, compatible, saleSelect, displays | — | modes, plans, G | — | λ@836, λ@837, λ@839, λ@845, λ@845 |
| 848 | `floorPanel` fn | displays, sec, btn, rackTitle, esc, modeName, fmt, opt | — | G | — | λ@850, λ@851, λ@851 |
| 1045 | `registerView` fn | queueAt, walkFrom | — | G, entrance | — | λ@1048 |
| 1050 | `hallPanel` fn | sec, btn | — | — | — | — |
| 1053 | `hallStats` fn | fmt, counters | registerView | G | — | — |
| 1057 | `inspectObject` fn | walkFrom, registerView, btn, esc, detail, W, sec | — | G, entrance, T | — | λ@1062 |
| 1159 | `marketPanel` fn | sec, locked, esc, btn, fmt | — | G, channels | — | λ@1160, λ@1160 |
| 1162 | `marketHud` fn | stores, $, sec, locked, esc, offer, fmt | — | G, channels | — | λ@1163, pct@1164, λ@1165, λ@1165, λ@1166, λ@1166, λ@1166, λ@1167, λ@1167, λ@1167, λ@1168, λ@1169 |
| 1191 | `shopPanel` fn | rack, rackEditor, hallPanel, floorPanel, sec, counters, btn, locked, offer, esc, locations, field, fmt | — | G, edit | — | λ@1194 |
| 1196 | `shopHud` fn | rack, $, fmt, walkFrom, num, displays, hallStats, sec, esc, stage, locked, locations | — | G, edit, entrance | — | λ@1202, λ@1202, λ@1202, λ@1202, λ@1202, λ@1203, λ@1203, λ@1204, λ@1204 |
| 1285 | `cityMap` fn | — | — | districts, G | — | rect@1287, λ@1293 |
| 1307 | `cityView` fn | district, cityMap, btn, branch, sec, fmt | — | G, districts, edit | — | λ@1310 |
| 1318 | `cityHud` fn | quoteSite, $, fmt, esc | — | edit, districts | — | — |
| 1378 | `financePanel` fn | btn | — | G, financeView, period | — | λ@1379, λ@1380 |
| 1382 | `financeHud` fn | summaryOf, fmt, sec, esc, payroll, totalRent, district, W, $ | — | G, period, financeView | — | λ@1384, tint@1386, line@1387, hero@1389, λ@1399, λ@1400, λ@1407, λ@1407 |
| 1452 | `ordersHud` fn | $, sec, esc, fmt, btn | — | G, T | — | λ@1454, λ@1455, λ@1457 |
| 1541 | `networkView` fn | district, sec, esc, btn, manager, locked, field, label, branch, fmt | — | G, districts, edit | — | λ@1544, λ@1546, λ@1546, λ@1546, λ@1549 |
| 1551 | `networkHud` fn | district, btn, fmt, $, branch, num, freightStock | — | G, districts | — | λ@1552, λ@1552 |
| 1727 | `slotInfo` fn | decodeGame, esc, dayNo, fmt | — | — | Date | — |
| 1731 | `slotView` fn | readSlot, slotInfo, sec, btn | — | — | — | — |
| 1738 | `savesPanel` fn | sec, btn, field | slotView | pending | — | — |
| 1744 | `promptSave` fn | velocity, render | — | pending, panel | — | — |
| 1747 | `cancelSaveAction` fn | render | — | pending | — | — |
| 1748 | `confirmSaveAction` fn | — | — | pending | — | — |
| 1873 | `velocity` fn | clearEdits, $ | — | tab, buildMode, speed | — | λ@1877 |
| 1879 | `full` fn | say | — | — | document | λ@1879 |
| 1880 | `fit` fn | usableWidth, W | — | cv, tab, panel, z, ox, oy | innerWidth, innerHeight | — |
| 1887 | `scale` fn | usableWidth | — | z, ox, oy | innerHeight | — |
| 1888 | `onresize` event | clearMap, fit | — | cv | innerWidth, innerHeight | — |
| 1897 | `sectionOf` λ | — | — | sections | — | λ@1897 |
| 1898 | `glyph` λ | — | — | — | — | — |
| 1899 | `navigation` fn | glyph | — | sections, tabs | — | λ@1900, λ@1902 |
| 1905 | `panelHead` fn | sectionOf, glyph | — | sections, tabs | — | λ@1907 |
| 1910 | `foldPanel` fn | clearMap, $, fit | — | panel, tabs, tab | innerWidth | — |
| 1917 | `togglePanel` fn | openTab | — | tab | — | — |
| 1918 | `openTab` fn | constructionMode, clearMap, $, fit, navigation, render, hud | — | pending, importSeq, tab, panel, edit, tool, noTool, catalogQuery, rot, moving, hover | — | — |
| 1934 | `overview` fn | — | — | — | — | — |
| 1941 | `metrics` fn | summaryOf, $, district, fmt, counters | — | G, saveError, tab | — | λ@1956, λ@1957 |
| 1960 | `opt` λ | esc | — | — | — | λ@1960 |
| 1960 | `field` λ | esc | — | — | — | — |
| 1960 | `num` λ | $ | — | — | — | — |
| 1960 | `nameVal` λ | $ | — | — | — | — |
| 1960 | `sec` λ | — | — | — | — | — |
| 1961 | `render` fn | panelHead, catalogUI, $, fillCatalog, sec, esc, opt, btn, field, fmt, locked, cost, packFields, overview, supplyForm, marketPanel, financePanel, inspectObject, shopPanel, savesPanel, networkView, cityView, rack, customMode, templateSteps, stepRow, hud | — | tab, panel, G, catalogQuery, colors, edit, T, grid, routes | — | λ@1965, λ@1968, λ@1968, λ@1968, λ@1970, λ@1970, λ@1971, λ@1971, λ@1971, λ@1971, λ@1973, λ@1973, λ@1980 |
| 1982 | `restart` fn | openTab, promptSave, replaceGame | — | initial | — | λ@1982 |
| 2113 | `assign` fn | cancel | — | G | — | — |
| 2114 | `fire` fn | cancel, render | — | G | confirm | — |
| 2115 | `recruit` fn | nameVal, say, entry, hit, occupied, hire, num, render | — | — | — | — |
| 2116 | `roleSave` fn | nameVal, say, num, openTab | — | G, edit | — | λ@2116, λ@2116, λ@2116 |
| 2117 | `stepRow` fn | $, opt | — | T | — | λ@2117 |
| 2118 | `stepsFor` fn | — | — | — | — | — |
| 2119 | `templateSteps` fn | $, stepsFor, num, stepRow | — | G | — | λ@2119 |
| 2120 | `jobSave` fn | num, $, nameVal, say, openTab | cancel | G, T, edit | — | λ@2120, λ@2120, λ@2120 |
| 2121 | `recipeSave` fn | nameVal, num, $, packing, say, stepsFor, copyData, design, openTab | — | G | — | λ@2121 |
| 2122 | `material` fn | nameVal, num, say, packing, copyData, render | — | G | — | λ@2122, λ@2122 |
| 2140 | `setSupply` fn | num, say, $, hud | — | G | — | — |
| 2149 | `supplyForm` fn | field, btn | — | — | — | — |
| 2155 | `stockAlert` fn | $, fmt, num, metrics | — | G, tab | — | λ@2158 |
| 2176 | `hud` fn | updateBudget, refreshCard, $, networkHud, cityHud, stockAlert, ordersHud, marketHud, financeHud, shopHud, registerView, fmt, summary | — | tab, catalogMoney, G, saveError, lastSaved, edit, T | Date | λ@2181, λ@2182, λ@2183, λ@2183 |
### Пути

| Строка | Имя | Вызовы | Ссылки как значения | Состояние | Среда | Вложенные |
|---:|---|---|---|---|---|---|
| 379 | `W` λ | district | — | G | — | — |
| 392 | `edge` λ | — | — | — | — | — |
| 403 | `boundary` fn | edge | — | G | — | — |
| 404 | `entry` fn | boundary | — | dirs | — | λ@404 |
| 405 | `blocked` fn | boundary | — | — | — | — |
| 858 | `aisle` fn | inside, hit | — | G | — | — |
| 861 | `beside` fn | blocked | — | dirs | — | λ@862 |
| 867 | `walkFrom` fn | W, beside, aisle, blocked | — | dirs | — | — |
| 1797 | `hit` fn | — | — | G | — | λ@1797 |
| 1798 | `inside` fn | W | — | H | — | — |
| 1799 | `occupied` fn | zone | — | G | — | λ@1799, λ@1799, λ@1799 |
| 1801 | `route` fn | W, inside, blocked, hit, entry, occupied | — | G, dirs | — | λ@1802, λ@1802 |
### Модель

| Строка | Имя | Вызовы | Ссылки как значения | Состояние | Среда | Вложенные |
|---:|---|---|---|---|---|---|
| 389 | `obj` fn | — | — | D | — | — |
| 390 | `hire` fn | — | — | G | — | — |
### Стройка

| Строка | Имя | Вызовы | Ссылки как значения | Состояние | Среда | Вложенные |
|---:|---|---|---|---|---|---|
| 410 | `clearEdits` fn | — | — | edits | — | — |
| 413 | `layoutState` fn | — | — | G | — | λ@414 |
| 417 | `editLayout` fn | layoutState | — | speed, buildMode, edits | — | — |
| 427 | `rewind` fn | say, layoutState, updateBudget | — | tab, speed, edits, drag, moving, hover, G, buildMode | — | — |
| 442 | `nearestEdge` fn | edge | — | G | — | — |
| 449 | `shiftEdge` fn | edge | — | — | — | — |
| 450 | `internalEdge` fn | inside | — | — | — | — |
| 451 | `openingPair` fn | edge, shiftEdge | — | G | — | — |
| 458 | `crossing` fn | internalEdge, hit, obstruction | — | tool | — | — |
| 466 | `demolitionStart` fn | nearestEdge, edge | — | G | — | — |
| 471 | `edgePlan` fn | nearestEdge, demolitionStart, inside, hit, shiftEdge, edge, W, internalEdge, openingPair, crossing, lockReason, fmt, cutsAccess | — | tool, G, H, D, T | — | λ@485, λ@486, λ@494, λ@532 |
| 536 | `cutsAccess` fn | W, inside, edge | — | tool, edits, G, H, entrance, dirs | — | λ@537, count@542 |
| 559 | `executeEdges` fn | edgePlan, say, editLayout, account | — | tool, T, G | confirm | λ@570, λ@572, λ@573 |
| 2184 | `valid` fn | placement | — | moving | — | — |
| 2533 | `constructionMode` fn | clearEdits, $, velocity | — | tab, edits, grid, buildMode, speed | — | — |
| 2548 | `lockReason` fn | rackBusy, W | — | G | — | λ@2552, λ@2552 |
| 2557 | `obstruction` fn | zone | — | G | — | λ@2558, λ@2559, λ@2559, λ@2560, λ@2560 |
| 2565 | `approaches` fn | W, beside, entry, zone, inside, blocked | — | H, G, entrance, dirs | — | key@2566 |
| 2584 | `placement` fn | lockReason, inside, entry, blocked, hit, obstruction, fmt, W, approaches | — | D, T, G, buildMode | — | — |
| 2624 | `buildClick` fn | hit, openTab, say, copyAtCursor, executeEdges, lockReason, ghost, placement, editLayout, prepareRack, account | — | tool, noTool, hover, G, pointer, moving, rot, buildMode, T | — | λ@2644 |
### Склад

| Строка | Имя | Вызовы | Ссылки как значения | Состояние | Среда | Вложенные |
|---:|---|---|---|---|---|---|
| 621 | `bins` λ | — | — | G | — | λ@621 |
| 622 | `spec` fn | — | — | G | — | — |
| 623 | `label` fn | — | — | G | — | — |
| 624 | `space` fn | spec, bins | — | — | — | λ@626, λ@626 |
| 633 | `put` fn | space | — | — | — | — |
| 637 | `tidy` fn | — | — | — | — | — |
| 638 | `at` fn | W | — | G | — | λ@638 |
| 2123 | `purchase` fn | fmt, put, account | — | G, T | — | λ@2129 |
| 2132 | `buy` fn | purchase, say, hud | — | — | — | — |
| 2133 | `replenish` fn | purchase | — | G | — | λ@2134 |
### Процессы

| Строка | Имя | Вызовы | Ссылки как значения | Состояние | Среда | Вложенные |
|---:|---|---|---|---|---|---|
| 639 | `reserve` fn | space, availableOrder, locked, bins, W, at | — | G | — | λ@646, λ@646, λ@654, λ@663 |
| 669 | `settle` fn | at, tidy | — | G | — | — |
| 1815 | `cancel` fn | finishCarry, settle | — | — | — | — |
| 1816 | `tick` fn | retailWork, locked, availableOrder, reserve, route, at, cancel, settle, archive, say, $, render, fmt, account | — | G, T, tab | — | λ@1821, λ@1825, λ@1826, λ@1827, λ@1830, λ@1830, λ@1832, λ@1832, λ@1835, λ@1846 |
### Торговля

| Строка | Имя | Вызовы | Ссылки как значения | Состояние | Среда | Вложенные |
|---:|---|---|---|---|---|---|
| 690 | `zone` λ | inside | — | lane | — | λ@690 |
| 692 | `displays` λ | — | — | G | — | λ@692 |
| 692 | `rack` λ | displays | — | — | — | λ@692 |
| 693 | `prepareRack` fn | — | — | G | — | λ@694 |
| 698 | `compatible` fn | — | — | — | — | — |
| 703 | `defaultMode` fn | compatible | — | G, plans | — | — |
| 706 | `modeName` fn | — | — | modes, plans | — | — |
| 707 | `availableAt` fn | — | — | G | — | — |
| 711 | `locations` fn | displays | — | — | — | λ@711 |
| 712 | `bestRack` fn | locations | availableAt | — | — | λ@712 |
| 713 | `retailPrice` fn | bestRack, offer | — | — | — | — |
| 714 | `stockFor` fn | locations, bestRack | — | G | — | — |
| 715 | `takeOne` fn | bins, tidy | — | G | — | λ@715 |
| 719 | `requestHelp` fn | — | — | — | — | — |
| 723 | `displayCheckout` fn | rack, result, requestHelp, takeOne | — | G | — | — |
| 734 | `stage` fn | requestHelp | — | desk, G | — | — |
| 740 | `finishCarry` fn | at, rack, tidy | — | G | — | — |
| 748 | `retailWork` fn | rack, at, route, W, takeOne, finishCarry, requestHelp, cashierWork, servicePoint, displays, bins | — | G | — | λ@752, λ@755, λ@769, λ@769, λ@770, λ@777, λ@779 |
| 787 | `rackBusy` fn | tillBusy | — | G | — | λ@787, λ@787, λ@787 |
| 788 | `unload` fn | rack, rackBusy, say, put, render | — | G | — | — |
| 855 | `tills` λ | — | — | G | — | λ@855 |
| 856 | `counters` λ | tills | — | G | — | — |
| 884 | `pickDisplay` fn | locations, availableAt, walkFrom | — | — | — | λ@891 |
| 893 | `visitDisplay` fn | — | — | — | — | — |
| 897 | `enterHall` fn | pickDisplay, finishVisit, visitDisplay | — | G, entrance | — | λ@898 |
| 906 | `holdItem` fn | rack, bins, takeOne | — | — | — | λ@910 |
| 922 | `finishVisit` fn | rack, hit, tidy, tills, result, walkFrom | — | G, exitDoor | — | λ@943, λ@949 |
| 956 | `queueAt` fn | — | — | G | — | λ@957, λ@957 |
| 959 | `queuePlace` fn | walkFrom | — | entrance | — | — |
| 964 | `joinQueue` fn | counters, queueAt, queuePlace, walkFrom, finishVisit | — | G | — | λ@971 |
| 979 | `servicePoint` fn | — | — | desk | — | — |
| 980 | `hallTick` fn | finishVisit, tills, requestHelp, queueAt, counters, queuePlace, walkFrom, aisle, blocked, beside, rack, holdItem, offer, locked, pickDisplay, visitDisplay, joinQueue | — | G, exitDoor | — | λ@983, λ@983, λ@988, λ@1027, λ@1029 |
| 1033 | `cashierWork` fn | tills, queueAt, route, W | — | G | — | λ@1037 |
| 1044 | `tillBusy` fn | queueAt | — | G | — | λ@1044 |
| 1065 | `toggleTill` fn | tillBusy, say, render | — | G | — | — |
| 1071 | `retail` fn | — | — | — | — | — |
| 1072 | `availableZone` fn | zone, inside, blocked | — | G, lane | — | λ@1073, λ@1073, λ@1073, λ@1073 |
| 1075 | `installStore` fn | say, availableZone, render | — | G | — | — |
| 1076 | `closeStore` fn | say, render | — | G | — | — |
| 1077 | `offer` fn | — | — | G | — | — |
| 1078 | `changePrice` fn | $, num, say, render | — | G | — | — |
| 1079 | `result` fn | cost, account | — | G | — | λ@1083, λ@1091 |
| 1093 | `checkout` fn | bins, result, displayCheckout, tidy | — | G | — | λ@1094 |
| 1174 | `retailTick` fn | marketTick, hallTick, result, requestHelp, stage, checkout | — | G, desk, lane | — | λ@1189 |
| 2175 | `sell` fn | say, fmt, account, bins, tidy, hud | — | G | — | — |
### Рынок

| Строка | Имя | Вызовы | Ссылки как значения | Состояние | Среда | Вложенные |
|---:|---|---|---|---|---|---|
| 1101 | `marketState` fn | — | — | — | — | — |
| 1102 | `stores` fn | dayNo, retailPrice | — | G | — | λ@1105 |
| 1109 | `launchAd` fn | locked, offer, counters, say, account | — | G, channels | — | λ@1113 |
| 1120 | `decision` fn | stores, counters, offer, stockFor, bestRack, enterHall | — | G, channels | Math.random | λ@1124, λ@1127, λ@1129, λ@1133, λ@1134 |
| 1145 | `marketTick` fn | locked, offer, decision, district | — | G, channels | Math.random | λ@1148, λ@1148 |
### Мир

| Строка | Имя | Вызовы | Ссылки как значения | Состояние | Среда | Вложенные |
|---:|---|---|---|---|---|---|
| 1236 | `district` λ | — | — | districts, G | — | — |
| 1236 | `rentMonth` λ | district | — | G | — | — |
| 1237 | `moveIssue` fn | W | — | G, T, H | — | λ@1239, λ@1239, λ@1240, λ@1246, λ@1246 |
| 1249 | `resizeSite` fn | W, edge | — | districts, H, G | — | rekey@1259 |
| 1268 | `quoteSite` fn | district, branch, moveIssue, fmt | — | districts, G | — | — |
| 1275 | `dealSite` fn | quoteSite, say, account, district, resizeSite, fit, openTab, save | — | districts, G | — | — |
### Финансы

| Строка | Имя | Вызовы | Ссылки как значения | Состояние | Среда | Вложенные |
|---:|---|---|---|---|---|---|
| 1323 | `payroll` λ | — | — | G | — | λ@1323, λ@1323 |
| 1324 | `totalRent` λ | rentMonth | — | G, districts | — | λ@1324 |
| 1325 | `dayNo` λ | — | — | — | — | — |
| 1326 | `newDay` fn | dayNo | — | G | — | — |
| 1329 | `startBooks` fn | newDay | — | G | — | — |
| 1332 | `summaryOf` fn | — | — | — | — | — |
| 1338 | `journal` fn | — | — | G | — | — |
| 1343 | `account` fn | cost, journal, district | — | G | — | — |
| 1356 | `advance` fn | payroll, totalRent, journal, newDay, say, fmt, updateOrders, replenish | — | G | — | — |
| 1960 | `cost` λ | — | — | G | — | λ@1960 |
### Заказы

| Строка | Имя | Вызовы | Ссылки как значения | Состояние | Среда | Вложенные |
|---:|---|---|---|---|---|---|
| 1414 | `locked` fn | — | — | G | — | λ@1414, λ@1414, λ@1414 |
| 1415 | `newOrders` fn | updateOrders | — | G | — | — |
| 1419 | `design` fn | — | — | G | — | — |
| 1423 | `archive` fn | — | — | G | — | — |
| 1429 | `updateOrders` fn | cancel, archive | — | G | — | λ@1432, λ@1437, λ@1437 |
| 1444 | `acceptOrder` fn | hud | — | G | — | λ@1445 |
| 1449 | `availableOrder` fn | — | — | G | — | λ@1450, λ@1450 |
### Филиалы

| Строка | Имя | Вызовы | Ссылки как значения | Состояние | Среда | Вложенные |
|---:|---|---|---|---|---|---|
| 1463 | `copyData` λ | — | — | — | — | — |
| 1464 | `swapBranch` fn | — | — | localKeys, G | — | — |
| 1467 | `atBranch` fn | swapBranch | — | tab | — | — |
| 1472 | `branch` fn | — | — | G | — | λ@1472 |
| 1473 | `switchBranch` fn | branch, swapBranch, openTab, fit, save | — | — | — | — |
| 1477 | `startBranch` fn | branch, say, copyData, obj, atBranch, resizeSite, newOrders, account, switchBranch, district | — | districts, G, initial, localKeys | — | λ@1481, λ@1486, λ@1487 |
| 1492 | `freightStock` fn | — | — | — | — | — |
| 1496 | `deliver` fn | branch, locked, freightStock, bins, atBranch, put, spec, tidy, account, label | — | G, T, districts | — | λ@1507 |
| 1514 | `manager` fn | — | — | G | — | λ@1514 |
| 1515 | `appoint` fn | $, manager, render | — | G | — | λ@1517 |
| 1521 | `freight` fn | num, $, say, deliver, hud, manager, render | — | G | — | — |
| 1528 | `supervise` fn | manager, branch, freightStock, deliver | — | G | — | λ@1532, λ@1532, λ@1532, λ@1532 |
### Цикл

| Строка | Имя | Вызовы | Ссылки как значения | Состояние | Среда | Вложенные |
|---:|---|---|---|---|---|---|
| 1559 | `simulate` fn | advance, supervise, tick, retailTick, atBranch, updateOrders, replenish | — | G | — | work@1561, λ@1563 |
| 2761 | `frame` fn | simulate, draw, hud | frame | last, speed, ui | requestAnimationFrame | — |
### Сохранения

| Строка | Имя | Вызовы | Ссылки как значения | Состояние | Среда | Вложенные |
|---:|---|---|---|---|---|---|
| 1572 | `checkSave` fn | — | — | — | — | — |
| 1573 | `fitSofas` fn | — | — | — | — | — |
| 1579 | `verifyGame` fn | checkSave, dayNo, compatible, fitSofas | — | districts, H, lane, channels, T, D | — | qty@1580, ref@1580, λ@1583, point@1591, λ@1603, λ@1603, λ@1604, λ@1606, λ@1609, λ@1617, λ@1618, λ@1623, λ@1626, λ@1631, λ@1634, λ@1642, λ@1644, λ@1646, λ@1657, λ@1658 |
| 1671 | `fileCheck` fn | — | — | — | — | — |
| 1676 | `packGame` fn | fileCheck | — | G | Date | — |
| 1680 | `decodeGame` fn | checkSave, fileCheck, verifyGame | — | — | — | λ@1682 |
| 1687 | `resumeGame` fn | decodeGame, verifyGame, fitSofas | — | disk, slot, backup, G, lastSaved, saveError, devSuffix | localStorage | — |
| 1707 | `persist` fn | packGame | — | disk, slot, saveError, lastSaved, backup, storageMessage | localStorage | — |
| 1716 | `save` fn | persist, say | — | saveError, G, backup | — | — |
| 1721 | `onpagehide` event | save | — | — | — | — |
| 1722 | `readSlot` fn | — | — | backup, slot | localStorage | — |
| 1749 | `writeSlot` fn | packGame, $, say, render, promptSave, slotInfo | — | slot, storageMessage | localStorage | write@1752 |
| 1763 | `eraseSlot` fn | promptSave, say, render | — | slot, storageMessage | localStorage | λ@1766 |
| 1772 | `askLoad` fn | previewLoad, readSlot, say | — | — | — | — |
| 1775 | `previewLoad` fn | decodeGame, promptSave, slotInfo, replaceGame | — | — | — | λ@1777 |
| 1779 | `replaceGame` fn | persist, packGame, say, render, velocity, openTab, fit | — | G, saveError, drag, tool, rot | — | — |
| 1783 | `exportGame` fn | packGame, dayNo | — | G | Blob, document, URL, Date, setTimeout | λ@1786 |
| 1788 | `importGame` fn | previewLoad, say | — | importSeq, tab | — | — |
### Каталог

| Строка | Имя | Вызовы | Ссылки как значения | Состояние | Среда | Вложенные |
|---:|---|---|---|---|---|---|
| 2009 | `catalogMatches` fn | — | — | catalogQuery, products, category | — | λ@2011 |
| 2013 | `constructionTools` fn | — | — | tool, noTool, grid | — | λ@2024 |
| 2026 | `toggleGrid` fn | render | — | grid | — | — |
| 2027 | `handleBuildKey` fn | rewind, pick | toggleGrid | tab, drag, noTool | — | λ@2036, λ@2036, λ@2036 |
| 2042 | `catalogUI` fn | constructionTools | — | — | — | — |
| 2048 | `searchCatalog` fn | constructionTools, fillCatalog | — | catalogQuery, tool, noTool, moving, hover, rot, panel | — | — |
| 2053 | `chooseCategory` fn | $, searchCatalog | — | category, categoryKey | localStorage | — |
| 2059 | `describeItem` fn | $, fmt | — | catalogDetail, products, G | — | — |
| 2065 | `itemPreview` fn | $, fresh, wall, sprite, obj | — | c, D, matrix | — | — |
| 2081 | `updateBudget` fn | $, fmt, describeItem | — | catalogMoney, G, catalogShown, catalogDetail | — | — |
| 2091 | `fillCatalog` fn | catalogMatches, $, btn, updateBudget | itemPreview | catalogShown, categories, catalogQuery, category, tool, catalogDetail | — | λ@2093, λ@2096, λ@2097 |
| 2104 | `pick` fn | describeItem, chooseCategory, render, foldPanel | — | tab, tool, noTool, G, D, catalogQuery, category, products, moving, hover, rot | innerWidth | — |
### Карта

| Строка | Имя | Вызовы | Ссылки как значения | Состояние | Среда | Вложенные |
|---:|---|---|---|---|---|---|
| 2185 | `point` fn | — | — | pointer, ox, z, oy | — | — |
| 2186 | `ghost` fn | obj | — | hover, tool, moving, rot | — | — |
| 2190 | `dismissCard` fn | $ | — | card | — | — |
| 2194 | `cardBack` fn | present, inspect, selectionBar, $, clearMap | — | card, view, ox, oy, z | — | — |
| 2205 | `followCard` fn | present, refreshCard, $, inspect, selectionBar, focusMap | — | card, ox, oy, z, view | — | — |
| 2213 | `inspect` fn | walkFrom, $, btn, esc, titleOf, portrait, refreshCard | — | card, entrance, G | — | — |
| 2228 | `visitState` fn | tills, stage, requestHelp | — | G, desk | — | λ@2233, λ@2233, λ@2234, λ@2238 |
| 2242 | `refreshCard` fn | present, cardBack, esc, btn, at, fmt, titleOf, visitState, rack, tills, W, sizeText, queueAt, hintOf, detail, $ | — | card, G, starterTill, products | innerWidth | row@2247, link@2248, go@2249, work@2250, λ@2255, λ@2267, λ@2267, λ@2275, λ@2277, λ@2278, λ@2279, λ@2283, λ@2288, λ@2295, λ@2296, λ@2306, λ@2310, λ@2320 |
| 2328 | `present` fn | — | — | starterTill, G | — | — |
| 2331 | `bounds` fn | — | — | lane | — | — |
| 2340 | `targetAt` fn | bounds, hit | — | G, starterTill | — | contains@2341 |
| 2344 | `titleOf` fn | — | — | starterTill, G, T | — | — |
| 2350 | `hintOf` fn | stage, detail | — | starterTill, G | — | — |
| 2359 | `closeMapMenu` fn | $ | — | view | — | — |
| 2362 | `clearMap` fn | dismissCard, closeMapMenu, $ | — | view, drag, cv | clearTimeout | — |
| 2367 | `allDisplays` fn | — | — | view | — | λ@2367 |
| 2368 | `mapActions` fn | btn, allDisplays | — | view, G | — | — |
| 2381 | `selectionBar` fn | closeMapMenu, $, usableWidth, esc, titleOf, mapActions | — | view | — | — |
| 2392 | `openCard` fn | present, clearMap, openTab, inspect, selectionBar, focusMap | — | view, tab | — | — |
| 2398 | `selectMap` fn | clearMap, $, inspect, bounds, usableWidth, focusMap, dismissCard, selectionBar | — | view, tab, ox, z, oy | innerWidth | λ@2402 |
| 2413 | `mapMenu` fn | $, esc, titleOf, hintOf, mapActions, btn | — | view | innerWidth, innerHeight | — |
| 2422 | `usableWidth` fn | — | — | card, tab, panel | innerWidth | — |
| 2423 | `focusMap` fn | closeMapMenu, clearMap, $, usableWidth | present, bounds | cv, view, card, z, ox, oy | innerWidth, innerHeight | λ@2427, λ@2427, λ@2428, λ@2428 |
| 2433 | `showSelected` fn | clearMap, allDisplays, openTab, $, say | present | view, G | — | — |
| 2445 | `moveSelected` fn | clearMap, lockReason, say, openTab, pick | — | view, G, moving, rot | — | — |
| 2451 | `mapHover` fn | targetAt, $, titleOf, hintOf | — | tab, drag, view, pointer, cv | innerWidth, innerHeight | — |
| 2460 | `paintSelection` fn | present, cardBack, selectionBar, clearMap, targetAt, $, bounds, r | present | card, view, pointer, c, z, moving | — | λ@2462, outline@2464 |
| 2474 | `cancelMap` fn | closeMapMenu, pick, say, clearMap, openTab | — | drag, hover, view, tab, tool, noTool, moving | clearTimeout | — |
| 2482 | `cv.onmousedown` event | cancelMap | — | drag | — | — |
| 2483 | `cv.oncontextmenu` event | — | — | — | — | — |
| 2484 | `cv.onpointerdown` event | cancelMap, point, targetAt, closeMapMenu, present, selectMap, mapMenu | — | drag, ox, oy, pointer, view, tab, tool, hover, cv | setTimeout | λ@2493 |
| 2498 | `cv.onpointermove` event | point, mapHover | — | drag, view, ox, oy, hover | clearTimeout | — |
| 2507 | `cv.onpointerleave` event | $ | — | view, drag, hover | — | — |
| 2508 | `cv.onpointerup` event | point, executeEdges, present, cancelMap, selectMap, mapMenu, buildClick, clearMap, focusMap | — | drag, view, cv, hover, pointer, tab | clearTimeout | — |
| 2529 | `cv.onpointercancel` event | — | — | view, drag, cv | clearTimeout | — |
| 2530 | `cv.onwheel` event | closeMapMenu, scale, point, mapHover | — | drag, hover | — | — |
| 2610 | `copyAtCursor` fn | hit, say, fmt, openTab, chooseCategory, pick | — | hover, drag, tab, G, starterTill, D, pointer, ox, z, oy, products, rot, T | — | — |
| 2689 | `onkeydown` event | cancelMap, handleBuildKey, copyAtCursor, full, velocity | — | rot, speed | — | — |
## Строковые обработчики

Лексические кандидаты для ручной проверки. Для каждой строки с атрибутом события или фрагментом команды перечислены встречающиеся в ней имена вызовов в строковых литералах. Здесь возможны соседние вызовы и неполные выражения. Сгенерированные имена не восстанавливаются. Список не входит в граф.

| Строка | Контекст | Имена |
|---:|---|---|
| 157 | HTML / пуск | togglePanel |
| 158 | HTML / пуск | togglePanel |
| 159 | HTML / пуск | togglePanel |
| 160 | HTML / пуск | togglePanel |
| 161 | HTML / пуск | togglePanel |
| 163 | HTML / пуск | full |
| 164 | HTML / пуск | togglePanel |
| 169 | HTML / пуск | foldPanel, scale, fit |
| 798 | saleSelect | customMode |
| 837 | rackEditor | openTab, $, offer |
| 839 | rackEditor | selectPlan |
| 842 | rackEditor | keepPlan |
| 845 | rackEditor | applyRack |
| 846 | rackEditor | rack, say, unload |
| 850 | floorPanel | openTab |
| 1051 | hallPanel | openTab, pick |
| 1061 | inspectObject | toggleTill |
| 1063 | inspectObject | openTab, pick |
| 1160 | marketPanel | launchAd, num, openTab |
| 1194 | shopPanel | render, closeStore, installStore, changePrice |
| 1309 | cityView | openTab |
| 1311 | cityView | switchBranch |
| 1314 | cityView | openTab |
| 1315 | cityView | dealSite, openTab |
| 1379 | financePanel | render |
| 1380 | financePanel | render |
| 1456 | ordersHud | acceptOrder |
| 1544 | networkView | appoint |
| 1545 | networkView | render |
| 1546 | networkView | freight |
| 1547 | networkView | freight |
| 1548 | networkView | render |
| 1549 | networkView | openTab, startBranch |
| 1552 | networkHud | switchBranch |
| 1736 | slotView | askLoad, writeSlot, eraseSlot |
| 1739 | savesPanel | confirmSaveAction, cancelSaveAction |
| 1740 | savesPanel | exportGame, $, importGame |
| 1742 | savesPanel | restart |
| 1877 | velocity | velocity |
| 1902 | navigation | openTab |
| 1907 | panelHead | openTab |
| 1908 | panelHead | foldPanel, openTab |
| 1935 | overview | openTab |
| 1937 | overview | openTab |
| 1938 | overview | openTab |
| 1939 | overview | openTab |
| 1965 | render | assign, fire, recruit |
| 1968 | render | openTab, roleSave |
| 1970 | render | openTab, templateSteps, stepRow, jobSave |
| 1971 | render | recipeSave |
| 1973 | render | openTab, buy, material, sell |
| 1979 | render | openTab, save, render, full, restart |
| 2015 | constructionTools | pick |
| 2016 | constructionTools | pick |
| 2017 | constructionTools | pick |
| 2018 | constructionTools | pick |
| 2020 | constructionTools | rewind |
| 2021 | constructionTools | rewind |
| 2022 | constructionTools | toggleGrid |
| 2043 | catalogUI | searchCatalog |
| 2045 | catalogUI | foldPanel, openTab |
| 2046 | catalogUI | describeItem |
| 2093 | fillCatalog | chooseCategory |
| 2097 | fillCatalog | describeItem, pick, chooseCategory |
| 2153 | supplyForm | setSupply |
| 2220 | inspect | cardBack |
| 2221 | inspect | dismissCard, selectionBar, clearMap |
| 2269 | refreshCard | openTab |
| 2270 | refreshCard | openTab |
| 2271 | refreshCard | openTab |
| 2272 | refreshCard | showSelected, openTab |
| 2285 | refreshCard | openTab |
| 2286 | refreshCard | openTab |
| 2300 | refreshCard | showSelected |
| 2301 | refreshCard | openTab |
| 2307 | refreshCard | showSelected |
| 2311 | refreshCard | openTab |
| 2314 | refreshCard | openTab |
| 2316 | refreshCard | moveSelected |
| 2318 | refreshCard | focusMap, dismissCard, selectionBar |
| 2320 | refreshCard | followCard |
| 2371 | mapActions | openCard |
| 2372 | mapActions | showSelected |
| 2373 | mapActions | focusMap |
| 2375 | mapActions | moveSelected |
| 2376 | mapActions | openTab |
| 2377 | mapActions | openTab |
| 2389 | selectionBar | selectionBar |
| 2390 | selectionBar | mapMenu, clearMap |
| 2418 | mapMenu | clearMap |
