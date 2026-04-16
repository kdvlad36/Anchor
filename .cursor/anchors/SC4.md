# SC4: GoProjectManager.js

**Расположение:** `src/managers/GoProjectManager.js`
**Язык:** javascript
**Область:** Services
**Тип:** Controller

- [CLASS] GoProjectManager

  - [METHOD] constructor
  - [METHOD] getProjectName
    > Получение имени проекта из go.mod
     * @returns {string} 
  - [METHOD] getGoModInfo
    > Извлечение информации о проекте из go.mod
     * @returns {Object|null} 
  - [METHOD] getProjectInfo
    > Получение общей информации о Go проекте
     * @returns {Object} 
  - [METHOD] detectProjectType
    > Определение типа проекта (всегда golang для Go проектов)
     * @returns {string} 
  - [METHOD] detectArea
    > Определение области для Go файлов
     * @param {string} filePath - путь к файлу
     * @param {string} fileName - имя файла
     * @param {Object} contentOrAnalysis - содержимое или анализ файла
     * @returns {string} 
  - [METHOD] detectComponentType
    > Определение типа компонента для Go
     * @param {string} fileName - имя файла
     * @param {string} content - содержимое файла
     * @param {string} projectType - тип проекта
     * @returns {string} 
  - [METHOD] analyzeGolang
    > Анализ Go файлов
     * @param {string} content - содержимое файла
     * @param {string} fileName - имя файла
     * @returns {Object} 
  - [METHOD] extractGoComments
    > Извлечение Go комментариев и Swagger аннотаций
     * @param {string} content - содержимое файла
     * @returns {Array} 
  - [METHOD] parseSwaggerAnnotations
    > Парсинг Swagger аннотаций
     * @param {string} swaggerContent - содержимое Swagger аннотаций
     * @returns {Object} 
  - [METHOD] generateDescription
    > Генерация описания для Go
     * @param {string} fileName - имя файла
     * @param {Object} analysis - анализ файла
     * @param {string} projectType - тип проекта
     * @returns {string} 
  - [METHOD] generateLanguageSpecificContent
    > Генерация языково-специфичного содержимого для Go
     * @param {string} anchor - якорь
     * @param {Object} info - информация о якоре
     * @param {Object} analysis - анализ файла
     * @returns {string} 
  - [METHOD] generateLanguageSpecificStatistics
    > Генерация языково-специфичной статистики для Go
     * @param {Map} detailedAnchors - детальная коллекция якорей
     * @param {Object} projectInfo - информация о проекте
     * @returns {string} 
  - [METHOD] getFilePatterns
    > Получение паттернов файлов для Go проектов
     * @returns {Object} 
  - [METHOD] analyzeFileContent
    > Универсальный анализ файла
     * @param {string} content - содержимое файла
     * @param {string} fileName - имя файла
     * @param {string} projectType - тип проекта
     * @returns {Object} 
  - [METHOD] generateProjectInfoSection
    > Генерация секции информации о проекте для Go
     * @param {Object} projectInfo - информация о проекте
     * @returns {string} 
  - [METHOD] generateConsoleProjectInfo
    > Генерация консольной информации о проекте
     * @param {Object} projectInfo - информация о проекте
  - [METHOD] generateLanguageSpecificConsoleStatistics
    > Генерация языково-специфичной консольной статистики для Go
     * @param {Map} detailedAnchors - детальная коллекция якорей
     * @param {Object} projectInfo - информация о проекте
  - [METHOD] getCodeFilePatterns
    > Получение паттернов файлов кода для Go
     * @returns {Array} 

- [FUNCTION] name

## Зависимости:
- fs (fs)
- path (path)

## Связанные якоря:
*Прямые связи не найдены*

