document.addEventListener('DOMContentLoaded', () => {
    const focusRing = document.getElementById('focusRing');
    const selectorItems = document.querySelectorAll('.selector-item');
    const playablesGrid = document.getElementById('playablesGrid');
    const playableHost = document.getElementById('playableHost');
    const closePlayableBtn = document.getElementById('closePlayableBtn');

    let currentFocusLevel = 0; // 0 to 100
    let activeCleanup = null;
    
    const playables = [
        { id: 'monochrome-orbits', script: 'js/playables/monochrome_orbits.js', title: 'Monochrome Orbits', desc: 'Pentatonic orbital mechanics.', state: 'stuck' },
        { id: 'sand-eraser', script: 'js/playables/sand_eraser.js', title: 'Sand Eraser', desc: 'Clear the noise. Analog brown noise.', state: 'overwhelmed' },
        { id: 'zen-breather', script: 'js/playables/zen_breather.js', title: 'Zen Breather', desc: 'Binaural 40Hz focus alignment.', state: 'deep-focus' },
        { id: 'tactile-grid', script: 'js/playables/tactile_grid.js', title: 'Tactile Grid', desc: 'Crisp percussive physical feedback.', state: 'overwhelmed' },
        { id: 'tactile-grid-stuck', script: 'js/playables/tactile_grid.js', title: 'Tactile Grid', desc: 'Ground yourself with deep clicks.', state: 'stuck' },
        { id: 'tactile-grid-focus', script: 'js/playables/tactile_grid.js', title: 'Tactile Grid', desc: 'Awaken your senses.', state: 'deep-focus' }
    ];

    const triggerHaptic = (type = 'light') => {
        if (!navigator.vibrate) return;
        switch(type) {
            case 'light': navigator.vibrate(8); break;
            case 'medium': navigator.vibrate(15); break;
            case 'pulse': navigator.vibrate([10, 40, 10]); break;
            default: navigator.vibrate(8);
        }
    };

    const loadPlayable = (playable) => {
        if (!window.playables || !window.playables[playable.id]) {
            const script = document.createElement('script');
            script.src = playable.script;
            script.onload = () => mountPlayable(playable.id);
            document.body.appendChild(script);
        } else {
            mountPlayable(playable.id);
        }
    };

    const mountPlayable = (id) => {
        playableHost.classList.add('active');
        closePlayableBtn.classList.add('active');
        const trueId = id.replace(/-stuck|-focus/, '');
        if (window.playables[trueId]) {
            activeCleanup = window.playables[trueId].mount(playableHost);
        }
    };

    closePlayableBtn.addEventListener('click', () => {
        playableHost.classList.remove('active');
        closePlayableBtn.classList.remove('active');
        if (activeCleanup) {
            activeCleanup();
            activeCleanup = null;
        }
        playableHost.innerHTML = ''; // Clear container
        increaseFocus(20); // Reward focus for completing a session
    });

    const renderPlayables = (state) => {
        playablesGrid.classList.remove('visible');
        
        setTimeout(() => {
            playablesGrid.innerHTML = '';
            const filtered = playables.filter(p => p.state === state);
            
            filtered.forEach((playable, index) => {
                const card = document.createElement('div');
                card.className = `playable-card ${state}`;
                card.style.animationDelay = `${index * 0.15}s`;
                card.innerHTML = `
                    <div class="playable-title">${playable.title}</div>
                    <div class="playable-desc">${playable.desc}</div>
                `;
                
                card.addEventListener('pointerdown', () => triggerHaptic('light'));
                card.addEventListener('click', () => {
                    increaseFocus(15);
                    triggerHaptic('pulse');
                    loadPlayable(playable);
                });

                playablesGrid.appendChild(card);
            });
            
            void playablesGrid.offsetWidth;
            playablesGrid.classList.add('visible');
        }, 400);
    };

    selectorItems.forEach(item => {
        item.addEventListener('click', () => {
            triggerHaptic('medium');
            selectorItems.forEach(el => el.classList.remove('active'));
            item.classList.add('active');
            renderPlayables(item.dataset.state);
            increaseFocus(5);
        });
    });

    const increaseFocus = (amount) => {
        currentFocusLevel = Math.min(100, currentFocusLevel + amount);
        focusRing.style.width = `${currentFocusLevel}%`;
    };
});
