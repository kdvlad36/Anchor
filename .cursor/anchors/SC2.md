# SC2: DocumentationManager.js

**Расположение:** `src/managers/DocumentationManager.js`
**Язык:** javascript
**Область:** Services
**Тип:** Controller

- [CLASS] DocumentationManager

  - [METHOD] constructor
  - [METHOD] setSpecializedManager
    > Установка специализированного менеджера
     * @param {Object} specializedManager - специализированный менеджер
  - [METHOD] getCodeFilePatterns
    > Получение паттернов файлов кода (универсальный метод)
     * @returns {Array} 
  - [METHOD] getReadmeInfo
    > Извлечение информации из README.md
     * @returns {Object|null} 
  - [METHOD] analyzeDocumentation
    > Анализ документации (README, .md файлы)
     * @param {string} content - содержимое файла
     * @param {string} fileName - имя файла
     * @param {string} filePath - путь к файлу
     * @returns {Object} 
  - [METHOD] generateDocumentationDescription
    > Генерация описания документации
     * @param {string} fileName - имя файла
     * @param {Object} analysis - анализ файла
     * @param {string} filePath - путь к файлу
     * @returns {string} 
  - [METHOD] extractReadmeTitle
    > Извлечение заголовков из README
     * @param {string} content - содержимое README
     * @returns {string|null} 
  - [METHOD] extractReadmeDescription
    > Извлечение описания из README
     * @param {string} content - содержимое README
     * @returns {string} 
  - [METHOD] extractReadmeSections
    > Извлечение секций из README
     * @param {string} content - содержимое README
     * @returns {Array} 
  - [METHOD] detectDocumentationType
    > Определение типа документации
     * @param {string} fileName - имя файла
     * @param {string} content - содержимое файла
     * @returns {string} 
  - [METHOD] extractCodeReferences
    > Извлечение ссылок на код из документации
     * @param {string} content - содержимое документации
     * @param {string} filePath - путь к файлу
     * @returns {Object} 

## Зависимости:
- fs (fs)
- path (path)

## Связанные якоря:
*Прямые связи не найдены*

