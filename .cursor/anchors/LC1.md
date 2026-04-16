# LC1: AnchorGenerator.js

**Расположение:** `src/AnchorGenerator.js`
**Язык:** javascript
**Область:** Libraries
**Тип:** Controller

- [CLASS] AnchorGenerator

  - [METHOD] constructor
  - [METHOD] detectProjectTypeInternal
    > Внутреннее определение типа проекта (используется в конструкторе)
     * @returns {string} 
  - [METHOD] detectProjectType
    > Определение типа проекта
     * @returns {string} 
  - [METHOD] getProjectInfo
    > Получение информации о проекте
     * @returns {Object} 
  - [METHOD] isDuplicateReadme
    > Проверка дублирования README файлов
     * @param {string} filePath - путь к файлу
     * @param {string} fileName - имя файла
     * @returns {boolean} 
  - [METHOD] analyzeFileContent
    > Анализ содержимого файла
     * @param {string} filePath - путь к файлу
     * @param {string} projectType - тип проекта
     * @returns {Object} 
  - [METHOD] detectArea
    > Определение области по пути файла
     * @param {string} filePath - путь к файлу
     * @param {string} fileName - имя файла
     * @param {Object} contentOrAnalysis - содержимое или анализ файла
     * @returns {string} 
  - [METHOD] detectComponentType
    > Определение типа компонента
     * @param {string} fileName - имя файла
     * @param {string} content - содержимое файла
     * @param {string} projectType - тип проекта
     * @returns {string} 
  - [METHOD] generateDescription
    > Генерация описания компонента
     * @param {string} fileName - имя файла
     * @param {Object} analysis - анализ файла
     * @param {string} projectType - тип проекта
     * @returns {string} 
  - [METHOD] groupAnchorsByArea
    > Группировка якорей по областям
     * @returns {Object} 
  - [METHOD] getAreaName
    > Получение имени области
     * @param {string} area - код области
     * @returns {string} 
  - [METHOD] getTypeName
    > Получение имени типа
     * @param {string} type - код типа
     * @returns {string} 
  - [METHOD] generate
    > Основной метод генерации - координация работы всех менеджеров
     * @param {Object} options - опции генерации
     * @param {boolean} options.detailed - генерировать детальные файлы (по умолчанию true)
     * @param {boolean} options.debug - включить отладочную информацию (по умолчанию false)
     * @param {string} options.compact - уровень компактности: 'full', 'compact', 'minimal', 'ultra-minimal' (по умолчанию 'compact')

## Зависимости:
- path (path)
- fs (fs)
- ./managers/AnchorManager.js ({ AnchorManager })
- ./managers/GraphManager.js ({ GraphManager })
- ./managers/FileManager.js ({ FileManager })
- ./managers/StatisticsManager.js ({ StatisticsManager })
- ./managers/DocumentationManager.js ({ DocumentationManager })
- ./managers/js/JSProjectManager.js ({ JSProjectManager })
- ./managers/GoProjectManager.js ({ GoProjectManager })

## Связанные якоря:
- [SC1](./SC1.md) - AnchorManager.js - классы: AnchorManager - методы: scanProject; constructor —...
- [SC5](./SC5.md) - GraphManager.js - классы: GraphManager - методы: constructor — function Object()...
- [SC3](./SC3.md) - FileManager.js - классы: FileManager - методы: constructor — function Object() {...
- [SC11](./SC11.md) - StatisticsManager.js - классы: StatisticsManager - методы: constructor —...
- [SC2](./SC2.md) - DocumentationManager.js - классы: DocumentationManager - методы: trim;...
- [SC10](./SC10.md) - JSProjectManager.js - классы: JSProjectManager - методы: constructor — function...
- [SC4](./SC4.md) - GoProjectManager.js - классы: GoProjectManager - функции: name - методы: trim;...
- [SC9](./SC9.md) - JSProjectAnalyzer.js - классы: JSProjectAnalyzer - методы: constructor —...
- [SC8](./SC8.md) - JSFileAnalyzer.js - классы: JSFileAnalyzer - методы: analyzeJavaScript — Анализ...
- [SC7](./SC7.md) - JSDocExtractor.js - классы: JSDocExtractor - методы: extractJSDoc — Извлечение...
- ... и ещё 3 связанных компонентов

