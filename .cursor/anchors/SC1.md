# SC1: AnchorManager.js

**Расположение:** `src/managers/AnchorManager.js`
**Язык:** javascript
**Область:** Services
**Тип:** Controller

- [CLASS] AnchorManager

  - [METHOD] constructor
  - [METHOD] setSpecializedManager
    > Установка специализированного менеджера
     * @param {Object} specializedManager - специализированный менеджер
  - [METHOD] scanProject
    > Сканирование проекта и создание якорей
     * @param {Object} projectType - тип проекта
     * @param {Function} analyzeFileContent - функция анализа файла
     * @param {Function} detectArea - функция определения области
     * @param {Function} detectComponentType - функция определения типа компонента
     * @param {Function} generateDescription - функция генерации описания
     * @param {Function} isDuplicateReadme - функция проверки дублирования README
     * @param {Function} getFilePatterns - функция получения паттернов файлов
  - [METHOD] findAnchorByPath
    > ' ] }; for (const pattern of allPatterns) { const files = glob.sync(pattern, options); // Дополнительная фильтрация на случай если glob пропустил что-то const filteredFiles = files.filter(filePath => { const pathParts = filePath.split(path.sep); const systemFolders = ['node_modules', 'vendor', 'bower_components', 'jspm_packages', 'dist', 'build', 'out', 'target', 'bin', 'obj', 'lib-cov', 'coverage', 'nyc_output', '.git', '.svn', '.hg', '.bzr', '.vscode', '.idea', '.vs', 'tmp', 'temp', '.tmp', '.temp', 'logs', '.npm', '.yarn', '.cache', '.parcel-cache', '.nyc_output', '.coverage', 'docs', 'site', '.docusaurus']; return !pathParts.some(part => systemFolders.includes(part)); }); // Логируем если были отфильтрованы файлы if (files.length > filteredFiles.length) { console.log(` 🔍 Паттерн ${pattern}: найдено ${files.length}, отфильтровано ${files.length - filteredFiles.length}, обработано ${filteredFiles.length}`); } for (const filePath of filteredFiles) { const fullPath = path.join(this.projectRoot, filePath); const fileName = path.basename(filePath); const relativePath = path.relative(this.projectRoot, fullPath); // Проверяем, что это файл, а не директория if (!fs.statSync(fullPath).isFile()) { continue; } // Читаем содержимое файла const content = fs.readFileSync(fullPath, 'utf8'); // Анализ файла const analysis = analyzeFileContent(fullPath, projectType); // Определение области и типа const area = detectArea(relativePath, fileName, analysis); const componentType = detectComponentType(fileName, content, projectType); // Генерация якоря const anchor = `${area}${componentType}${this.counters[area]}`; this.counters[area]++; // Проверяем, что файл не дублируется const existingAnchor = Array.from(this.anchors.entries()).find(([_, info]) => info.path === relativePath); if (existingAnchor) { continue; } // Проверяем дублирование README файлов (uppercase/lowercase) if (isDuplicateReadme(relativePath, fileName)) { continue; } // Проверяем, что якорь не дублируется if (this.anchors.has(anchor)) { // Если якорь уже существует, пропускаем этот файл continue; } // Генерация описания const description = generateDescription(fileName, analysis, projectType); // Сохранение якоря this.anchors.set(anchor, { path: relativePath, description: description, area: area, type: componentType }); // Детальная информация this.detailedAnchors.set(anchor, { path: relativePath, fullPath: fullPath, analysis: analysis, area: area, type: componentType, projectType: projectType }); } } console.log(`✅ Найдено ${this.anchors.size} компонентов`); } /** Поиск якоря по пути файла
     * @param {string} filePath - путь к файлу
     * @returns {string|null} 
  - [METHOD] findAnchorByName
    > Поиск якоря по имени файла или функции
     * @param {string} name - имя файла или функции
     * @returns {string|null} 
  - [METHOD] findAnchorByExport
    > Поиск якоря по экспортируемому имени
     * @param {string} exportName - экспортируемое имя
     * @returns {string|null} 
  - [METHOD] groupAnchorsByArea
    > Группировка якорей по областям
     * @returns {Object} 
  - [METHOD] getAnchors
    > Получение коллекции якорей
     * @returns {Map} 
  - [METHOD] getDetailedAnchors
    > Получение детальной коллекции якорей
     * @returns {Map} 
  - [METHOD] getCounters
    > Получение счетчиков якорей
     * @returns {Object} 
  - [METHOD] findSpecialPathMatch
    > Поиск специальных совпадений путей (универсальный метод)
     * @param {string} normalizedPath - нормализованный путь
     * @param {string} infoFileName - имя файла из информации
     * @returns {boolean} 
  - [METHOD] findSpecialPatternMatch
    > Поиск специальных совпадений паттернов (универсальный метод)
     * @param {string} lastPart - последняя часть пути
     * @param {string} infoLastPart - последняя часть пути из информации
     * @returns {boolean} 

## Зависимости:
- fs (fs)
- path (path)
- glob (glob)

## Связанные якоря:
*Прямые связи не найдены*

