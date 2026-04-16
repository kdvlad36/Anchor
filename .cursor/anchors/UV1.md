# UV1: JSComponentDetector.js

**Расположение:** `src/managers/js/JSComponentDetector.js`
**Язык:** javascript
**Область:** User Interface
**Тип:** View

- [CLASS] JSComponentDetector

  - [METHOD] detectArea
    > Определение области для JS/TS файлов
     * @param {string} filePath - путь к файлу
     * @param {string} fileName - имя файла
     * @param {Object} contentOrAnalysis - содержимое или анализ файла
     * @returns {string} 
  - [METHOD] detectComponentType
    > Определение типа компонента для JS/TS
     * @param {string} fileName - имя файла
     * @param {string} content - содержимое файла
     * @param {string} projectType - тип проекта
     * @returns {string} 
  - [METHOD] getFilePatterns
    > Получение паттернов файлов для JS/TS проектов
     * @returns {Object} 
  - [METHOD] getCodeFilePatterns
    > Получение паттернов файлов кода для JS/TS
     * @returns {Array} 
  - [METHOD] findSpecialPathMatch
    > Поиск специальных совпадений путей для JS/TS файлов
     * @param {string} normalizedPath - нормализованный путь
     * @param {string} infoFileName - имя файла из информации
     * @returns {boolean} 
  - [METHOD] findSpecialPatternMatch
    > Поиск специальных совпадений паттернов для JS/TS файлов
     * @param {string} lastPart - последняя часть пути
     * @param {string} infoLastPart - последняя часть пути из информации
     * @returns {boolean} 

## Связанные якоря:
*Прямые связи не найдены*

