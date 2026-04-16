# Установка и использование генератора якорей

## 📦 Package.json

```json
{
  "name": "anchor-generator",
  "version": "1.1.0",
  "description": "Генератор контекстных токенов-якорей для JS/TS/Go проектов",
  "main": "anchor-generator.js",
  "bin": {
    "anchor-gen": "./anchor-generator.js"
  },
  "scripts": {
    "generate": "node anchor-generator.js",
    "test": "node test-generator.js"
  },
  "dependencies": {
    "glob": "^8.1.0"
  },
  "keywords": ["anchors", "code-navigation", "ai-agent", "documentation"],
  "author": "Your Name",
  "license": "MIT"
}
```

## 🚀 Быстрый старт

### 1. Установка
```bash
# В папке с генератором
npm install

# Глобальная установка
npm install -g .

# Или локально в проект
npm install glob
```

### 2. Использование

#### Базовая команда:
```bash
# В корне вашего проекта
node path/to/anchor-generator.js

# Или если установлен глобально
anchor-gen

# Для конкретной папки
anchor-gen ./my-project
```

#### С опциями:
```bash
# Без детальных файлов
anchor-gen --no-detailed

# Режим отладки (детальная резолюция импортов и связей)
anchor-gen --debug
```

## 📁 Результат работы

### Создаваемые файлы:
```
project/
└── .cursor/                # Директория Cursor
    └── anchors/            # Якоря проекта
        ├── .anchor.md      # Основная карта якорей (50-100 токенов)
        ├── .graph.md       # Граф связей между якорями
        ├── AC1.md          # Детали по каждому якорю
        ├── SS2.md
        └── ...
```

### Пример .anchor.md файла:
```yaml
# Project Anchors Map
# Generated automatically

# === API ===
A:
  AC1: "userController.js - функции: register, login, getProfile - методы: validateRequest"
  AC2: "productController.js - функции: getProducts, createProduct"

# === SERVICES ===
S:
  SS1: "emailService.js - классы: EmailService - методы: sendEmail, sendWelcome"
  SS2: "paymentService.js - классы: PaymentService - методы: processPayment"

# === DATABASE ===
D:
  DM1: "userModel.js - классы: User"
  DR1: "userRepository.go - структуры: UserRepo - функции: Create, FindByID"

# === TESTS ===
T:
  TT1: "userController.test.js - функции: testRegister, testLogin"
```

### Примеры детальных файлов:

**AC1.md (API Controller):**
```markdown
# AC1: userController.js

**Расположение:** `app/controllers/userController.js`
**Язык:** javascript
**Область:** API
**Тип:** Controller

## Функции:
- register()
- login()
- getProfile()

## Методы:
- validateRequest()
- processResponse()

## Зависимости:
- express
- bcrypt
- jwt

## Связанные якоря:
*Связанные якоря рассчитаны по импортам/комментариям и графу*
```

**SS1.md (Service):**
```markdown
# SS1: emailService.js

**Расположение:** `app/services/emailService.js`
**Язык:** javascript
**Область:** Services
**Тип:** Service

## Классы:
- EmailService

## Методы:
- sendEmail()
- sendWelcome()
- validateEmail()

## Зависимости:
- nodemailer
- config

## Связанные якоря:
*Связанные якоря рассчитаны по импортам/комментариям и графу*
```

**DR1.md (Go Repository):**
```markdown
# DR1: userRepository.go

**Расположение:** `internal/repository/userRepository.go`
**Язык:** golang
**Область:** Database
**Тип:** Repository

## Структуры:
- UserRepository
- User

## Экспортируемые функции:
- Create()
- FindByID()
- Update()
- Delete()

## Зависимости:
- database/sql
- context

## Связанные якоря:
*Связанные якоря рассчитаны по импортам/комментариям и графу*
```

## 🎯 Примеры использования в IDE

### VS Code интеграция

1. **Быстрый поиск якорей:**
   - `Ctrl+P` → введите `.anchor.md`
   - Откроется карта якорей

2. **Навигация к компоненту:**
   - `Ctrl+P` → введите `AC1.md` 
   - Откроется детальное описание

3. **Поиск по содержимому:**
   - `Ctrl+Shift+F` → поиск по всем `.cursor/anchors/*.md`

### Автодополнение для агента

**Промпт для агента:**
```
Загрузи карту якорей из файла .cursor/anchors/.anchor.md в корне проекта.
Для работы с конкретными компонентами запрашивай детали:
"Покажи детали якоря AC1" → загрузка .cursor/anchors/AC1.md
```

## 🔧 Настройка под ваши проекты

### 1. JavaScript проекты

**Express.js:**
```javascript
// Добавьте в patterns.javascript:
routes: ['**/routes/**/*.js'],
controllers: ['**/controllers/**/*.js'],
middleware: ['**/middleware/**/*.js']
```

**React:**
```javascript
// Добавьте в patterns.javascript:
components: ['**/components/**/*.{js,jsx}', '**/src/**/*.{js,jsx}'],
hooks: ['**/hooks/**/*.js', '**/src/hooks/**/*.js'],
pages: ['**/pages/**/*.{js,jsx}', '**/src/pages/**/*.{js,jsx}']
```

**Next.js:**
```javascript
api: ['**/pages/api/**/*.js', '**/api/**/*.js'],
pages: ['**/pages/**/*.{js,jsx}'],
components: ['**/components/**/*.{js,jsx}']
```

### 2. Go проекты

**Стандартная структура:**
```javascript
// Уже настроено в patterns.golang:
handlers: ['**/handlers/**/*.go'],
services: ['**/services/**/*.go'],
models: ['**/models/**/*.go'],
repositories: ['**/repositories/**/*.go']
```

**Gin Framework:**
```javascript
// Добавьте в patterns.golang:
routes: ['**/routes/**/*.go'],
handlers: ['**/handlers/**/*.go', '**/controllers/**/*.go'],
middleware: ['**/middleware/**/*.go']
```

## 🛠️ Расширенная настройка

### Создание конфигурационного файла

**anchor.config.js:**
```javascript
module.exports = {
  patterns: {
    // Дополнительные паттерны
    custom: ['**/my-special-folder/**/*.js']
  },
  exclude: [
    // Дополнительные исключения
    '**/legacy/**',
    '**/deprecated/**'
  ],
  areas: {
    // Кастомные области
    'B': 'BLOCKCHAIN',
    'ML': 'MACHINE_LEARNING'
  }
};
```

### Использование с конфигом:
```javascript
const generator = new AnchorGenerator('.');
generator.loadConfig('./anchor.config.js');
await generator.generate();
```

## ✨ Новые возможности

### Улучшенное определение функций
- Фильтрация служебных слов (`function`, `const`, `let`, `var`)
- Точное определение стрелочных функций и async функций
- Определение методов в классах

### Улучшенное определение типов
- Для Go: анализ содержимого файлов для точного определения типов
- Для JavaScript: определение методов в классах
- Предотвращение дублирования якорей

### Новая структура файлов
- Все файлы создаются в `.cursor/anchors/`
- Основной файл: `.anchor.md`
- Детальные файлы: `AC1.md`, `SS1.md` и т.д.

## 📊 Статистика проекта

После генерации вы увидите:
```
🎉 Генерация завершена!
📊 Статистика:
   - Всего якорей: 15
   - API: 3
   - Services: 5
   - Database: 4
   - Tests: 3
```
