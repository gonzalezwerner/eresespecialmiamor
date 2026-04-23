document.addEventListener('DOMContentLoaded', () => {
    const scrollyContainer = document.querySelector('.scrolly-container');
    const scenes = document.querySelectorAll('.scene');
    let activeSceneId = 'scene1';

    // Global Observer
    const observer = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                activeSceneId = entry.target.id;
                entry.target.classList.add('active-scene');
                
                // Trigger delay fades
                setTimeout(() => {
                    entry.target.querySelectorAll('.delay-fade').forEach(el => el.classList.add('active'));
                }, 500);

                // Specific initializations
                if (activeSceneId === 'scene2' && !systems.scene2.initialized) systems.scene2.init();
                if (activeSceneId === 'scene5' && !systems.scene5.initialized) systems.scene5.init();
                if (activeSceneId === 'scene6' && !systems.scene6.initialized) systems.scene6.init();
                if (activeSceneId === 'scene8' && !systems.scene8.initialized) systems.scene8.init();
            }
        });
    }, { threshold: 0.5 });
    scenes.forEach(scene => observer.observe(scene));

    const systems = {};

    // ==========================================
    // ACT 1: DARK FROST WIPE
    // ==========================================
    systems.scene1 = (() => {
        const canvas = document.getElementById('frostCanvas');
        const ctx = canvas.getContext('2d');
        let isDrawing = false;
        let cleared = false;
        
        function resize() {
            canvas.width = window.innerWidth;
            canvas.height = window.innerHeight;
            if (!cleared) {
                // Dark mist effect instead of white frost
                ctx.fillStyle = 'rgba(0, 0, 0, 0.7)';
                ctx.fillRect(0, 0, canvas.width, canvas.height);
            }
        }
        window.addEventListener('resize', resize);
        resize();

        function erase(e) {
            if (!isDrawing || cleared || activeSceneId !== 'scene1') return;
            let x = e.touches ? e.touches[0].clientX : e.clientX;
            let y = e.touches ? e.touches[0].clientY : e.clientY;
            if(e.touches) e.preventDefault();

            ctx.globalCompositeOperation = 'destination-out';
            ctx.beginPath();
            ctx.arc(x, y, 70, 0, Math.PI * 2);
            ctx.fill();
        }

        canvas.addEventListener('mousedown', () => isDrawing = true);
        window.addEventListener('mouseup', () => isDrawing = false);
        canvas.addEventListener('mousemove', erase);
        canvas.addEventListener('touchstart', (e) => { isDrawing = true; erase(e); }, {passive: false});
        window.addEventListener('touchend', () => isDrawing = false);
        canvas.addEventListener('touchmove', erase, {passive: false});
        return { initialized: true };
    })();

    // ==========================================
    // ACT 2: PARTICLE TEXT
    // ==========================================
    systems.scene2 = (() => {
        const canvas = document.getElementById('particleCanvas');
        const ctx = canvas.getContext('2d');
        let particles = [];
        let reqId;

        return {
            initialized: false,
            init() {
                this.initialized = true;
                canvas.width = window.innerWidth;
                canvas.height = window.innerHeight;
                
                const tCanvas = document.createElement('canvas');
                const tCtx = tCanvas.getContext('2d');
                tCanvas.width = canvas.width; tCanvas.height = canvas.height;
                
                tCtx.fillStyle = "white";
                let fSize = window.innerWidth > 768 ? 60 : 35;
                tCtx.font = `italic ${fSize}px 'Playfair Display'`;
                tCtx.textAlign = "center"; tCtx.textBaseline = "middle";
                tCtx.fillText("Siempre contigo", tCanvas.width/2, tCanvas.height/2 - 50);

                const data = tCtx.getImageData(0,0, tCanvas.width, tCanvas.height).data;
                const step = window.innerWidth > 768 ? 4 : 3;
                
                for(let y=0; y<tCanvas.height; y+=step) {
                    for(let x=0; x<tCanvas.width; x+=step) {
                        if (data[(y*tCanvas.width + x)*4 + 3] > 128) {
                            particles.push({
                                tx: x, ty: y,
                                x: Math.random() * canvas.width, y: canvas.height + 100,
                                speed: 0.02 + Math.random()*0.03, size: Math.random()*1.5+0.5
                            });
                        }
                    }
                }
                this.animate();
            },
            animate() {
                if (activeSceneId !== 'scene2') { reqId = requestAnimationFrame(() => systems.scene2.animate()); return; }
                ctx.clearRect(0,0,canvas.width,canvas.height);
                ctx.fillStyle = 'rgba(255, 223, 128, 0.8)';
                ctx.shadowBlur = 5; ctx.shadowColor = '#dfb163';
                
                particles.forEach(p => {
                    p.x += (p.tx - p.x) * p.speed;
                    p.y += (p.ty - p.y) * p.speed;
                    ctx.beginPath(); ctx.arc(p.x, p.y, p.size, 0, Math.PI*2); ctx.fill();
                });
                reqId = requestAnimationFrame(() => systems.scene2.animate());
            }
        };
    })();

    // ==========================================
    // ACT 3: 3D PARALLAX GARDEN
    // ==========================================
    systems.scene3 = (() => {
        const container = document.getElementById('parallax-container');
        for(let i=0; i<30; i++) {
            const p = document.createElement('div');
            p.className = 'petal-3d';
            let x = (Math.random()-0.5)*window.innerWidth*1.2;
            let y = (Math.random()-0.5)*window.innerHeight*1.2;
            let z = (Math.random()-0.5)*600;
            p.style.transform = `translate3d(${x}px,${y}px,${z}px) rotate(${Math.random()*360}deg)`;
            container.appendChild(p);
        }
        scrollyContainer.addEventListener('mousemove', e => {
            if(activeSceneId !== 'scene3') return;
            let rotY = ((e.clientX - window.innerWidth/2)/window.innerWidth) * 20;
            let rotX = -((e.clientY - window.innerHeight/2)/window.innerHeight) * 20;
            container.style.transform = `rotateX(${rotX}deg) rotateY(${rotY}deg)`;
        });
        return { initialized: true };
    })();

    // ==========================================
    // ACT 5: CONSTELLATION
    // ==========================================
    systems.scene5 = (() => {
        const canvas = document.getElementById('constellationCanvas');
        const ctx = canvas.getContext('2d');
        let stars = [];
        let mouse = {x:0, y:0};

        return {
            initialized: false,
            init() {
                this.initialized = true;
                canvas.width = window.innerWidth; canvas.height = window.innerHeight;
                for(let i=0; i<150; i++) {
                    stars.push({x: Math.random()*canvas.width, y: Math.random()*canvas.height, vx: (Math.random()-0.5)*0.5, vy: (Math.random()-0.5)*0.5});
                }
                scrollyContainer.addEventListener('mousemove', e => { mouse.x=e.clientX; mouse.y=e.clientY; });
                this.animate();
            },
            animate() {
                if(activeSceneId !== 'scene5') { requestAnimationFrame(()=>systems.scene5.animate()); return; }
                ctx.clearRect(0,0,canvas.width,canvas.height);
                ctx.fillStyle = 'white'; ctx.strokeStyle = 'rgba(255,255,255,0.2)';
                
                stars.forEach(s => {
                    s.x += s.vx; s.y += s.vy;
                    if(s.x<0||s.x>canvas.width) s.vx*=-1; if(s.y<0||s.y>canvas.height) s.vy*=-1;
                    ctx.beginPath(); ctx.arc(s.x, s.y, 1.5, 0, Math.PI*2); ctx.fill();
                    
                    let dx = mouse.x - s.x; let dy = mouse.y - s.y;
                    if(Math.sqrt(dx*dx + dy*dy) < 150) {
                        ctx.beginPath(); ctx.moveTo(s.x, s.y); ctx.lineTo(mouse.x, mouse.y); ctx.stroke();
                    }
                });
                requestAnimationFrame(()=>systems.scene5.animate());
            }
        };
    })();

    // ==========================================
    // ACT 6: WATER RIPPLES (Simplified for performance)
    // ==========================================
    systems.scene6 = (() => {
        const canvas = document.getElementById('rippleCanvas');
        const ctx = canvas.getContext('2d');
        let ripples = [];
        
        return {
            initialized: false,
            init() {
                this.initialized = true;
                canvas.width = window.innerWidth; canvas.height = window.innerHeight;
                
                const addRipple = (e) => {
                    if(activeSceneId !== 'scene6') return;
                    let x = e.touches ? e.touches[0].clientX : e.clientX;
                    let y = e.touches ? e.touches[0].clientY : e.clientY;
                    ripples.push({x, y, r: 0, alpha: 1});
                };
                canvas.addEventListener('mousemove', addRipple);
                canvas.addEventListener('touchmove', addRipple, {passive:true});
                this.animate();
            },
            animate() {
                if(activeSceneId !== 'scene6') { requestAnimationFrame(()=>systems.scene6.animate()); return; }
                ctx.clearRect(0,0,canvas.width,canvas.height);
                ctx.strokeStyle = 'rgba(100, 200, 255, 0.5)';
                ctx.lineWidth = 2;
                for(let i=ripples.length-1; i>=0; i--) {
                    let r = ripples[i];
                    r.r += 2; r.alpha -= 0.02;
                    if(r.alpha <= 0) { ripples.splice(i, 1); continue; }
                    ctx.strokeStyle = `rgba(150, 220, 255, ${r.alpha})`;
                    ctx.beginPath(); ctx.arc(r.x, r.y, r.r, 0, Math.PI*2); ctx.stroke();
                }
                requestAnimationFrame(()=>systems.scene6.animate());
            }
        };
    })();

    // ==========================================
    // ACT 7: INFINITE TUNNEL (CSS Generator)
    // ==========================================
    systems.scene7 = (() => {
        const tunnel = document.getElementById('tunnel-container');
        for(let i=0; i<10; i++) {
            const ring = document.createElement('div');
            ring.className = 'tunnel-ring';
            ring.style.animationDelay = `${(i * 4 / 10)}s`;
            tunnel.appendChild(ring);
        }
        return { initialized: true };
    })();

    // ==========================================
    // ACT 8: FIREWORKS FINALE
    // ==========================================
    systems.scene8 = (() => {
        const canvas = document.getElementById('fireworksCanvas');
        const ctx = canvas.getContext('2d');
        let particles = [];
        
        return {
            initialized: false,
            init() {
                this.initialized = true;
                canvas.width = window.innerWidth; canvas.height = window.innerHeight;
                setInterval(() => {
                    if(activeSceneId !== 'scene8') return;
                    // Explode
                    let ex = Math.random()*canvas.width; let ey = Math.random()*(canvas.height/2);
                    for(let i=0; i<30; i++) {
                        let angle = Math.random()*Math.PI*2; let speed = Math.random()*3+1;
                        particles.push({
                            x: ex, y: ey, vx: Math.cos(angle)*speed, vy: Math.sin(angle)*speed,
                            alpha: 1, color: Math.random()>0.5 ? '#ffb7c5' : '#dfb163'
                        });
                    }
                }, 800);
                this.animate();
            },
            animate() {
                if(activeSceneId !== 'scene8') { requestAnimationFrame(()=>systems.scene8.animate()); return; }
                ctx.fillStyle = 'rgba(0,0,0,0.1)'; ctx.fillRect(0,0,canvas.width,canvas.height);
                for(let i=particles.length-1; i>=0; i--) {
                    let p = particles[i];
                    p.x += p.vx; p.y += p.vy; p.vy += 0.05; p.alpha -= 0.01;
                    if(p.alpha <= 0) { particles.splice(i, 1); continue; }
                    ctx.fillStyle = p.color; ctx.globalAlpha = p.alpha;
                    ctx.beginPath(); ctx.arc(p.x, p.y, 2, 0, Math.PI*2); ctx.fill();
                    ctx.globalAlpha = 1;
                }
                requestAnimationFrame(()=>systems.scene8.animate());
            }
        };
    })();

});
