/**
 * =====================================================================================
 * ФАЙЛ: public/js/admin-dashboard.js
 * РОЛЬ: Панель управления администратора.
 *       Выполняет CRUD операции с компонентами:
 *         - Загрузка списка категорий и компонентов
 *         - Добавление новых компонентов
 *         - Редактирование существующих
 *         - Удаление компонентов
 *       Требует авторизации (токен из localStorage).
 * =====================================================================================
 */

// ---------------------------------------------------------------------
// ГЛОБАЛЬНЫЕ ПЕРЕМЕННЫЕ
// ---------------------------------------------------------------------

let categories = [];        // Массив категорий (загружается с сервера)
let manufacturers = [];     // Массив производителей (загружается с сервера)
let currentCategory = '';   // Текущая выбранная категория

// ---------------------------------------------------------------------
// АВТОРИЗАЦИЯ
// ---------------------------------------------------------------------

/**
 * Проверяет, авторизован ли пользователь.
 * Если нет — перенаправляет на страницу входа.
 * @returns {Promise<boolean>} true если авторизован
 */
async function checkAuth() {
    const token = localStorage.getItem('adminToken');
    if (!token) {
        window.location.href = '/admin';
        return false;
    }
    
    try {
        const response = await fetch('/api/admin/verify', {
            headers: { 'Authorization': `Bearer ${token}` }
        });
        
        if (!response.ok) {
            localStorage.removeItem('adminToken');
            window.location.href = '/admin';
            return false;
        }
        
        return true;
    } catch (error) {
        console.error('Ошибка проверки авторизации:', error);
        localStorage.removeItem('adminToken');
        window.location.href = '/admin';
        return false;
    }
}

// ---------------------------------------------------------------------
// ЗАГРУЗКА ДАННЫХ
// ---------------------------------------------------------------------

/**
 * Загружает список категорий и создаёт навигационные кнопки.
 */
async function loadCategories() {
    const token = localStorage.getItem('adminToken');
    const response = await fetch('/api/admin/categories', {
        headers: { 'Authorization': `Bearer ${token}` }
    });
    categories = await response.json();
    
    const nav = document.getElementById('admin-nav');
    nav.innerHTML = categories.map(cat => `
        <button onclick="loadComponents('${cat.name}')" data-category="${cat.name}">
            <i class="fas ${cat.icon || 'fa-microchip'}"></i> ${cat.name}
        </button>
    `).join('');
    
    // Загружаем компоненты первой категории
    if (categories.length > 0) {
        loadComponents(categories[0].name);
    }
}

/**
 * Загружает список производителей (для выпадающего списка в форме).
 */
async function loadManufacturers() {
    const token = localStorage.getItem('adminToken');
    const response = await fetch('/api/admin/manufacturers', {
        headers: { 'Authorization': `Bearer ${token}` }
    });
    manufacturers = await response.json();
}

/**
 * Загружает компоненты выбранной категории и отображает их в таблице.
 * @param {string} category - Название категории
 */
async function loadComponents(category) {
    currentCategory = category;
    document.getElementById('category-title').textContent = `${category} - Комплектующие`;
    
    const token = localStorage.getItem('adminToken');
    const response = await fetch(`/api/admin/components/${category}`, {
        headers: { 'Authorization': `Bearer ${token}` }
    });
    const components = await response.json();
    
    const container = document.getElementById('components-list');
    
    if (components.length === 0) {
        container.innerHTML = '<div class="empty-state">Нет компонентов в этой категории</div>';
        return;
    }
    
    // Создаём HTML-таблицу с компонентами
    container.innerHTML = `
        <table>
            <thead>
                <tr>
                    <th>ID</th>
                    <th>Название</th>
                    <th>Производитель</th>
                    <th>Цена</th>
                    <th>Мощность</th>
                    <th>Действия</th>
                </tr>
            </thead>
            <tbody>
                ${components.map(comp => `
                    <tr>
                        <td>${comp.id}</td>
                        <td>${escapeHtml(comp.name)}</td>
                        <td>${escapeHtml(comp.manufacturer_name)}</td>
                        <td>${parseFloat(comp.price).toFixed(2)} руб.</td>
                        <td>${comp.power_consumption || 0} Вт</td>
                        <td class="action-buttons">
                            <button class="btn btn-small btn-secondary" onclick="editComponent(${comp.id})">
                                <i class="fas fa-edit"></i>
                            </button>
                            <button class="btn btn-small btn-danger" onclick="deleteComponent(${comp.id})">
                                <i class="fas fa-trash"></i>
                            </button>
                        </td>
                    </tr>
                `).join('')}
            </tbody>
        </table>
    `;
}

// ---------------------------------------------------------------------
// CRUD ОПЕРАЦИИ
// ---------------------------------------------------------------------

/**
 * Загружает данные компонента для редактирования и открывает модальное окно.
 * @param {number} id - ID компонента
 */
