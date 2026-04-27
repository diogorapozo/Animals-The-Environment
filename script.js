document.addEventListener("DOMContentLoaded", () => {

    /* --- TABS --- */
    const tabBtns = document.querySelectorAll('.tab-btn');
    const tabContents = document.querySelectorAll('.tab-content');

    tabBtns.forEach(btn => {
        btn.addEventListener('click', () => {
            tabBtns.forEach(b => b.classList.remove('active'));
            tabContents.forEach(c => c.classList.remove('active'));
            btn.classList.add('active');
            document.getElementById(btn.getAttribute('data-target')).classList.add('active');
        });
    });

    /* --- ACT 1: PHONETICS --- */
    const phoneticsData = [
        { wordHtml: "R<u>A</u>RE", wordAudio: "RARE", match: "CHAIR", falseOption: "BAR" },
        { wordHtml: "H<u>U</u>NT", wordAudio: "HUNT", match: "COUNTRY", falseOption: "PUT" },
        { wordHtml: "CR<u>EA</u>TURE", wordAudio: "CREATURE", match: "CREATE", falseOption: "CREAM" },
        { wordHtml: "SP<u>E</u>CIES", wordAudio: "SPECIES", match: "SPEAK", falseOption: "SPEND" },
        { wordHtml: "ENV<u>I</u>RONMENT", wordAudio: "ENVIRONMENT", match: "LINE", falseOption: "LEAN" },
        { wordHtml: "END<u>A</u>NGERED", wordAudio: "ENDANGERED", match: "LATE", falseOption: "SANG" },
        { wordHtml: "NAT<u>U</u>RAL", wordAudio: "NATURAL", match: "DOCTOR", falseOption: "TEACHER" }
    ];

    let currentSoundIndex = 0;
    const baseWordDisplay = document.getElementById('base-word-display');
    const dropZone = document.getElementById('sound-drop-zone');
    const draggableOptions = document.getElementById('draggable-options');
    const playSoundBtn = document.getElementById('play-sound-btn');
    const nextSoundBtn = document.getElementById('next-sound-btn');

    function loadPhoneticRound() {
        dropZone.innerHTML = "<span>Drop matching word here</span>";
        dropZone.className = "drop-zone";
        nextSoundBtn.style.display = "none";
        draggableOptions.innerHTML = "";

        const currentData = phoneticsData[currentSoundIndex];
        baseWordDisplay.innerHTML = currentData.wordHtml;

        const options = [currentData.match, currentData.falseOption].sort(() => Math.random() - 0.5);

        options.forEach(opt => {
            const div = document.createElement('div');
            div.textContent = opt;
            div.className = 'draggable-item';
            div.draggable = true;
            div.dataset.value = opt;
            div.addEventListener('dragstart', (e) => e.dataTransfer.setData('text/plain', opt));
            draggableOptions.appendChild(div);
        });
    }

    dropZone.addEventListener('dragover', (e) => { e.preventDefault(); dropZone.classList.add('drag-over'); });
    dropZone.addEventListener('dragleave', () => dropZone.classList.remove('drag-over'));
    dropZone.addEventListener('drop', (e) => {
        e.preventDefault();
        dropZone.classList.remove('drag-over');
        const draggedData = e.dataTransfer.getData('text/plain');
        
        if (draggedData === phoneticsData[currentSoundIndex].match) {
            dropZone.innerHTML = draggedData;
            dropZone.className = "drop-zone correct";
            draggableOptions.innerHTML = ""; 
            nextSoundBtn.style.display = "inline-block";
            confetti({ particleCount: 50, spread: 60, origin: { y: 0.6 }, colors: ['#4CAF50', '#81C784'] });
        } else {
            dropZone.innerHTML = "<span>Try again!</span>";
            dropZone.style.borderColor = "#e53935";
            dropZone.style.color = "#e53935";
            setTimeout(() => {
                if(dropZone.className !== "drop-zone correct"){
                    dropZone.innerHTML = "<span>Drop matching word here</span>";
                    dropZone.style.borderColor = "";
                    dropZone.style.color = "";
                }
            }, 1000);
        }
    });

    playSoundBtn.addEventListener('click', () => {
        if ('speechSynthesis' in window) {
            const utterance = new SpeechSynthesisUtterance(phoneticsData[currentSoundIndex].wordAudio);
            utterance.lang = 'en-US';
            window.speechSynthesis.speak(utterance);
        }
    });

    nextSoundBtn.addEventListener('click', () => {
        currentSoundIndex = (currentSoundIndex + 1) % phoneticsData.length;
        loadPhoneticRound();
    });

    loadPhoneticRound(); 

    /* --- ACT 2: SWIPE CARDS --- */
    const swipeData = [
        { q: "Do birds hunt bears?", ans: false, fact: "Bears are apex predators. Birds are too small to hunt them!", img: "https://cdn.britannica.com/10/250610-050-BC5CCDAF/Zebra-finch-Taeniopygia-guttata-bird.jpg" },
        { q: "Are tigers an endangered species?", ans: true, fact: "Yes, there are fewer than 4,000 wild tigers left globally.", img: "https://transforms.stlzoo.org/production/animals/amur-tiger-01-01.jpg?w=1200&h=630&q=82&auto=format&fit=clip&dm=1658935145&s=3f977c2779afe21880458218dd6e16ba" },
        { q: "Are dinosaurs extinct?", ans: true, fact: "They went extinct about 65 million years ago!", img: "https://static.scientificamerican.com/dam/m/1f562bfed9aecd81/original/sa0924Bala01b.jpg?m=1722458302.515&crop=1%3A1%2Csmart&w=1000" },
        { q: "Is a desert a natural habitat for a camel?", ans: true, fact: "Camels have adaptations like humps to survive long periods without water.", img: "https://www.pbs.org/wnet/nature/files/2020/09/wolfgang-hasselmann-YAIGmqV4dFc-unsplash-scaled.jpg" },
        { q: "Are dogs rare?", ans: false, fact: "Dogs are one of the most common domestic animals in the world.", img: "https://images.unsplash.com/photo-1543466835-00a7907e9de1?auto=format&fit=crop&w=600&q=80" },
        { q: "If something is natural, is it made by humans?", ans: false, fact: "Natural means existing in or caused by nature; not made by humankind.", img: "https://images.unsplash.com/photo-1441974231531-c6227db76b6e?auto=format&fit=crop&w=600&q=80" }
    ];

    const cardStack = document.getElementById('card-stack');
    const modal = document.getElementById('fact-modal');
    const modalResult = document.getElementById('modal-result');
    const modalFact = document.getElementById('modal-fact');
    let currentCardIndex = 0;

    function renderCard() {
        if (currentCardIndex >= swipeData.length) {
            cardStack.innerHTML = "<div class='swipe-card' style='background: #fff; color: #333; text-shadow: none;'>Activity Complete!<br>Great job!</div>";
            return;
        }

        const data = swipeData[currentCardIndex];
        const card = document.createElement('div');
        card.className = 'swipe-card';
        card.style.backgroundImage = `linear-gradient(rgba(0,0,0,0.6), rgba(0,0,0,0.6)), url('${data.img}')`;
        card.style.backgroundSize = 'cover';
        card.style.backgroundPosition = 'center';
        card.innerHTML = `<span>${data.q}</span>`;
        cardStack.innerHTML = '';
        cardStack.appendChild(card);

        setupSwipeLogic(card, data.ans, data.fact);
    }

    function setupSwipeLogic(card, correctAns, factText) {
        let isDragging = false, startX = 0, currentX = 0;

        const startDrag = (e) => { isDragging = true; startX = e.type.includes('mouse') ? e.pageX : e.touches[0].pageX; card.classList.add('dragging'); };
        const onDrag = (e) => {
            if (!isDragging) return;
            currentX = (e.type.includes('mouse') ? e.pageX : e.touches[0].pageX) - startX;
            card.style.transform = `translateX(${currentX}px) rotate(${currentX * 0.05}deg)`;
        };
        const endDrag = () => {
            if (!isDragging) return;
            isDragging = false; card.classList.remove('dragging');
            if (currentX > 100) handleAnswer(card, true, correctAns, factText);
            else if (currentX < -100) handleAnswer(card, false, correctAns, factText);
            else card.style.transform = ''; 
        };

        card.addEventListener('mousedown', startDrag); card.addEventListener('touchstart', startDrag, {passive: true});
        document.addEventListener('mousemove', onDrag); document.addEventListener('touchmove', onDrag, {passive: true});
        document.addEventListener('mouseup', endDrag); document.addEventListener('touchend', endDrag);
    }

    function handleAnswer(card, userChoseYes, correctAns, factText) {
        card.style.transition = 'transform 0.5s ease-out';
        card.style.transform = `translateX(${userChoseYes ? 1000 : -1000}px) rotate(${userChoseYes ? 30 : -30}deg)`;
        
        setTimeout(() => {
            const isCorrect = userChoseYes === correctAns;
            modalResult.textContent = isCorrect ? "✅ Correct!" : "❌ Incorrect!";
            modalResult.style.color = isCorrect ? "var(--success)" : "var(--danger)";
            modalFact.textContent = factText;
            modal.classList.remove('hidden');
            if(isCorrect) confetti({ particleCount: 30, spread: 50 });
        }, 300);
    }

    document.getElementById('modal-next-btn').addEventListener('click', () => {
        modal.classList.add('hidden');
        currentCardIndex++;
        renderCard();
    });

    document.getElementById('btn-no').addEventListener('click', () => {
        const card = document.querySelector('.swipe-card:not(.dragging)');
        if(card && currentCardIndex < swipeData.length) handleAnswer(card, false, swipeData[currentCardIndex].ans, swipeData[currentCardIndex].fact);
    });
    document.getElementById('btn-yes').addEventListener('click', () => {
        const card = document.querySelector('.swipe-card:not(.dragging)');
        if(card && currentCardIndex < swipeData.length) handleAnswer(card, true, swipeData[currentCardIndex].ans, swipeData[currentCardIndex].fact);
    });

    renderCard();

    /* --- ACT 3: ACTION PLAN SPIN MENU --- */
    function setupSpinner(spinnerId, updateDisplayId) {
        const spinner = document.getElementById(spinnerId);
        const items = spinner.children;
        const itemHeight = 50; 
        
        const updateSelection = () => {
            const index = Math.round(spinner.scrollTop / itemHeight);
            for(let i=0; i<items.length; i++) {
                if(items[i].classList.contains('picker-pad')) continue;
                items[i].classList.toggle('active', i === index);
            }
            if(items[index] && !items[index].classList.contains('picker-pad')) {
                document.getElementById(updateDisplayId).textContent = items[index].dataset.value;
            }
        };

        spinner.addEventListener('scroll', updateSelection);
        setTimeout(updateSelection, 100);
        
        for(let i=0; i<items.length; i++) {
            if(!items[i].classList.contains('picker-pad')) {
                items[i].addEventListener('click', () => {
                    spinner.scrollTo({ top: (i - 1) * itemHeight, behavior: 'smooth' });
                });
            }
        }
    }

    setupSpinner('species-spinner', 'tech-species');
    setupSpinner('role-spinner', 'tech-role');

    // Grammar & Deploy
    const grammarBtn = document.getElementById('check-grammar-btn');
    const deployBtn = document.getElementById('deploy-plan-btn');
    const textArea = document.getElementById('action-plan-text');
    const feedback = document.getElementById('grammar-feedback');

    grammarBtn.addEventListener('click', async () => {
        const text = textArea.value.trim();
        if (!text) { feedback.textContent = "Please write your plan first."; feedback.style.color = "var(--danger)"; return; }
        
        feedback.textContent = "Checking grammar...";
        feedback.style.color = "var(--text-light)";

        try {
            const response = await fetch('https://api.languagetoolplus.com/v2/check', {
                method: 'POST',
                headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
                body: new URLSearchParams({ text: text, language: 'en-US' })
            });
            const data = await response.json();
            const errors = data.matches;

            if (errors.length > 0) {
                feedback.textContent = `❌ Suggestion: ${errors[0].message}`;
                feedback.style.color = "var(--danger)";
            } else {
                feedback.textContent = "✅ Grammar is perfect!";
                feedback.style.color = "var(--success)";
            }
        } catch (err) {
            feedback.textContent = "⚠️ Could not connect to grammar checker.";
        }
    });

    deployBtn.addEventListener('click', () => {
        const s = document.getElementById('tech-species').textContent;
        const r = document.getElementById('tech-role').textContent;
        if (s === "AWAITING INPUT" || r === "AWAITING INPUT" || !textArea.value.trim()) {
            alert("Please spin to select target and role, and write a plan before deploying!");
            return;
        }
        
        confetti({ particleCount: 150, spread: 80, origin: { y: 0.6 } });
        feedback.innerHTML = `🚀 <strong>Plan Deployed!</strong><br>As <em>${r}</em>, you have initiated protocols to save the <em>${s}</em>!`;
        feedback.style.color = "var(--primary-dark)";
        
        setTimeout(() => { textArea.value = ""; feedback.innerHTML = ""; }, 5000);
    });

});
