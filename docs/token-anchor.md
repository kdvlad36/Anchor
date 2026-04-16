# Система контекстных токенов-якорей

## Концепция

**Токен-якорь** - это короткий уникальный идентификатор (3-8 символов), который содержит максимум информации о компоненте в минимальном объёме токенов.

### Принцип работы:
1. **Фаза 1**: Агент получает компактную карту всех якорей проекта
2. **Фаза 2**: Агент анализирует задачу и выбирает релевантные якоря
3. **Фаза 3**: Подгружается детальная информация только по выбранным якорям

---

## Структура токена-якоря

### Формат: `[ОБЛАСТЬ][ТИП][НОМЕР]`

**Области (1 символ):**
- `U` - User Interface
- `A` - API  
- `D` - Database
- `S` - Services/Business Logic
- `T` - Tests
- `C` - Configuration
- `I` - Infrastructure

**Типы (1-2 символа):**
- `C` - Controller
- `M` - Model
- `V` - View
- `S` - Service
- `R` - Repository
- `H` - Helper
- `MW` - Middleware
- `CF` - Config

**Номер (1-2 цифры):**
- Порядковый номер компонента

### Примеры якорей:
- `UC1` - User Controller 1 (главный контроллер пользователей)
- `AM3` - API Model 3 (модель данных API)
- `DS2` - Database Service 2 (сервис работы с БД)
- `UR5` - User Repository 5 (репозиторий пользователей)

---

## Практический пример: E-commerce проект

### 1. Карта якорей проекта (.anchors)

```yaml
# === FRONTEND ===
U:
  UC1: "UserController - авторизация, профиль"
  UC2: "ProductController - каталог, поиск"
  UC3: "CartController - корзина, заказы"
  UV1: "HeaderView - шапка сайта"
  UV2: "ProductListView - список товаров"
  UV3: "CartView - страница корзины"
  US1: "AuthService - работа с JWT"
  US2: "CartService - управление корзиной"

# === BACKEND API ===
A:
  AC1: "AuthController - /api/auth/*"
  AC2: "ProductController - /api/products/*" 
  AC3: "OrderController - /api/orders/*"
  AM1: "UserModel - схема пользователя"
  AM2: "ProductModel - схема товара"
  AM3: "OrderModel - схема заказа"
  AS1: "EmailService - отправка писем"
  AS2: "PaymentService - работа с платежами"

# === DATABASE ===
D:
  DR1: "UserRepository - CRUD пользователей"
  DR2: "ProductRepository - CRUD товаров"
  DR3: "OrderRepository - CRUD заказов"
  DM1: "UserMigration - создание таблиц users"
  DM2: "ProductMigration - создание таблиц products"

# === SERVICES ===
S:
  SS1: "NotificationService - уведомления"
  SS2: "InventoryService - учёт остатков"
  SS3: "RecommendationService - рекомендации"

# === TESTS ===
T:
  TU1: "UserControllerTest - тесты авторизации"
  TU2: "ProductControllerTest - тесты каталога"
  TI1: "IntegrationTest - сквозные тесты"

# === CONFIG ===
C:
  CF1: "DatabaseConfig - настройки БД"
  CF2: "RedisConfig - настройки кэша"
  CF3: "EmailConfig - настройки почты"
```

### 2. Диалог агента с системой

**Пользователь:** "Нужно добавить функцию сброса пароля"

**Агент (фаза 1):** Анализирую карту якорей... 
*Загружает .anchors файл (47 токенов)*

**Агент (фаза 2):** Для сброса пароля потребуются:
- `AC1` - AuthController (добавить endpoint)
- `AM1` - UserModel (возможно, поле reset_token)
- `AS1` - EmailService (отправка ссылки сброса)
- `DR1` - UserRepository (методы работы с токенами)

Подгружаю детали по выбранным якорям...

**Агент (фаза 3):** 
*Загружает детальную информацию только по 4 якорям вместо всех 25+*

### 3. Детальные файлы якорей

**Файл: `.anchors/AC1.md`**
```markdown
# AC1: AuthController

**Расположение:** `src/api/controllers/AuthController.js`
**Ответственность:** Аутентификация и авторизация пользователей

## Текущие endpoint'ы:
- POST /api/auth/login
- POST /api/auth/register  
- POST /api/auth/refresh
- DELETE /api/auth/logout

## Связанные якоря:
- AM1 (UserModel) - для работы с данными пользователя
- AS1 (EmailService) - для отправки подтверждений
- DR1 (UserRepository) - для CRUD операций

## Архитектурные особенности:
- Использует JWT токены
- Middleware для проверки прав доступа
- Валидация через Joi схемы
```

