// Тестовый класс для проверки JSDoc
export class TestClass {
  constructor() {
    this.name = 'test';
  }

  /**
   * Тестовая функция с JSDoc
   * @param {string} param - параметр функции
   * @returns {string} результат
   */
  testFunction(param) {
    return param;
  }

  // Обычная функция без JSDoc
  simpleFunction() {
    return 'simple';
  }
}

/**
 * Тестовый класс 2
 * @description Тестовый класс 2
 * @param {string} param - параметр класса 2
 * @returns {string} результат класса 2
 */
export class TestClass2 {
  /**
   * Конструктор класса 2
   */
  constructor() {
    this.name = 'test2';
  }
}