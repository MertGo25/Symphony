window.playables = window.playables || {};
window.playables['sand-eraser'] = {
    mount: (container) => {
        container.innerHTML = '<canvas id="sandCanvas"></canvas>';
        const canvas = document.getElementById('sandCanvas');
        const ctx = canvas.getContext('2d', { willReadFrequently: true });
        
        let width = canvas.width = window.innerWidth;
        let height = canvas.height = window.innerHeight;

        container.style.backgroundColor = '#F9F6F0';

        const drawNoise = () => {
            ctx.globalCompositeOperation = 'source-over';
            ctx.fillStyle = '#121316';
            ctx.fillRect(0, 0, width, height);
            
            const imgData = ctx.getImageData(0, 0, width, height);
            const data = imgData.data;
            for (let i = 0; i < data.length; i += 4) {
                const noise = (Math.random() - 0.5) * 40;
                data[i] = Math.max(0, Math.min(255, data[i] + noise));
                data[i+1] = Math.max(0, Math.min(255, data[i+1] + noise));
                data[i+2] = Math.max(0, Math.min(255, data[i+2] + noise));
                data[i+3] = 255;
            }
            ctx.putImageData(imgData, 0, 0);
        };
        drawNoise();

        let noiseEngine = null;
        let isDrawing = false;
        let lastX = 0, lastY = 0, lastTime = 0;

        const startDraw = (e) => {
            isDrawing = true;
            lastX = e.clientX || e.touches?.[0].clientX;
            lastY = e.clientY || e.touches?.[0].clientY;
            lastTime = performance.now();
            if(!noiseEngine && window.audioEngine) {
                noiseEngine = window.audioEngine.startBrownNoise();
            }
        };

        const draw = (e) => {
            if (!isDrawing) return;
            const x = e.clientX || e.touches?.[0].clientX;
            const y = e.clientY || e.touches?.[0].clientY;
            const now = performance.now();
            
            const dist = Math.hypot(x - lastX, y - lastY);
            const dt = now - lastTime;
            const velocity = Math.min(dist / (dt || 1), 10);

            ctx.globalCompositeOperation = 'destination-out';
            ctx.beginPath();
            ctx.arc(x, y, 60, 0, Math.PI * 2);
            ctx.fill();

            if (noiseEngine) noiseEngine.setVolume(velocity * 0.05);
            if(navigator.vibrate && velocity > 2 && Math.random() > 0.8) navigator.vibrate(5);

            lastX = x; lastY = y; lastTime = now;
        };

        const stopDraw = () => {
            isDrawing = false;
            if (noiseEngine) noiseEngine.setVolume(0);
        };

        canvas.addEventListener('pointerdown', startDraw);
        canvas.addEventListener('pointermove', draw);
        canvas.addEventListener('pointerup', stopDraw);
        canvas.addEventListener('pointerleave', stopDraw);
        canvas.addEventListener('touchstart', startDraw);
        canvas.addEventListener('touchmove', draw);
        canvas.addEventListener('touchend', stopDraw);
        canvas.style.touchAction = 'none';

        const onResize = () => {
            width = canvas.width = window.innerWidth;
            height = canvas.height = window.innerHeight;
            drawNoise();
        };
        window.addEventListener('resize', onResize);

        return () => {
            if (noiseEngine) noiseEngine.stop();
            container.style.backgroundColor = '';
            window.removeEventListener('resize', onResize);
        };
    }
};
