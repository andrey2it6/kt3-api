// Глобальная переменная для хранения соединения с базой данных
let db;

// Название базы данных и таблицы
const dbName = 'MyDatabase';
const tableName = 'users';
const dbVersion = 1;

/**
 * ЗАДАНИЕ 1: Подключение к IndexedDB
 * Открываем соединение с базой данных и настраиваем обработчики событий
 */
function initDatabase() {
    // Открываем соединение с базой данных (метод "open")
    const request = indexedDB.open(dbName, dbVersion);

    // Событие "onupgradeneeded" - срабатывает при создании/обновлении базы данных
    request.onupgradeneeded = function(event) {
        console.log('Обновление структуры базы данных...');
        const database = event.target.result;

        // Создаём таблицу tableName, если её на данный момент не существует
        if (!database.objectStoreNames.contains(tableName)) {
            // Создаём хранилище объектов с автоинкрементным ключом
            const objectStore = database.createObjectStore(tableName, { 
                keyPath: 'id', 
                autoIncrement: true 
            });

            // Создаём индексы для быстрого поиска
            objectStore.createIndex('name', 'name', { unique: false });
            objectStore.createIndex('email', 'email', { unique: false });
            
            console.log(`Таблица "${tableName}" успешно создана`);
        }
    };

    // Событие "onsuccess" - срабатывает при успешном подключении
    request.onsuccess = function(event) {
        // Инициализируем глобальную переменную "db"
        db = event.target.result;
        console.log('Успешное подключение к базе данных');
        
        // Обновляем таблицу после успешного подключения
        updateTable();
    };

    // Событие "onerror" - срабатывает при ошибке подключения
    request.onerror = function(event) {
        // Выводим в консоль описание ошибки
        console.error('Ошибка подключения к базе данных:', event.target.error);
        alert('Ошибка подключения к базе данных: ' + event.target.error);
    };
}

// Инициализируем базу данных при загрузке скрипта
initDatabase();
