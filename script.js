document.addEventListener('DOMContentLoaded', () => {
    // Получаем элементы управления игрой
    const cardDisplay = document.getElementById('card-display');
    const addCardButton = document.getElementById('add-card-button');
    const removeCardButton = document.getElementById('remove-card-button');

    // Оставляем данные только для демо-юнита
    const unitsData = {
        '9': { name: 'Unit 9: Our clothes', cards: Array.from({ length: 12 }, (_, i) => 72 + i) }
    };

    let availableCards = [];       
    let displayedCards = [];       
    let removedCardsStack = [];
    const MAX_DISPLAYED_CARDS = 12; 

    // Функция для перемешивания массива
    function shuffleArray(array) {
        for (let i = array.length - 1; i > 0; i--) {
            const j = Math.floor(Math.random() * (i + 1));
            [array[i], array[j]] = [array[j], array[i]];
        }
    }

    // Функция для отображения карточек и placeholder-ов
    function renderCards() {
        cardDisplay.innerHTML = ''; // Очищаем контейнер

        // Сначала добавляем реальные карточки
        displayedCards.forEach(cardNumber => {
            const cardItem = document.createElement('div');
            cardItem.classList.add('card-item');
            cardItem.setAttribute('draggable', true);
            cardItem.dataset.cardNumber = cardNumber;

            const cardInner = document.createElement('div');
            cardInner.classList.add('card-inner');

            const cardFront = document.createElement('div');
            cardFront.classList.add('card-face', 'card-front');
            const img = document.createElement('img');
            img.src = `cards/${cardNumber}.png`;
            img.alt = `Card ${cardNumber}`;
            cardFront.appendChild(img);

            const cardBack = document.createElement('div');
            cardBack.classList.add('card-face', 'card-back');
            cardBack.textContent = '?';

            cardInner.appendChild(cardFront);
            cardInner.appendChild(cardBack);
            cardItem.appendChild(cardInner);

            cardItem.addEventListener('click', () => {
                cardItem.classList.toggle('is-flipped');
            });

            cardDisplay.appendChild(cardItem);
        });

        // Затем добавляем placeholder-ы до MAX_DISPLAYED_CARDS
        for (let i = displayedCards.length; i < MAX_DISPLAYED_CARDS; i++) {
            const placeholder = document.createElement('div');
            placeholder.classList.add('card-placeholder');
            cardDisplay.appendChild(placeholder);
        }

        addDragAndDropListeners();
        updateButtonStates();
    }

    // Функция для старта игры с заданным юнитом
    function startGame(unitId) {
        availableCards = [...unitsData[unitId].cards];
        shuffleArray(availableCards);
        removedCardsStack = [];

        displayedCards = [];
        // Начинаем с 3-х карточек
        for (let i = 0; i < 3 && availableCards.length > 0; i++) {
            displayedCards.push(availableCards.shift());
        }
        renderCards();
    }

    // Функция для обновления состояния кнопок
    function updateButtonStates() {
        addCardButton.disabled = (displayedCards.length >= MAX_DISPLAYED_CARDS && availableCards.length === 0 && removedCardsStack.length === 0);
        removeCardButton.disabled = (displayedCards.length <= 1);
    }

    // Обработчик для кнопки "Add Card"
    addCardButton.addEventListener('click', () => {
        if (displayedCards.length >= MAX_DISPLAYED_CARDS) {
            alert(`Maximum number of cards on screen (${MAX_DISPLAYED_CARDS}) reached.`);
            return;
        }

        let cardToAdd = null;

        if (removedCardsStack.length > 0) {
            const removedData = removedCardsStack.pop();
            cardToAdd = removedData.cardNumber;
            if (removedData.originalIndex >= 0 && removedData.originalIndex <= displayedCards.length) {
                displayedCards.splice(removedData.originalIndex, 0, cardToAdd);
            } else {
                displayedCards.push(cardToAdd);
            }
            removedCardsStack.forEach(item => {
                if (item.originalIndex >= removedData.originalIndex) {
                    item.originalIndex++;
                }
            });
        } else if (availableCards.length > 0) {
            cardToAdd = availableCards.shift();
            displayedCards.push(cardToAdd);
        } else {
            alert('No more cards to add!');
            return;
        }

        renderCards();
    });

    // Обработчик для кнопки "Remove Card"
    removeCardButton.addEventListener('click', () => {
        if (displayedCards.length <= 1) {
            alert('Cannot remove the last card.');
            return;
        }

        const removedCard = displayedCards.pop();
        removedCardsStack.push({ cardNumber: removedCard, originalIndex: displayedCards.length }); 
        
        renderCards();
    });

    // --- Функциональность Drag and Drop ---
    let draggedItem = null;

    function addDragAndDropListeners() {
        const cardItems = document.querySelectorAll('.card-item');

        cardItems.forEach(item => {
            item.addEventListener('dragstart', handleDragStart);
            item.addEventListener('dragend', handleDragEnd);
            item.addEventListener('dragover', handleDragOver);
            item.addEventListener('dragenter', handleDragEnter);
            item.addEventListener('dragleave', handleDragLeave);
            item.addEventListener('drop', handleDrop);
        });
    }

    function handleDragStart(e) {
        draggedItem = this;
        setTimeout(() => {
            this.classList.add('dragging');
        }, 0);
        e.dataTransfer.effectAllowed = 'move';
    }

    function handleDragEnd() {
        if (draggedItem) {
            draggedItem.classList.remove('dragging');
        }
        draggedItem = null;
        document.querySelectorAll('.card-item').forEach(card => card.classList.remove('drag-over-highlight'));
    }

    function handleDragOver(e) {
        e.preventDefault();
        if (this !== draggedItem) {
            e.dataTransfer.dropEffect = 'move';
        }
    }

    function handleDragEnter(e) {
        e.preventDefault();
        if (this !== draggedItem) {
            this.classList.add('drag-over-highlight');
        }
    }

    function handleDragLeave() {
        this.classList.remove('drag-over-highlight');
    }

    function handleDrop(e) {
        e.preventDefault();
        this.classList.remove('drag-over-highlight');

        if (this !== draggedItem) {
            const draggedCardNumber = parseInt(draggedItem.dataset.cardNumber);
            const droppedOnCardNumber = parseInt(this.dataset.cardNumber);

            const dragIndex = displayedCards.indexOf(draggedCardNumber);
            const dropIndex = displayedCards.indexOf(droppedOnCardNumber);

            if (dragIndex > -1 && dropIndex > -1) {
                [displayedCards[dragIndex], displayedCards[dropIndex]] = [displayedCards[dropIndex], displayedCards[dragIndex]];
                renderCards();
            }
        }
    }

    cardDisplay.addEventListener('dragover', (e) => {
        e.preventDefault();
    });

    cardDisplay.addEventListener('dragleave', (e) => {
        if (e.relatedTarget && !cardDisplay.contains(e.relatedTarget)) {
            document.querySelectorAll('.card-item').forEach(card => card.classList.remove('drag-over-highlight'));
        }
    });

    cardDisplay.addEventListener('drop', (e) => {
        e.preventDefault();
        document.querySelectorAll('.card-item').forEach(card => card.classList.remove('drag-over-highlight'));
    });


    // --- Автоматический запуск игры для демо-версии ---
    startGame('9'); 
});