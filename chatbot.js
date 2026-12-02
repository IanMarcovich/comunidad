document.addEventListener('DOMContentLoaded', () => {
    const config = window.YAG3R_CHATBOT_FAQ;
    const panel = document.getElementById('faqChatPanel');
    const toggle = document.getElementById('faqChatToggle');
    const close = document.getElementById('faqChatClose');
    const messages = document.getElementById('faqChatMessages');

    if (!config || !Array.isArray(config.questions) || !panel || !toggle || !close || !messages) {
        console.error('No se pudo iniciar el chatbot: falta la configuración o el marcado necesario.');
        return;
    }

    let isOpen = false;
    let hasStarted = false;
    let isTyping = false;

    const scrollToLatestMessage = () => {
        messages.scrollTop = messages.scrollHeight;
    };

    const addMessage = (text, sender) => {
        const message = document.createElement('p');
        message.className = `faq-chat__message faq-chat__message--${sender}`;
        message.textContent = text;
        messages.appendChild(message);
        scrollToLatestMessage();
        return message;
    };

    const showQuestions = () => {
        const options = document.createElement('div');
        options.className = 'faq-chat__options';
        options.setAttribute('aria-label', 'Preguntas frecuentes');

        config.questions.forEach((item) => {
            const button = document.createElement('button');
            button.className = 'faq-chat__question';
            button.type = 'button';
            button.textContent = item.question;
            button.addEventListener('click', () => answerQuestion(item, options));
            options.appendChild(button);
        });

        messages.appendChild(options);
        scrollToLatestMessage();
    };

    const answerQuestion = (item, options) => {
        if (isTyping) return;

        options.remove();
        addMessage(item.question, 'user');
        const typing = addMessage('...', 'typing');
        isTyping = true;

        window.setTimeout(() => {
            typing.remove();
            const answer = addMessage(item.answer, 'bot');
            if (item.link) {
                const link = document.createElement('a');
                link.className = 'faq-chat__answer-link';
                link.href = item.link.url;
                link.target = '_blank';
                link.rel = 'noopener noreferrer';
                link.textContent = item.link.label;
                answer.append(' ', link);
            }
            isTyping = false;
            showQuestions();
        }, 700);
    };

    const setOpen = (open) => {
        isOpen = open;
        panel.hidden = !open;
        panel.setAttribute('aria-hidden', String(!open));
        toggle.setAttribute('aria-expanded', String(open));
        toggle.setAttribute('aria-label', open ? 'Cerrar chat de preguntas frecuentes' : 'Abrir chat de preguntas frecuentes');
        toggle.innerHTML = `<i class="fas ${open ? 'fa-times' : 'fa-comment-dots'}" aria-hidden="true"></i>`;

        if (open && !hasStarted) {
            addMessage(config.greeting, 'bot');
            showQuestions();
            hasStarted = true;
        }

        if (open) close.focus();
        else toggle.focus();
    };

    toggle.addEventListener('click', () => setOpen(!isOpen));
    close.addEventListener('click', () => setOpen(false));
    document.addEventListener('keydown', (event) => {
        if (event.key === 'Escape' && isOpen) setOpen(false);
    });
});
