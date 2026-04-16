# SC9: JSProjectAnalyzer.js

**Расположение:** `src/managers/js/JSProjectAnalyzer.js`
**Язык:** javascript
**Область:** Services
**Тип:** Controller

- [CLASS] JSProjectAnalyzer
  > JSProjectAnalyzer - анализ JS/TS проектов Отвечает за: - Определение типа проекта (JS vs TS) - Работа с package.json/tsconfig.json - Получение информации о проекте

  - [METHOD] constructor
  - [METHOD] getProjectName
    > Получение имени проекта из package.json
     * @returns {string} 
  - [METHOD] getPackageInfo
    > Извлечение информации о проекте из package.json
     * @returns {Object|null} 
  - [METHOD] getProjectInfo
    > Получение общей информации о JS/TS проекте
     * @returns {Object} 
  - [METHOD] detectProjectType
    > Определение типа проекта (JS vs TS)
     * @returns {string} 
  - [METHOD] loadTsConfig
    > Загрузка tsconfig.json
     * @returns {Object|null} 
  - [METHOD] resolveTsAlias
    > Разрешение алиасов TypeScript
     * @param {string} importPath - путь импорта
     * @returns {string|null} 
  - [METHOD] normalizeImportPath
    > Нормализация пути импорта
     * @param {string} importPath - путь импорта
     * @param {string} currentFilePath - текущий файл
     * @returns {string|null} 

## Зависимости:
- fs (fs)
- path (path)
- glob (glob)

## Связанные якоря:
*Прямые связи не найдены*

