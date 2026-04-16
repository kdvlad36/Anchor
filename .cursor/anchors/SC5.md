# SC5: GraphManager.js

**Расположение:** `src/managers/GraphManager.js`
**Язык:** javascript
**Область:** Services
**Тип:** Controller

- [CLASS] GraphManager

  - [METHOD] constructor
  - [METHOD] buildAnchorGraph
    > Построение графа связей
     * @param {Map} detailedAnchors - детальная коллекция якорей
     * @param {Function} findAnchorByPath - функция поиска якоря по пути
     * @param {Function} findAnchorByName - функция поиска якоря по имени
     * @param {Function} findAnchorByExport - функция поиска якоря по экспорту
     * @param {Function} normalizeImportPath - функция нормализации пути импорта
     * @param {boolean} debug - режим отладки
  - [METHOD] findRelatedAnchors
    > Поиск связанных якорей для конкретного якоря
     * @param {string} anchor - якорь для поиска связей
     * @param {number} maxDepth - максимальная глубина поиска
     * @returns {Array} 
  - [METHOD] generateGraphFile
    > Генерация файла с графом связей
     * @param {Map} anchors - коллекция якорей
     * @param {Function} groupAnchorsByArea - функция группировки по областям
     * @param {Function} getAreaName - функция получения имени области
  - [METHOD] getAnchorGraph
    > Получение графа связей
     * @returns {Map} 
  - [METHOD] generateShortDescription
    > Генерация короткого описания для связанных якорей
     * @param {string} description - полное описание
     * @returns {string} 

## Зависимости:
- fs (fs)
- path (path)

## Связанные якоря:
*Прямые связи не найдены*

