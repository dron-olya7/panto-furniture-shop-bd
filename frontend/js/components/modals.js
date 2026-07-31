export function initReviewModal() {
    const overlay = document.getElementById('reviewOverlay');
    if (!overlay) return;

    // Глобальные функции для HTML (onclick="...")
    window.openReviewForm = () => {
        overlay.classList.add('active');
        document.body.style.overflow = 'hidden';
    };

    window.closeReviewForm = () => {
        overlay.classList.remove('active');
        document.body.style.overflow = '';
    };

    // Закрытие по клику вне окна
    overlay.addEventListener('click', (e) => {
        if (e.target === overlay) window.closeReviewForm();
    });

    // Логика звезд
    let currentRating = 0;
    const stars = document.querySelectorAll('.stars span');
    
    window.setStar = (value) => {
        stars.forEach((star, index) => {
            star.classList.toggle('active', index < value);
        });
    };

    stars.forEach((star, index) => {
        const val = index + 1;
        star.addEventListener('click', () => { currentRating = val; window.setStar(val); });
        star.addEventListener('mouseenter', () => window.setStar(val));
        star.addEventListener('mouseleave', () => window.setStar(currentRating));
    });

    // Предпросмотр фото
    const photoInput = document.getElementById('photoInput');
    if (photoInput) {
        photoInput.addEventListener('change', (e) => {
            const file = e.target.files[0];
            const preview = document.getElementById('photoPreview');
            const placeholder = document.getElementById('photoPlaceholder');
            const img = document.getElementById('previewImage');
            
            if (file && preview && img && placeholder) {
                const reader = new FileReader();
                reader.onload = (ev) => {
                    img.src = ev.target.result;
                    preview.style.display = 'block';
                    placeholder.style.display = 'none';
                };
                reader.readAsDataURL(file);
            }
        });
    }

     return {
        getRating: () => currentRating,
        resetRating: () => {
            currentRating = 0;
            // Тут код сброса визуальных звезд
            document.querySelectorAll('.stars span').forEach(s => s.classList.remove('active'));
        },
        setRating: (val) => {
            currentRating = val;
            // Тут код подсветки звезд
        }
    };
}