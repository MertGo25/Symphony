window.playables = window.playables || {};
window.playables['zen-breather'] = {
    mount: (container) => {
        container.innerHTML = `
            <div id="zenContainer" style="width:100%; height:100%; display:flex; justify-content:center; align-items:center; background:#121316; touch-action:none; position:relative;">
                <div id="breatherRing" style="
                    width: 250px; 
                    height: 250px; 
                    border: 1px solid rgba(212, 175, 55, 0.6); 
                    border-radius: 50%;
                    transition: transform 4s cubic-bezier(0.4, 0, 0.2, 1);
                    opacity: 0.8;
                "></div>
                <div style="position:absolute; color:rgba(249,246,240,0.3); font-weight:300; letter-spacing:2px; font-size:0.8rem; pointer-events:none;">HOLD TO BREATHE</div>
            </div>
        `;
        
        const ring = document.getElementById('breatherRing');
        const zenContainer = document.getElementById('zenContainer');
        let audioEngine = null;
        let isBreathing = false;
        
        const startBreath = () => {
            if (isBreathing) return;
            isBreathing = true;
            ring.style.transform = 'scale(2.5)';
            
            if (!audioEngine && window.audioEngine) {
                audioEngine = window.audioEngine.startBinaural(120, 40);
            }
            if (audioEngine) audioEngine.setVolume(1);
            if(navigator.vibrate) navigator.vibrate(10);
        };

        const stopBreath = () => {
            isBreathing = false;
            ring.style.transform = 'scale(1)';
            if (audioEngine) audioEngine.setVolume(0.1);
        };

        zenContainer.addEventListener('pointerdown', startBreath);
        zenContainer.addEventListener('pointerup', stopBreath);
        zenContainer.addEventListener('pointerleave', stopBreath);
        zenContainer.addEventListener('touchstart', startBreath);
        zenContainer.addEventListener('touchend', stopBreath);

        setTimeout(() => ring.style.transform = 'scale(1.05)', 100);
        setTimeout(() => ring.style.transform = 'scale(1)', 500);

        return () => {
            if (audioEngine) audioEngine.stop();
        };
    }
};