async function editComponent(id) {
    const token = localStorage.getItem('adminToken');
    const response = await fetch(`/api/admin/component/${id}`, {
        headers: { 'Authorization': `Bearer ${token}` }
    });
    const comp = await response.json();
    
    // Заполняем поля формы
    document.getElementById('modal-title').textContent = 'Редактировать компонент';
    document.getElementById('component-id').value = comp.id;
    document.getElementById('comp-name').value = comp.name;
    document.getElementById('comp-manufacturer').value = comp.manufacturer_id;
    document.getElementById('comp-category').value = comp.category_id;
    document.getElementById('comp-price').value = comp.price;
    document.getElementById('comp-power').value = comp.power_consumption || 0;
    document.getElementById('comp-year').value = comp.release_year || 2023;
    document.getElementById('comp-description').value = comp.description || '';
    document.getElementById('comp-image').value = comp.image_url || '';
    
    document.getElementById('edit-modal').style.display = 'flex';
}

/**
 * Открывает модальное окно для добавления нового компонента.
 */
function showAddModal() {
    document.getElementById('modal-title').textContent = 'Добавить компонент';
    document.getElementById('component-form').reset();
    document.getElementById('component-id').value = '';
    // Автоматически выбираем текущую категорию
    const categoryId = categories.find(c => c.name === currentCategory)?.id || '';
    document.getElementById('comp-category').value = categoryId;
    document.getElementById('edit-modal').style.display = 'flex';
}

/**
 * Удаляет компонент после подтверждения.
 * @param {number} id - ID компонента
 */
async function deleteComponent(id) {
    if (confirm('Вы уверены, что хотите удалить этот компонент?')) {
        const token = localStorage.getItem('adminToken');
        const response = await fetch(`/api/admin/component/${id}`, {
            method: 'DELETE',
            headers: { 'Authorization': `Bearer ${token}` }
        });
        
        if (response.ok) {
            alert('Компонент удалён');
            loadComponents(currentCategory); // Перезагружаем список
        } else {
            alert('Ошибка при удалении');
        }
    }
}

/**
 * Скрывает модальное окно.
 */
function hideModal() {
    document.getElementById('edit-modal').style.display = 'none';
}

/**
 * Выход из админ-панели: очищает токен и перенаправляет на страницу входа.
 */
function logout() {
    localStorage.removeItem('adminToken');
    window.location.href = '/admin';
}

// ---------------------------------------------------------------------
// ВСПОМОГАТЕЛЬНЫЕ МЕТОДЫ
// ---------------------------------------------------------------------

/**
 * Экранирует HTML-спецсимволы для защиты от XSS.
 * @param {string} text - Исходный текст
 * @returns {string} Экранированный текст
 */
function escapeHtml(text) {
    if (!text) return '';
    const div = document.createElement('div');
    div.textContent = text;
    return div.innerHTML;
}

// ---------------------------------------------------------------------
// ОБРАБОТЧИК ОТПРАВКИ ФОРМЫ (СОХРАНЕНИЕ КОМПОНЕНТА)
// ---------------------------------------------------------------------

document.getElementById('component-form').addEventListener('submit', async (e) => {
    e.preventDefault();
    
    const id = document.getElementById('component-id').value;
    const data = {
        name: document.getElementById('comp-name').value,
        manufacturer_id: parseInt(document.getElementById('comp-manufacturer').value),
        category_id: parseInt(document.getElementById('comp-category').value),
        price: parseFloat(document.getElementById('comp-price').value),
        power_consumption: parseInt(document.getElementById('comp-power').value) || 0,
        release_year: parseInt(document.getElementById('comp-year').value) || null,
        description: document.getElementById('comp-description').value || null,
        image_url: document.getElementById('comp-image').value || null
    };
    
    const token = localStorage.getItem('adminToken');
    const url = id ? `/api/admin/component/${id}` : '/api/admin/component';
    const method = id ? 'PUT' : 'POST';
    
    try {
        const response = await fetch(url, {
            method: method,
            headers: {
                'Content-Type': 'application/json',
                'Authorization': `Bearer ${token}`
            },
            body: JSON.stringify(data)
        });
        
        if (response.ok) {
            alert(id ? 'Компонент обновлён' : 'Компонент добавлен');
            hideModal();
            loadComponents(currentCategory); // Перезагружаем список
        } else {
            const error = await response.json();
            alert('Ошибка: ' + (error.error || 'Неизвестная ошибка'));
        }
    } catch (error) {
        console.error('Ошибка:', error);
        alert('Ошибка при сохранении компонента');
    }
});

// ---------------------------------------------------------------------
// ЗАПУСК ПРИЛОЖЕНИЯ
// ---------------------------------------------------------------------

(async () => {
    if (await checkAuth()) {
        await loadManufacturers();
        await loadCategories();
        
        // Заполняем выпадающие списки в форме
        const manSelect = document.getElementById('comp-manufacturer');
        const catSelect = document.getElementById('comp-category');
        
        manufacturers.forEach(m => {
            const option = document.createElement('option');
            option.value = m.id;
            option.textContent = m.name;
            manSelect.appendChild(option);
        });
        
        categories.forEach(c => {
            const option = document.createElement('option');
            option.value = c.id;
            option.textContent = c.name;
            catSelect.appendChild(option);
        });
    }
})();