/**
 * ЗАДАНИЕ 2: Функция updateTable()
 * Перерисовывает таблицу и выводит все записи из базы данных
 */
function updateTable() {
    // Проверяем, что база данных инициализирована
    if (!db) {
        console.warn('База данных ещё не инициализирована');
        return;
    }

    // Получаем tbody таблицы
    const tableBody = document.getElementById('tableBody');
    
    // Очищаем текущее содержимое таблицы
    tableBody.innerHTML = '';

    // Создаём транзакцию для чтения данных
    const transaction = db.transaction([tableName], 'readonly');
    const objectStore = transaction.objectStore(tableName);
    
    // Получаем все записи из хранилища
    const request = objectStore.getAll();

    request.onsuccess = function(event) {
        const records = event.target.result;
        
        // Если записей нет, показываем сообщение
        if (records.length === 0) {
            tableBody.innerHTML = '<tr><td colspan="6" class="empty-message">Нет записей в базе данных</td></tr>';
            return;
        }

        // Перебираем все записи и добавляем их в таблицу
        records.forEach(record => {
            const row = document.createElement('tr');
            
            // Колонка ID (не редактируется)
            const idCell = document.createElement('td');
            idCell.textContent = record.id;
            row.appendChild(idCell);

            // Колонка Имя (редактируется)
            const nameCell = document.createElement('td');
            nameCell.textContent = record.name;
            nameCell.setAttribute('contentEditable', 'true');
            nameCell.dataset.field = 'name';
            nameCell.dataset.key = record.id;
            row.appendChild(nameCell);

            // Колонка Возраст (редактируется)
            const ageCell = document.createElement('td');
            ageCell.textContent = record.age;
            ageCell.setAttribute('contentEditable', 'true');
            ageCell.dataset.field = 'age';
            ageCell.dataset.key = record.id;
            row.appendChild(ageCell);

            // Колонка Email (редактируется)
            const emailCell = document.createElement('td');
            emailCell.textContent = record.email;
            emailCell.setAttribute('contentEditable', 'true');
            emailCell.dataset.field = 'email';
            emailCell.dataset.key = record.id;
            row.appendChild(emailCell);

            // Колонка "Изменить"
            const updateCell = document.createElement('td');
            updateCell.innerHTML = `<span class='action' onclick='updateItem(${record.id})'>Изменить</span>`;
            row.appendChild(updateCell);

            // Колонка "Удалить"
            const deleteCell = document.createElement('td');
            deleteCell.innerHTML = `<span class='action' onclick='deleteItem(${record.id})'>Удалить</span>`;
            row.appendChild(deleteCell);

            tableBody.appendChild(row);
        });
    };

    request.onerror = function(event) {
        console.error('Ошибка при получении данных:', event.target.error);
        alert('Ошибка при загрузке данных из базы');
    };
}

/**
 * ЗАДАНИЕ 3: Функция saveItem()
 * Выбирает введённые значения и записывает их в базу данных
 */
function saveItem() {
    // Получаем значения из полей ввода
    const name = document.getElementById('inputName').value.trim();
    const age = document.getElementById('inputAge').value.trim();
    const email = document.getElementById('inputEmail').value.trim();

    // Валидация данных
    if (!name) {
        alert('Пожалуйста, введите имя');
        return;
    }

    if (!age || isNaN(age) || age <= 0) {
        alert('Пожалуйста, введите корректный возраст');
        return;
    }

    if (!email) {
        alert('Пожалуйста, введите email');
        return;
    }

    // Создаём объект с данными для сохранения
    const newRecord = {
        name: name,
        age: parseInt(age),
        email: email
    };

    // Создаём транзакцию для записи данных
    const transaction = db.transaction([tableName], 'readwrite');
    const objectStore = transaction.objectStore(tableName);
    
    // Добавляем запись в хранилище
    const request = objectStore.add(newRecord);

    request.onsuccess = function() {
        console.log('Запись успешно добавлена');
        alert('Запись успешно добавлена');
        
        // Очищаем поля ввода
        document.getElementById('inputName').value = '';
        document.getElementById('inputAge').value = '';
        document.getElementById('inputEmail').value = '';
        
        // Обновляем таблицу
        updateTable();
    };

    request.onerror = function(event) {
        console.error('Ошибка при добавлении записи:', event.target.error);
        alert('Ошибка при добавлении записи: ' + event.target.error);
    };
}

/**
 * ЗАДАНИЕ 4: Функция updateItem(key)
 * По переданному ключу изменяет текущую запись в базе данных
 */
function updateItem(key) {
    // Находим все редактируемые ячейки для данного ключа
    const cells = document.querySelectorAll(`[data-key="${key}"]`);
    
    if (cells.length === 0) {
        alert('Не найдены данные для обновления');
        return;
    }

    // Собираем обновлённые данные из ячеек
    const updatedData = {
        id: key
    };

    cells.forEach(cell => {
        const field = cell.dataset.field;
        let value = cell.textContent.trim();
        
        // Преобразуем возраст в число
        if (field === 'age') {
            value = parseInt(value);
            if (isNaN(value) || value <= 0) {
                alert('Некорректный возраст');
                return;
            }
        }
        
        updatedData[field] = value;
    });

    // Валидация
    if (!updatedData.name || !updatedData.email) {
        alert('Имя и email не могут быть пустыми');
        return;
    }

    // Создаём транзакцию для обновления данных
    const transaction = db.transaction([tableName], 'readwrite');
    const objectStore = transaction.objectStore(tableName);
    
    // Обновляем запись
    const request = objectStore.put(updatedData);

    request.onsuccess = function() {
        console.log('Запись успешно обновлена');
        alert('Запись успешно обновлена');
        
        // Обновляем таблицу
        updateTable();
    };

    request.onerror = function(event) {
        console.error('Ошибка при обновлении записи:', event.target.error);
        alert('Ошибка при обновлении записи: ' + event.target.error);
    };
}

/**
 * ЗАДАНИЕ 5: Функция deleteItem(key)
 * По переданному ключу удаляет запись из базы данных
 */
function deleteItem(key) {
    // Запрашиваем подтверждение удаления
    if (!confirm('Вы уверены, что хотите удалить эту запись?')) {
        return;
    }

    // Создаём транзакцию для удаления данных
    const transaction = db.transaction([tableName], 'readwrite');
    const objectStore = transaction.objectStore(tableName);
    
    // Удаляем запись по ключу
    const request = objectStore.delete(key);

    request.onsuccess = function() {
        console.log('Запись успешно удалена');
        alert('Запись успешно удалена');
        
        // Обновляем таблицу
        updateTable();
    };

    request.onerror = function(event) {
        console.error('Ошибка при удалении записи:', event.target.error);
        alert('Ошибка при удалении записи: ' + event.target.error);
    };
}
