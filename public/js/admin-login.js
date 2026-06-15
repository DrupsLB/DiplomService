/**
 * =====================================================================================
 * ФАЙЛ: public/js/admin-login.js
 * РОЛЬ: Обработка формы входа в админ-панель.
 *       Отправляет POST-запрос с логином и паролем на /api/admin/login.
 *       При успехе сохраняет токен в localStorage и перенаправляет на /admin/dashboard.
 * АВТОРИЗАЦИЯ: Простая (не для production). Логин: admin, пароль: admin123.
 * =====================================================================================
 */

// ---------------------------------------------------------------------
// ОБРАБОТЧИК ОТПРАВКИ ФОРМЫ
// ---------------------------------------------------------------------

/**
 * Слушаем событие submit на форме логина.
 * Предотвращаем стандартную отправку формы (перезагрузку страницы).
 */
document.getElementById('login-form').addEventListener('submit', async (e) => {
    e.preventDefault();
    
    // Получаем значения из полей ввода
    const username = document.getElementById('username').value;
    const password = document.getElementById('password').value;
    
    try {
        // Отправляем POST-запрос на сервер
        const response = await fetch('/api/admin/login', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ username, password })
        });
        
        const result = await response.json();
        
        // Если авторизация успешна
        if (result.success) {
            // Сохраняем токен в localStorage (будет использоваться в admin-dashboard.js)
            localStorage.setItem('adminToken', result.token);
            // Перенаправляем на панель управления
            window.location.href = '/admin/dashboard';
        } else {
            // Показываем ошибку
            const errorDiv = document.getElementById('login-error');
            errorDiv.textContent = result.error || 'Ошибка входа';
            errorDiv.style.display = 'block';
        }
    } catch (error) {
        console.error('Ошибка:', error);
        const errorDiv = document.getElementById('login-error');
        errorDiv.textContent = 'Ошибка подключения к серверу';
        errorDiv.style.display = 'block';
    }
});