**Файл: `.anchors/AS1.md`**
```markdown
# AS1: EmailService

**Расположение:** `src/services/EmailService.js`
**Ответственность:** Отправка email уведомлений

## Текущие методы:
- sendWelcomeEmail()
- sendOrderConfirmation()
- sendPasswordChanged()

## Конфигурация:
- SMTP настройки в CF3 (EmailConfig)
- Шаблоны в `templates/emails/`

## Зависимости:
- nodemailer
- handlebars (для шаблонов)
```

---

## Преимущества системы

### 🚀 **Экономия токенов**
- Карта якорей: ~50 токенов вместо 2000+ в полном манифесте
- Загрузка деталей по требованию: только нужные компоненты
- В примере выше: 200 токенов вместо 5000+

### 🎯 **Точность навигации** 
- Агент быстро находит нужные компоненты
- Структурированная система именования
- Понятные связи между компонентами

### 🔄 **Простота поддержки**
- Один файл .anchors для обзора
- Отдельные файлы для каждого якоря
- Лёгкое добавление новых компонентов

### ⚡ **Быстрая работа**
- Двухэтапная загрузка
- Минимальные задержки
- Масштабируется на любые проекты

---

## Инструменты автоматизации

### Генератор якорей (anchor-gen.js)

```javascript
const fs = require('fs');
const path = require('path');

class AnchorGenerator {
  constructor(projectRoot) {
    this.projectRoot = projectRoot;
    this.anchors = new Map();
    this.counters = {
      U: 1, A: 1, D: 1, S: 1, T: 1, C: 1, I: 1
    };
  }

  // Автоматическое сканирование проекта
  scanProject() {
    this.scanDirectory('src/controllers', 'Controller', 'C');
    this.scanDirectory('src/models', 'Model', 'M');
    this.scanDirectory('src/services', 'Service', 'S');
    // ... другие директории
  }

  // Генерация якоря для файла
  generateAnchor(filePath, type) {
    const area = this.detectArea(filePath);
    const number = this.counters[area]++;
    return `${area}${type}${number}`;
  }

  // Создание .anchors файла
  generateAnchorsFile() {
    const content = this.buildAnchorsContent();
    fs.writeFileSync('.anchors', content);
  }
}
```

### VS Code расширение

```json
{
  "name": "anchor-navigator",
  "commands": [
    {
      "command": "anchor.generate",
      "title": "Generate Project Anchors"
    },
    {
      "command": "anchor.navigate", 
      "title": "Navigate to Anchor"
    },
    {
      "command": "anchor.update",
      "title": "Update Anchor Description"
    }
  ]
}
```

---

## Реальные кейсы использования

### Кейс 1: Багфикс
**Задача:** "Исправить ошибку в обновлении профиля"

**Без якорей:** Агент просматривает весь манифест (3000 токенов)
**С якорями:** 
1. Карта якорей (50 токенов) → выбор UC1, AM1, DR1
2. Детали по 3 якорям (400 токенов)
3. **Экономия: 85%**

### Кейс 2: Новая функция
**Задача:** "Добавить интеграцию с Telegram"

**Логика агента:**
1. Анализ карты → нет телеграм-якорей
2. Предложение новых якорей: ST1 (TelegramService), AT1 (TelegramAPI)
3. Связи с существующими: SS1 (NotificationService), CF1 (Config)

### Кейс 3: Рефакторинг
**Задача:** "Оптимизировать работу с базой данных"

**Агент находит:** Все D-якоря (DR1, DR2, DR3, DM1, DM2)
**Анализирует:** Только компоненты БД без загрузки UI/API логики

---

## Рекомендации по внедрению

### Этап 1: Базовая структура
1. Создать `.anchors` файл с основными компонентами
2. Добавить 10-15 ключевых якорей
3. Протестировать с простыми задачами

### Этап 2: Детализация  
1. Создать папку `.anchors/` с файлами описаний
2. Добавить связи между якорями
3. Внедрить в workflow команды

### Этап 3: Автоматизация
1. Настроить автогенерацию якорей
2. Интегрировать с CI/CD
3. Добавить инструменты в IDE

**Результат:** Агент работает в 5-10 раз эффективнее по токенам при сохранении полного понимания проекта!