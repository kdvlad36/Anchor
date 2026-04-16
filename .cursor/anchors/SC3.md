# SC3: FileManager.js

**Расположение:** `src/managers/FileManager.js`
**Язык:** javascript
**Область:** Services
**Тип:** Controller

- [CLASS] FileManager

  - [METHOD] constructor
  - [METHOD] clearAnchorsDirectory
    > Очистка папки anchors
  - [METHOD] generateAnchorsFile
    > Генерация основного .anchor.md файла
     * @param {Map} anchors - коллекция якорей
     * @param {Object} projectInfo - информация о проекте
     * @param {Function} groupAnchorsByArea - функция группировки по областям
     * @param {Function} generateProjectInfoSection - функция генерации секции проекта
     * @param {string} compactLevel - уровень компактности: 'full', 'compact', 'minimal', 'ultra-minimal'
     * @param {Object} graphManager - менеджер графа для получения статистики связей
  - [METHOD] generateDetailedFiles
    > Генерация детальных файлов
     * @param {Map} detailedAnchors - детальная коллекция якорей
     * @param {Function} generateDetailedContent - функция генерации содержимого
     * @param {Function} generateGraphFile - функция генерации файла графа
  - [METHOD] generateDetailedContent
    > Генерация детального содержимого файла
     * @param {string} anchor - якорь
     * @param {Object} info - информация о якоре
     * @param {Function} getAreaName - функция получения имени области
     * @param {Function} getTypeName - функция получения имени типа
     * @param {Function} findRelatedAnchors - функция поиска связанных якорей
     * @param {Map} anchors - коллекция якорей
     * @param {Function} generateLanguageSpecificContent - функция генерации языково-специфичного содержимого
     * @returns {string} 
  - [METHOD] generateUltraMinimalDescription
    > Генерация ultra-minimal описания для якорей
     * @param {string} description - полное описание
     * @param {string} filePath - путь к файлу
     * @returns {string} 
  - [METHOD] generateMinimalDescription
    > Генерация минимального описания для якорей
     * @param {string} description - полное описание
     * @param {string} filePath - путь к файлу
     * @returns {string} 
  - [METHOD] generateCompactDescription
    > Генерация компактного описания для якорей
     * @param {string} description - полное описание
     * @param {string} filePath - путь к файлу
     * @returns {string} 
  - [METHOD] generateShortDescription
    > Генерация короткого описания для связанных якорей
     * @param {string} description - полное описание
     * @returns {string} 

## Зависимости:
- fs (fs)
- path (path)

## Связанные якоря:
*Прямые связи не найдены*

