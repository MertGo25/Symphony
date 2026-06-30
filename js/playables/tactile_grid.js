window.playables = window.playables || {};
window.playables['tactile-grid'] = {
    mount: (container) => {
        container.innerHTML = `
            <div id="gridWrapper" style="
                width: 100%; height: 100%; 
                background: #121316; 
                display: flex; 
                justify-content: center; 
                align-items: center;
                touch-action: none;
            ">
                <div id="grid" style="
                    display: grid; 
                    grid-template-columns: repeat(8, 1fr); 
                    gap: 20px;
                "></div>
            </div>
        `;
        
        const grid = document.getElementById('grid');
        
        for (let i = 0; i < 64; i++) {
            const dot = document.createElement('div');
            dot.style.cssText = `
                width: 16px; height: 16px;
                background: rgba(249,246,240,0.08);
                border-radius: 50%;
                transition: transform 0.05s ease-out, background 0.3s;
                cursor: pointer;
            `;
            
            const press = (e) => {
                e.preventDefault();
                e.target.style.transform = 'scale(0.4)';
                e.target.style.background = '#8A9A86'; // Sage green
                if(window.audioEngine) window.audioEngine.playClick(1.0);
                if(navigator.vibrate) navigator.vibrate(15);
            };

            const release = (e) => {
                e.preventDefault();
                e.target.style.transform = 'scale(1)';
                e.target.style.background = 'rgba(249,246,240,0.08)';
            };

            dot.addEventListener('pointerdown', press);
            dot.addEventListener('pointerup', release);
            dot.addEventListener('pointerleave', release);
            dot.addEventListener('touchstart', press);
            dot.addEventListener('touchend', release);
            
            grid.appendChild(dot);
        }

        return () => {
            // cleanup
        };
    }
};
