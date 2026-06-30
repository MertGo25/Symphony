window.playables = window.playables || {};
window.playables['monochrome-orbits'] = {
    mount: (container) => {
        container.innerHTML = '<canvas id="orbitsCanvas"></canvas>';
        const canvas = document.getElementById('orbitsCanvas');
        const ctx = canvas.getContext('2d', { alpha: false });
        
        let width = canvas.width = window.innerWidth;
        let height = canvas.height = window.innerHeight;
        
        const onResize = () => {
            width = canvas.width = window.innerWidth;
            height = canvas.height = window.innerHeight;
        };
        window.addEventListener('resize', onResize);

        // A minor pentatonic scale
        const scale = [220.00, 261.63, 293.66, 329.63, 392.00, 440.00, 523.25, 587.33];
        
        const entities = [];
        
        const addEntity = (x, y) => {
            entities.push({
                x, y,
                radius: 1,
                maxRadius: Math.random() * 150 + 50,
                opacity: 1,
                speed: Math.random() * 2 + 1
            });
            
            const noteIndex = Math.floor((1 - (y / height)) * (scale.length - 1));
            const freq = scale[Math.max(0, Math.min(scale.length - 1, noteIndex))];
            if(window.audioEngine) window.audioEngine.playPluck(freq);
            if(navigator.vibrate) navigator.vibrate(10);
        };

        canvas.addEventListener('pointerdown', (e) => addEntity(e.clientX, e.clientY));
        canvas.style.touchAction = 'none';

        let animationId;
        const render = () => {
            ctx.fillStyle = '#121316';
            ctx.fillRect(0, 0, width, height);

            for (let i = entities.length - 1; i >= 0; i--) {
                let e = entities[i];
                e.radius += e.speed;
                e.opacity -= e.speed / e.maxRadius;

                if (e.opacity <= 0) {
                    entities.splice(i, 1);
                    continue;
                }

                ctx.beginPath();
                ctx.arc(e.x, e.y, e.radius, 0, Math.PI * 2);
                ctx.strokeStyle = `rgba(212, 175, 55, ${e.opacity})`; // Champagne Gold
                ctx.lineWidth = 1;
                ctx.stroke();
            }

            animationId = requestAnimationFrame(render);
        };
        render();

        return () => {
            cancelAnimationFrame(animationId);
            window.removeEventListener('resize', onResize);
        };
    }
};
