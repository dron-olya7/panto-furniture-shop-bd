import { api } from '../api.js';

// Универсальная функция отправки формы
export async function handleFormSubmit(formId, submitFn, successCallback) {
    const form = document.getElementById(formId);
    if (!form) return;

    form.addEventListener('submit', async (e) => {
        e.preventDefault();
        
        const submitBtn = form.querySelector('button[type="submit"]');
        const originalText = submitBtn ? submitBtn.textContent : 'Отправка...';
        const errorContainer = form.querySelector('.error-message') || createErrorContainer(form);

        // Сброс предыдущих ошибок
        errorContainer.textContent = '';
        errorContainer.style.display = 'none';
        form.classList.remove('has-error');

        if (submitBtn) {
            submitBtn.disabled = true;
            submitBtn.textContent = 'Отправка...';
        }

        try {
            // Собираем данные формы
            const formData = new FormData(form);
            const data = Object.fromEntries(formData.entries());
            
            // Особая обработка для файлов и чекбоксов, если нужно
            // ...

            await submitFn(data);

            // Успех
            if (successCallback) successCallback(data);
            form.reset();
            
        } catch (error) {
            // ❌ Обработка ошибки от сервера
            console.error('Form submission error:', error);
            errorContainer.textContent = error.message || 'Произошла ошибка при отправке';
            errorContainer.style.display = 'block';
            form.classList.add('has-error');
            
            // Подсветка полей, если в сообщении есть подсказки
            if (error.message.includes('Email')) {
                const emailInput = form.querySelector('[name="customer_email"]');
                if (emailInput) emailInput.classList.add('input-error');
            }
            if (error.message.includes('телефон')) {
                const phoneInput = form.querySelector('[name="customer_phone"]');
                if (phoneInput) phoneInput.classList.add('input-error');
            }
        } finally {
            if (submitBtn) {
                submitBtn.disabled = false;
                submitBtn.textContent = originalText;
            }
        }
    });
}

function createErrorContainer(form) {
    const div = document.createElement('div');
    div.className = 'error-message';
    div.style.color = 'red';
    div.style.marginTop = '10px';
    div.style.display = 'none';
    form.prepend(div);
    return div;
}