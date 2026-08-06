# Panto - Интернет-магазин мебели

<img width="1900" height="899" alt="image" src="https://github.com/user-attachments/assets/7a844989-9184-44f4-9dd0-2030d9dbf813" />

Полнофункциональный интернет-магазин мебели с админ-панелью, корзиной, личным кабинетом и системой заказов. Разработан на чистом JavaScript с бэкендом на Node.js + Express и SQLite.

Пример как выглядит <a href="https://dron-olya7.github.io/panto-furniture-shop/">главная страница</a>.

За основу взят <a href="https://www.figma.com/design/6Z5fyYdPfgcSEMVQA9qNyP/Panto---Furniture-Landing-Page-Design--Community-?node-id=131-1408&p=f&t=3Z0GNV7EwmD2R7IL-0" target="_blank">макет в Figma</a>.

---

## О проекте

Panto - это полноценный интернет-магазин мебели, созданный для демонстрации навыков fullstack-разработки. Проект включает в себя как клиентскую часть с адаптивным дизайном, так и серверную часть с базой данных и REST API.

---

## Основные возможности

### Для пользователей

- Каталог товаров с фильтрацией по категориям, цене и поиску
- Корзина с добавлением, удалением и изменением количества товаров
- Оформление заказа с формой доставки и расчетом стоимости
- Личный кабинет с профилем, историей заказов и сменой пароля
- Отзывы с рейтингом и фото
- Поиск с автоподсказками

### Для администратора

- Дашборд со статистикой
- Управление товарами (CRUD)
- Управление заказами (изменение статусов)
- Модерация отзывов
- Управление пользователями

---

## Технологии

### Фронтенд

- HTML5
- CSS / SASS
- JavaScript (ES Modules)
- Fetch API

### Бэкенд

- Node.js
- Express
- SQLite
- sqlite3

---

## Установка и запуск

### 1. Клонирование репозитория

```bash
git clone https://github.com/dron-olya7/panto-furniture-shop-bd.git
cd panto-furniture-shop-bd
```

### 2. Установка зависимостей

```bash
cd backend
npm install
```

### 3. Настройка окружения

Создайте файл .env в папке backend:
```bash
text
PORT=8000
NODE_ENV=development
```

### 4. Запуск сервера

```bash
cd backend
npm run dev
```

### 5. Открытие в браузере

http://localhost:8000

## Алминиститавная панель

http://localhost:8000/admin/index.html

### Тестовые данные

Администратор
Email: admin@panto.com
Password: admin123

