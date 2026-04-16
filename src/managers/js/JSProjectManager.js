import { JSProjectAnalyzer } from './JSProjectAnalyzer.js';
import { JSFileAnalyzer } from './JSFileAnalyzer.js';
import { JSDocExtractor } from './JSDocExtractor.js';
import { JSComponentDetector } from './JSComponentDetector.js';
import { JSDescriptionGenerator } from './JSDescriptionGenerator.js';
import { JSStatisticsGenerator } from './JSStatisticsGenerator.js';

/**
 * JSProjectManager - координатор для JS/TS проектов (Facade Pattern)
 * Отвечает за:
 * - Координация работы всех специализированных компонентов
 * - Единая точка входа для работы с JS/TS проектами
 * - Упрощенный интерфейс для внешних клиентов
 */
export class JSProjectManager {
  constructor(projectRoot) {
    this.projectRoot = projectRoot;
    
    // Инициализация специализированных компонентов
    this.projectAnalyzer = new JSProjectAnalyzer(projectRoot);
    this.fileAnalyzer = new JSFileAnalyzer();
    this.jsdocExtractor = new JSDocExtractor();
    this.componentDetector = new JSComponentDetector();
    this.descriptionGenerator = new JSDescriptionGenerator(this.fileAnalyzer);
    this.statisticsGenerator = new JSStatisticsGenerator();
  }

  /**
   * Получение имени проекта из package.json
   * @returns {string} - имя проекта
   */
  getProjectName() {
    return this.projectAnalyzer.getProjectName();
  }

  /**
   * Извлечение информации о проекте из package.json
   * @returns {Object|null} - информация о package.json или null
   */
  getPackageInfo() {
    return this.projectAnalyzer.getPackageInfo();
  }

  /**
   * Получение общей информации о JS/TS проекте
   * @returns {Object} - информация о проекте
   */
  getProjectInfo() {
    return this.projectAnalyzer.getProjectInfo();
  }

  /**
   * Определение типа проекта (JS vs TS)
   * @returns {string} - тип проекта
   */
  detectProjectType() {
    return this.projectAnalyzer.detectProjectType();
  }

  /**
   * Определение области для JS/TS файлов
   * @param {string} filePath - путь к файлу
   * @param {string} fileName - имя файла
   * @param {Object} contentOrAnalysis - содержимое или анализ файла
   * @returns {string} - область файла
   */
  detectArea(filePath, fileName, contentOrAnalysis) {
    return this.componentDetector.detectArea(filePath, fileName, contentOrAnalysis);
  }

  /**
   * Определение типа компонента для JS/TS
   * @param {string} fileName - имя файла
   * @param {string} content - содержимое файла
   * @param {string} projectType - тип проекта
   * @returns {string} - тип компонента
   */
  detectComponentType(fileName, content, projectType) {
    return this.componentDetector.detectComponentType(fileName, content, projectType);
  }

  /**
   * Универсальный анализ файла
   * @param {string} content - содержимое файла
   * @param {string} fileName - имя файла
   * @param {string} projectType - тип проекта
   * @returns {Object} - анализ файла
   */
  analyzeFileContent(content, fileName, projectType) {
    // Сначала анализируем структуру файла
    const analysis = this.fileAnalyzer.analyzeFileContent(content, fileName, projectType);
    
    // Затем обогащаем анализ JSDoc комментариями
    return this.jsdocExtractor.enrichAnalysisWithJSDoc(analysis, content);
  }

  /**
   * Генерация описания для JS/TS
   * @param {string} fileName - имя файла
   * @param {Object} analysis - анализ файла
   * @param {string} projectType - тип проекта
   * @returns {string} - описание
   */
  generateDescription(fileName, analysis, projectType) {
    return this.descriptionGenerator.generateDescription(fileName, analysis, projectType);
  }

  /**
   * Генерация языково-специфичного содержимого для JS/TS
   * @param {string} anchor - якорь
   * @param {Object} info - информация о якоре
   * @param {Object} analysis - анализ файла
   * @returns {string} - языково-специфичное содержимое
   */
  generateLanguageSpecificContent(anchor, info, analysis) {
    return this.descriptionGenerator.generateLanguageSpecificContent(anchor, info, analysis);
  }

  /**
   * Генерация языково-специфичной статистики для JS/TS
   * @param {Map} detailedAnchors - детальная коллекция якорей
   * @param {Object} projectInfo - информация о проекте
   * @returns {string} - языково-специфичная статистика
   */
  generateLanguageSpecificStatistics(detailedAnchors, projectInfo) {
    return this.statisticsGenerator.generateLanguageSpecificStatistics(detailedAnchors, projectInfo);
  }

  /**
   * Генерация языково-специфичной консольной статистики для JS/TS
   * @param {Map} detailedAnchors - детальная коллекция якорей
   * @param {Object} projectInfo - информация о проекте
   */
  generateLanguageSpecificConsoleStatistics(detailedAnchors, projectInfo) {
    this.statisticsGenerator.generateLanguageSpecificConsoleStatistics(detailedAnchors, projectInfo);
  }

  /**
   * Получение паттернов файлов для JS/TS проектов
   * @returns {Object} - паттерны файлов
   */
  getFilePatterns() {
    return this.componentDetector.getFilePatterns();
  }

  /**
   * Генерация секции информации о проекте для JS/TS
   * @param {Object} projectInfo - информация о проекте
   * @returns {string} - содержимое секции
   */
  generateProjectInfoSection(projectInfo) {
    return this.statisticsGenerator.generateProjectInfoSection(projectInfo);
  }

  /**
   * Генерация консольной информации о проекте
   * @param {Object} projectInfo - информация о проекте
   */
  generateConsoleProjectInfo(projectInfo) {
    this.statisticsGenerator.generateConsoleProjectInfo(projectInfo);
  }

  /**
   * Получение паттернов файлов кода для JS/TS
   * @returns {Array} - массив регулярных выражений для поиска файлов кода
   */
  getCodeFilePatterns() {
    return this.componentDetector.getCodeFilePatterns();
  }

  /**
   * Поиск специальных совпадений путей для JS/TS файлов
   * @param {string} normalizedPath - нормализованный путь
   * @param {string} infoFileName - имя файла из информации
   * @returns {boolean} - найдено ли совпадение
   */
  findSpecialPathMatch(normalizedPath, infoFileName) {
    return this.componentDetector.findSpecialPathMatch(normalizedPath, infoFileName);
  }

  /**
   * Поиск специальных совпадений паттернов для JS/TS файлов
   * @param {string} lastPart - последняя часть пути
   * @param {string} infoLastPart - последняя часть пути из информации
   * @returns {boolean} - найдено ли совпадение
   */
  findSpecialPatternMatch(lastPart, infoLastPart) {
    return this.componentDetector.findSpecialPatternMatch(lastPart, infoLastPart);
  }

  /**
   * Нормализация пути импорта
   * @param {string} importPath - путь импорта
   * @param {string} currentFilePath - текущий файл
   * @returns {string|null} - нормализованный путь или null для внешних библиотек
   */
  normalizeImportPath(importPath, currentFilePath) {
    return this.projectAnalyzer.normalizeImportPath(importPath, currentFilePath);
  }

  /**
   * Извлечение соответствия классов и их методов
   * @param {string} filePath - путь к файлу
   * @param {Object} analysis - анализ файла
   * @returns {Map} - карта класс -> массив методов
   */
  extractClassMethodMapping(filePath, analysis) {
    return this.fileAnalyzer.extractClassMethodMapping(filePath, analysis);
  }
}
