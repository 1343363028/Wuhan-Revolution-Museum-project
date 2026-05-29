const App = {
    currentView: 'entrance',
    views: ['entrance', 'route', 'detail-nongjiangsuo', 'detail-jiuju', 'detail-wuda', 'detail-jijian', 'credits'],
    detailViews: ['detail-nongjiangsuo', 'detail-jiuju', 'detail-wuda', 'detail-jijian'],
    scratchStates: {},
    timelineCompleted: {},
    _audioCtx: null,

    getAudioCtx() {
        if (!this._audioCtx) {
            this._audioCtx = new (window.AudioContext || window.webkitAudioContext)();
        }
        return this._audioCtx;
    },

    playClick() {
    try {
        const ctx = this.getAudioCtx();
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.connect(gain);
        gain.connect(ctx.destination);
        
        // 使用三角波，温暖且带有轻微的质感
        osc.type = 'triangle';
        // 保持在一个温和的中频 800Hz
        osc.frequency.setValueAtTime(800, ctx.currentTime);
        
        gain.gain.setValueAtTime(0.15, ctx.currentTime);
        // 稍微延长一点点尾音
        gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.12);
        
        osc.start(ctx.currentTime);
        osc.stop(ctx.currentTime + 0.12);
    } catch(e) {}
},

    playShackleOpen() {
    try {
        const ctx = this.getAudioCtx();
        const now = ctx.currentTime;

        // 1. 模拟金属撞击的高频泛音（清脆的“叮”）
        const metallicOsc = ctx.createOscillator();
        const metallicGain = ctx.createGain();
        metallicOsc.connect(metallicGain);
        metallicGain.connect(ctx.destination);
        
        // 使用正弦波，频率设定在 1200Hz 左右，模拟金属的高频泛音
        metallicOsc.type = 'sine';
        metallicOsc.frequency.setValueAtTime(1200, now);
        // 频率稍微下降，模拟真实的物理撞击衰减
        metallicOsc.frequency.exponentialRampToValueAtTime(800, now + 0.15);
        
        // 音量较小，但衰减稍慢，制造出一点“余韵”
        metallicGain.gain.setValueAtTime(0.15, now);
        metallicGain.gain.exponentialRampToValueAtTime(0.001, now + 0.2);
        
        metallicOsc.start(now);
        metallicOsc.stop(now + 0.2);

        // 2. 模拟锁芯释放的基音（厚实的“咔”）
        const baseOsc = ctx.createOscillator();
        const baseGain = ctx.createGain();
        baseOsc.connect(baseGain);
        baseGain.connect(ctx.destination);
        
        // 依然用三角波，但频率稍高一点，更有弹性
        baseOsc.type = 'triangle';
        baseOsc.frequency.setValueAtTime(300, now);
        baseOsc.frequency.exponentialRampToValueAtTime(100, now + 0.08);
        
        baseGain.gain.setValueAtTime(0.4, now);
        baseGain.gain.exponentialRampToValueAtTime(0.001, now + 0.1);
        
        baseOsc.start(now);
        baseOsc.stop(now + 0.1);

        // 3. 模拟机械释放的摩擦声（清晰的“哒”）
        const noise = ctx.createBufferSource();
        const bufferSize = ctx.sampleRate * 0.1; // 稍微延长一点点
        const buffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
        const data = buffer.getChannelData(0);
        for (let i = 0; i < bufferSize; i++) {
            data[i] = (Math.random() * 2 - 1);
        }
        noise.buffer = buffer;

        const noiseGain = ctx.createGain();
        const filter = ctx.createBiquadFilter();
        // 改用带通滤波 (Bandpass)，只保留中间特定频率，模拟机械卡扣弹开的声音
        filter.type = 'bandpass';
        filter.frequency.setValueAtTime(2500, now); // 集中在 2500Hz
        filter.Q.value = 1.5; // 增加一点共振，让声音更集中
        
        noise.connect(filter);
        filter.connect(noiseGain);
        noiseGain.connect(ctx.destination);
        
        noiseGain.gain.setValueAtTime(0.2, now);
        noiseGain.gain.exponentialRampToValueAtTime(0.001, now + 0.06);
        
        noise.start(now);
    } catch(e) {
        console.error('Audio play failed:', e);
    }
},
    playError() {
        try {
            const ctx = this.getAudioCtx();
            const now = ctx.currentTime;
            const osc = ctx.createOscillator();
            const gain = ctx.createGain();
            osc.connect(gain);
            gain.connect(ctx.destination);
            osc.type = 'sawtooth';
            osc.frequency.setValueAtTime(150, now);
            osc.frequency.linearRampToValueAtTime(100, now + 0.3);
            gain.gain.setValueAtTime(0.12, now);
            gain.gain.exponentialRampToValueAtTime(0.001, now + 0.3);
            osc.start(now);
            osc.stop(now + 0.3);
            const osc2 = ctx.createOscillator();
            const gain2 = ctx.createGain();
            osc2.connect(gain2);
            gain2.connect(ctx.destination);
            osc2.type = 'sawtooth';
            osc2.frequency.setValueAtTime(150, now + 0.15);
            osc2.frequency.linearRampToValueAtTime(100, now + 0.45);
            gain2.gain.setValueAtTime(0.1, now + 0.15);
            gain2.gain.exponentialRampToValueAtTime(0.001, now + 0.45);
            osc2.start(now + 0.15);
            osc2.stop(now + 0.45);
        } catch(e) {}
    },

    playUnlock() {
    try {
        const ctx = this.getAudioCtx();
        const now = ctx.currentTime;

        // 1. 播放一段更有科技感的“三和弦”提示音（C大调：Do-Mi-Sol）
        // 相比原来的四个单音，三个音同时触发但略有时间差，听感更和谐、圆润
        const baseFreqs = [523.25, 659.25, 783.99]; 
        
        baseFreqs.forEach((freq, i) => {
            const osc = ctx.createOscillator();
            const gain = ctx.createGain();
            
            // 串联一个低通滤波器，切掉刺耳的高频，让声音变柔和
            const filter = ctx.createBiquadFilter();
            filter.type = 'lowpass';
            filter.frequency.setValueAtTime(2000, now);
            
            osc.connect(filter);
            filter.connect(gain);
            gain.connect(ctx.destination);
            
            // 使用三角波，比正弦波更有质感，又比锯齿波柔和
            osc.type = 'triangle';
            osc.frequency.setValueAtTime(freq, now);
            
            // 极速淡入，避免爆音
            gain.gain.setValueAtTime(0, now);
            gain.gain.linearRampToValueAtTime(0.15, now + 0.02 + i * 0.01);
            // 优雅的自然衰减
            gain.gain.exponentialRampToValueAtTime(0.001, now + 0.6);
            
            osc.start(now);
            osc.stop(now + 0.6);
        });

        // 2. 模拟真实的机械解锁声（短促的“咔哒”声）
        // 给音效增加一点物理真实感，让它听起来像真正的锁被打开
        const noise = ctx.createBufferSource();
        const bufferSize = ctx.sampleRate * 0.06;
        const buffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
        const data = buffer.getChannelData(0);
        for (let i = 0; i < bufferSize; i++) {
            data[i] = (Math.random() * 2 - 1);
        }
        noise.buffer = buffer;

        const noiseGain = ctx.createGain();
        const noiseFilter = ctx.createBiquadFilter();
        // 带通滤波，提取机械撞击的中高频部分
        noiseFilter.type = 'bandpass';
        noiseFilter.frequency.setValueAtTime(1800, now + 0.05); // 稍微延迟一点点出现
        noiseFilter.Q.value = 1.2;
        
        noise.connect(noiseFilter);
        noiseFilter.connect(noiseGain);
        noiseGain.connect(ctx.destination);
        
        noiseGain.gain.setValueAtTime(0, now + 0.05);
        noiseGain.gain.linearRampToValueAtTime(0.1, now + 0.06);
        noiseGain.gain.exponentialRampToValueAtTime(0.001, now + 0.12);
        
        noise.start(now + 0.05);
        
    } catch(e) {
        console.error('Unlock audio play failed:', e);
    }
},

    init() {
        this.showView('entrance');
        try { this.initEntranceReveal(); } catch(e) { console.error('initEntranceReveal:', e); }
        try { this.initEntrance(); } catch(e) { console.error('initEntrance:', e); }
        try { this.initRoute(); } catch(e) { console.error('initRoute:', e); }
        try { this.initDetails(); } catch(e) { console.error('initDetails:', e); }
        try { this.initCredits(); } catch(e) { console.error('initCredits:', e); }
        try { this.initScrollAnimations(); } catch(e) { console.error('initScrollAnimations:', e); }
    },

    initEntranceReveal() {
        setTimeout(() => {
            const reveals = document.querySelectorAll('.entrance-reveal');
            reveals.forEach((el, i) => {
                setTimeout(() => {
                    el.style.transition = 'opacity 1.2s ease-out, transform 1.2s ease-out';
                    el.style.opacity = '1';
                    el.style.transform = el.id === 'file-folder' ? 'translateY(0) scale(0.88)' : 'translateY(0)';
                }, i * 400);
            });
            setTimeout(() => {
                const hint = document.querySelector('.entrance-reveal:last-of-type');
                if (hint) hint.style.animation = 'blink 2s ease-in-out infinite';
            }, reveals.length * 400 + 1200);
        }, 800);

        this.initDustParticles();
    },

    initDustParticles() {
        const container = document.getElementById('dust-particles');
        if (!container) return;
        for (let i = 0; i < 15; i++) {
            const p = document.createElement('div');
            const size = Math.random() * 2.5 + 0.5;
            const x = Math.random() * 100;
            const y = Math.random() * 100;
            const duration = Math.random() * 15 + 10;
            const delay = Math.random() * 10;
            const drift = (Math.random() - 0.5) * 60;
            p.style.cssText = `
                position: absolute;
                width: ${size}px; height: ${size}px;
                background: rgba(255,220,150,${Math.random() * 0.1 + 0.03});
                border-radius: 50%;
                left: ${x}%;
                top: ${y}%;
                animation: dustFloat ${duration}s ${delay}s ease-in-out infinite;
                --drift: ${drift}px;
            `;
            container.appendChild(p);
        }
        for (let i = 0; i < 25; i++) {
            const p = document.createElement('div');
            const size = Math.random() * 2 + 0.5;
            const x = 35 + Math.random() * 30;
            const y = 10 + Math.random() * 50;
            const duration = Math.random() * 20 + 12;
            const delay = Math.random() * 12;
            const drift = (Math.random() - 0.5) * 40;
            const brightness = Math.random() * 0.25 + 0.1;
            p.style.cssText = `
                position: absolute;
                width: ${size}px; height: ${size}px;
                background: rgba(255,230,170,${brightness});
                border-radius: 50%;
                left: ${x}%;
                top: ${y}%;
                animation: dustInCone ${duration}s ${delay}s ease-in-out infinite;
                --drift: ${drift}px;
                --drift-y: ${(Math.random() - 0.5) * 30}px;
            `;
            container.appendChild(p);
        }
    },

    showView(viewId) {
        document.querySelectorAll('.view').forEach(v => {
            v.classList.remove('active');
            v.style.removeProperty('display');
        });
        const target = document.getElementById(viewId);
        if (target) {
            target.classList.add('active');
            this.currentView = viewId;
        }
    },

    switchView(fromId, toId, animation) {
        const from = document.getElementById(fromId);
        const to = document.getElementById(toId);
        if (!from || !to) return;
        if (this._switching) return;
        this._switching = true;

        this.currentView = toId;

        const animClass = `anim-${animation || 'fade'}`;

        from.classList.add(animClass + '-out');
        to.classList.add('active');
        to.classList.add(animClass + '-in');

        this._revealScrollSections(to);

        const cleanup = () => {
            from.classList.remove('active', animClass + '-out');
            to.classList.remove(animClass + '-in');
            this._switching = false;

            if (this.detailViews.includes(fromId)) {
                from.querySelectorAll('.board-photo.pin-in').forEach(p => p.classList.remove('pin-in'));

                from.querySelectorAll('.scroll-section, .scroll-section-blackboard').forEach(section => {
                    section.classList.remove('visible');
                });

                from.scrollLeft = 0;
                if (this._snapCurrentIdx) {
                    this._snapCurrentIdx[fromId] = 0;
                }

                const blackboard = from.querySelector('.scroll-section-blackboard');
                if (blackboard) {
                    blackboard.dataset.pinTriggered = '';
                }

                const gate = from.querySelector('.timeline-gate');
                if (gate) {
                    gate.style.display = '';
                    gate.style.opacity = '1';
                    gate.style.transition = '';
                    const gameId = gate.dataset.id;
                    this.timelineCompleted[gameId] = false;
                    const itemPool = gate.querySelector('.timeline-item-pool');
                    gate.querySelectorAll('.timeline-slot .timeline-item').forEach(item => {
                        if (itemPool) itemPool.appendChild(item);
                    });
                    const result = gate.querySelector('.timeline-result');
                    if (result) {
                        result.textContent = '';
                        result.classList.remove('correct', 'wrong');
                    }
                }
            }
        };

        setTimeout(cleanup, 900);
    },

    initEntrance() {
        const seal = document.getElementById('seal-btn');
        const lockPanel = document.getElementById('lock-panel');
        const unlockBtn = document.getElementById('unlock-btn');
        let comboInitialized = false;

        if (seal) {
            seal.addEventListener('click', () => {
                try {
                    if (seal.classList.contains('stamp-impact')) return;
                    seal.style.pointerEvents = 'none';
                    this.playClick();
                    seal.classList.remove('seal-breathe');
                    seal.classList.add('stamp-impact');
                    this.createInkSplashes(seal);
                    setTimeout(() => {
                        seal.classList.remove('stamp-impact');
                        lockPanel.style.display = '';
                        lockPanel.classList.add('show');
                        if (!comboInitialized) {
                            this.initComboDial();
                            comboInitialized = true;
                        }
                    }, 600);
                } catch(e) { console.error('seal click:', e); }
            });
        }

        if (unlockBtn) {
            unlockBtn.addEventListener('click', () => {
                try {
                    const digits = document.querySelectorAll('.lock-digit');
                    const code = Array.from(digits).map(d => d.textContent).join('');
                    if (code === '1927') {
                        this.playShackleOpen();
                        const shackle = document.getElementById('lock-shackle');
                        if (shackle) {
                            shackle.style.transform = 'translateX(-50%) translateY(-20px) rotate(-30deg)';
                        }
                        lockPanel.classList.add('unlocked');
                        setTimeout(() => {
                            this.playUnlock();
                        }, 400);
                        setTimeout(() => {
                            this.switchView('entrance', 'route', 'slide-left');
                        }, 800);
                    } else {
                        this.playError();
                        lockPanel.classList.add('shake');
                        const digits2 = document.querySelectorAll('.lock-digit');
                        digits2.forEach(d => d.style.color = '#C0392B');
                        setTimeout(() => {
                            lockPanel.classList.remove('shake');
                            digits2.forEach(d => d.style.color = '#E8DCC8');
                        }, 500);
                    }
                } catch(e) { console.error('unlock click:', e); }
            });
        }
    },

    createInkSplashes(seal) {
        const parent = seal.parentElement;
        const sealRect = seal.getBoundingClientRect();
        const parentRect = parent.getBoundingClientRect();
        const cx = sealRect.left - parentRect.left + sealRect.width / 2;
        const cy = sealRect.top - parentRect.top + sealRect.height / 2;

        const shockwave = document.createElement('div');
        shockwave.className = 'stamp-shockwave';
        shockwave.style.cssText = `
            left: ${cx}px;
            top: ${cy}px;
        `;
        parent.appendChild(shockwave);
        setTimeout(() => shockwave.remove(), 700);

        const splashes = [
            { dx: -55, dy: -45, size: 14, color: 'var(--seal-red)' },
            { dx: 50, dy: -40, size: 11, color: 'var(--seal-red)' },
            { dx: -40, dy: 50, size: 12, color: 'var(--seal-red)' },
            { dx: 55, dy: 40, size: 9, color: 'var(--seal-red)' },
            { dx: 0, dy: -60, size: 10, color: 'var(--seal-red)' },
            { dx: -65, dy: 5, size: 8, color: 'rgba(139,26,26,0.7)' },
            { dx: 65, dy: -5, size: 7, color: 'rgba(139,26,26,0.7)' },
            { dx: 10, dy: 55, size: 6, color: 'rgba(139,26,26,0.5)' },
        ];
        splashes.forEach((s, i) => {
            const el = document.createElement('div');
            el.className = 'ink-splash';
            el.style.cssText = `
                left: ${cx - s.size / 2}px;
                top: ${cy - s.size / 2}px;
                width: ${s.size}px;
                height: ${s.size}px;
                background: ${s.color};
                --sx: ${s.dx}px;
                --sy: ${s.dy}px;
                animation: inkSplash 0.7s ${i * 0.05}s ease-out forwards;
            `;
            parent.appendChild(el);
            setTimeout(() => el.remove(), 1000);
        });
    },

initComboDial() {
    const dial = document.getElementById('combo-dial');
    const numberDisplay = document.getElementById('dial-number');
    const ticksContainer = document.getElementById('dial-ticks');
    const positionDisplay = document.getElementById('dial-position');
    if (!dial || !numberDisplay) return;

    // 初始化刻度盘（只生成一次）
    if (ticksContainer && !ticksContainer.children.length) {
        for (let i = 0; i < 40; i++) {
            const tick = document.createElement('div');
            const angle = (i / 40) * 360;
            const isMajor = i % 4 === 0;
            const num = (i / 4) % 10;
            tick.style.cssText = `
                position: absolute;
                top: 0; left: 50%;
                width: ${isMajor ? '2px' : '1px'};
                height: ${isMajor ? '14px' : '8px'};
                background: ${isMajor ? '#999' : '#666'};
                transform-origin: 50% 90px;
                transform: translateX(-50%) rotate(${angle}deg);
            `;
            ticksContainer.appendChild(tick);

            if (isMajor) {
                const label = document.createElement('div');
                label.textContent = num;
                label.style.cssText = `
                    position: absolute;
                    top: 18px; left: 50%;
                    font-family: 'Special Elite', monospace;
                    font-size: 11px;
                    color: #AAA;
                    transform-origin: 50% 72px;
                    transform: translateX(-50%) rotate(${angle}deg);
                `;
                ticksContainer.appendChild(label);
            }
        }
    }

    // 初始化锁的状态
    this._lockState = {
        currentDigit: 0,
        position: 0,
        digits: [0, 0, 0, 0],
        angle: 0,
        lastAngle: 0,
        dragging: false,
        startAngle: 0,
        startRotation: 0
    };

    this.updateLockDisplay();

    // 计算鼠标/手指相对于圆心的角度
    const getAngle = (e, rect) => {
        const cx = rect.left + rect.width / 2;
        const cy = rect.top + rect.height / 2;
        const touch = e.touches ? e.touches[0] : e;
        return Math.atan2(touch.clientY - cy, touch.clientX - cx) * (180 / Math.PI);
    };

    const onDown = (e) => {
        e.preventDefault();
        const rect = dial.getBoundingClientRect();
        this._lockState.dragging = true;
        this._lockState.startAngle = getAngle(e, rect);
        this._lockState.startRotation = this._lockState.angle;
        this._lockState.downTime = Date.now();
        this._lockState.downX = e.touches ? e.touches[0].clientX : e.clientX;
        this._lockState.downY = e.touches ? e.touches[0].clientY : e.clientY;
        dial.style.cursor = 'grabbing';
    };

    const onMove = (e) => {
        if (!this._lockState.dragging) return;
        e.preventDefault();
        const rect = dial.getBoundingClientRect();
        const currentAngle = getAngle(e, rect);
        let delta = currentAngle - this._lockState.startAngle;
        if (delta > 180) delta -= 360;
        if (delta < -180) delta += 360;

        let newAngle = this._lockState.startRotation + delta;
        const step = 36; // 每个数字间隔36度
        const oldStep = Math.round(this._lockState.angle / step);
        const newStep = Math.round(newAngle / step);

        if (newStep !== oldStep) {
            const diff = -(newStep - oldStep); 
            this._lockState.digits[this._lockState.position] = ((this._lockState.digits[this._lockState.position] + diff) % 10 + 10) % 10;
            this.updateLockDisplay();
            this.playClick();
            
            numberDisplay.style.transform = `rotate(${-this._lockState.angle}deg) scale(1.1)`;
            setTimeout(() => { numberDisplay.style.transform = `rotate(${-this._lockState.angle}deg) scale(1)`; }, 80);
        }

        this._lockState.angle = newStep * step;
        dial.style.transform = `rotate(${this._lockState.angle}deg)`;
        numberDisplay.style.transform = `rotate(${-this._lockState.angle}deg)`;
    };

    const onUp = (e) => {
        if (!this._lockState.dragging) return;
        this._lockState.dragging = false;
        dial.style.cursor = 'grab';

        if (e.changedTouches && this._lockState.downTime) {
            const dt = Date.now() - this._lockState.downTime;
            const touch = e.changedTouches[0];
            const dx = Math.abs(touch.clientX - this._lockState.downX);
            const dy = Math.abs(touch.clientY - this._lockState.downY);
            if (dt < 300 && dx < 15 && dy < 15) {
                handleClick(e);
            }
        }
    };

    // 绑定拖拽事件
    dial.addEventListener('mousedown', onDown);
    window.addEventListener('mousemove', onMove);
    window.addEventListener('mouseup', onUp);
    dial.addEventListener('touchstart', onDown, { passive: false });
    window.addEventListener('touchmove', onMove, { passive: false });
    window.addEventListener('touchend', onUp);

    // 点击转盘左右两侧快速切换数字
    const handleClick = (e) => {
        const rect = dial.getBoundingClientRect();
        const x = (e.clientX || e.touches?.[0]?.clientX || 0) - rect.left;
        const half = rect.width / 2;
        if (x < half) {
            // 点击左侧，数字+1
            this._lockState.digits[this._lockState.position] = (this._lockState.digits[this._lockState.position] + 1) % 10;
        } else {
            // 点击右侧，数字-1
            this._lockState.digits[this._lockState.position] = (this._lockState.digits[this._lockState.position] - 1 + 10) % 10;
        }
        this.updateLockDisplay();
        this.playClick();
        numberDisplay.style.transform = `rotate(${-this._lockState.angle}deg) scale(1.15)`;
        setTimeout(() => { numberDisplay.style.transform = `rotate(${-this._lockState.angle}deg) scale(1)`; }, 100);
    };

    // 只有在没有发生明显拖拽时，才触发点击事件
    dial.addEventListener('click', (e) => {
        if (Math.abs(this._lockState.angle - this._lockState.startRotation) < 5) {
            handleClick(e);
        }
    });

    // 绑定底部密码位点击切换事件
    const digitsRow = document.querySelector('.lock-digit');
    if (digitsRow) {
        digitsRow.parentElement.addEventListener('click', (e) => {
            const target = e.target.closest('.lock-digit');
            if (!target) return;
            const allDigits = Array.from(document.querySelectorAll('.lock-digit'));
            const idx = allDigits.indexOf(target);
            if (idx >= 0) {
                this._lockState.position = idx;
                const digitValue = this._lockState.digits[idx];
                this._lockState.angle = digitValue * 36;
                dial.style.transform = `rotate(${this._lockState.angle}deg)`;
                numberDisplay.style.transform = `rotate(${-this._lockState.angle}deg)`;
                this.updateLockDisplay();
            }
        });
    }
},

    updateLockDisplay() {
        const numberDisplay = document.getElementById('dial-number');
        const positionDisplay = document.getElementById('dial-position');
        const digits = document.querySelectorAll('.lock-digit');

        if (numberDisplay) {
            numberDisplay.textContent = this._lockState.digits[this._lockState.position];
        }
        if (positionDisplay) {
            positionDisplay.textContent = this._lockState.position + 1;
        }
        digits.forEach((d, i) => {
            d.textContent = this._lockState.digits[i];
            d.style.borderColor = i === this._lockState.position ? '#8B1A1A' : '#444';
            d.style.boxShadow = i === this._lockState.position
                ? 'inset 0 2px 4px rgba(0,0,0,0.5), 0 0 8px rgba(139,26,26,0.3)'
                : 'inset 0 2px 4px rgba(0,0,0,0.5)';
        });
    },

    initRoute() {
    },

    initDetails() {
        document.querySelectorAll('.detail-exit').forEach(btn => {
            btn.addEventListener('click', () => {
                this.switchView(this.currentView, 'route', 'slide-right');
            });
        });

        this.initPhotoModals();
        this.initRedAnnotations();
        this.initTimelineGames();
        this.initPhotoPinIn();
        this.initRedStrings();
    },

    initPhotoModals() {
        const modal = document.getElementById('photo-modal');
        if (!modal) return;

        const slidesContainer = modal.querySelector('.modal-slides');
        const slideCounter = modal.querySelector('.modal-slide-counter');
        const modalClose = modal.querySelector('.modal-close');
        const modalOverlay = modal.querySelector('.modal-overlay');

        let currentSlideIdx = 0;
        let totalSlides = 0;
        let cooldown = false;

        const openModal = (clickedPhoto) => {
            const detailView = clickedPhoto.closest('.view');
            if (!detailView) return;

            const boardPhotos = detailView.querySelectorAll('.board-photo');
            const photos = Array.from(boardPhotos).map(p => ({
                src: p.dataset.src,
                title: p.dataset.title || '',
                desc: p.dataset.desc || '',
                video: p.dataset.video || ''
            }));

            const clickedIdx = Array.from(boardPhotos).indexOf(clickedPhoto);

            slidesContainer.innerHTML = '';
            photos.forEach((photo, idx) => {
                const isReverse = idx % 2 === 1;
                const slide = document.createElement('div');
                slide.className = 'modal-slide';
                slide.innerHTML = `
                    <div class="modal-slide-inner ${isReverse ? 'layout-reverse' : ''}">
                        <div class="slide-image-wrap ${isReverse ? 'enter-from-right' : 'enter-from-left'}">
                            ${photo.video
                                ? `<video src="${photo.video}" controls style="max-width:100%;max-height:100%;object-fit:contain;border-radius:3px;box-shadow:0 16px 48px rgba(0,0,0,0.55);"></video>`
                                : `<img src="${photo.src}" alt="${photo.title}">`
                            }
                        </div>
                        <div class="slide-text-wrap ${isReverse ? 'enter-from-left' : 'enter-from-right'}">
                            <h3>${photo.title}</h3>
                            <div class="slide-divider"></div>
                            <p>${photo.desc}</p>
                        </div>
                    </div>
                `;
                slidesContainer.appendChild(slide);
            });

            totalSlides = photos.length;
            currentSlideIdx = clickedIdx;

            modal.style.display = 'flex';
            modal.classList.add('show');

            requestAnimationFrame(() => {
                requestAnimationFrame(() => {
                    goToSlide(currentSlideIdx, false);
                });
            });
        };

        const goToSlide = (idx, animate = true) => {
            const slides = slidesContainer.querySelectorAll('.modal-slide');
            slides.forEach((slide, i) => {
                if (i === idx) {
                    if (!animate) {
                        slide.style.transition = 'none';
                        slide.classList.add('active');
                        slide.offsetHeight;
                        slide.style.transition = '';
                    } else {
                        slide.classList.add('active');
                    }
                } else {
                    slide.classList.remove('active');
                }
            });
            currentSlideIdx = idx;
            if (slideCounter) {
                slideCounter.textContent = `${idx + 1} / ${totalSlides}`;
            }
        };

        const closeModal = () => {
            modal.classList.remove('show');
            setTimeout(() => {
                modal.style.display = 'none';
                slidesContainer.innerHTML = '';
                const videos = slidesContainer.querySelectorAll('video');
                videos.forEach(v => { v.pause(); v.src = ''; });
            }, 350);
        };

        document.querySelectorAll('.board-photo').forEach(photo => {
            photo.addEventListener('click', () => openModal(photo));
        });

        if (modalClose) modalClose.addEventListener('click', closeModal);
        if (modalOverlay) modalOverlay.addEventListener('click', closeModal);

        modal.addEventListener('wheel', (e) => {
            if (!modal.classList.contains('show')) return;
            e.preventDefault();
            if (cooldown) return;

            let targetIdx;
            if (e.deltaY > 0) {
                targetIdx = Math.min(currentSlideIdx + 1, totalSlides - 1);
            } else {
                targetIdx = Math.max(currentSlideIdx - 1, 0);
            }

            if (targetIdx !== currentSlideIdx) {
                cooldown = true;
                goToSlide(targetIdx);
                setTimeout(() => { cooldown = false; }, 850);
            }
        }, { passive: false });

        let touchStartY = 0;
        modal.addEventListener('touchstart', (e) => {
            touchStartY = e.touches[0].clientY;
        }, { passive: true });

        modal.addEventListener('touchend', (e) => {
            if (!modal.classList.contains('show')) return;
            const touchEndY = e.changedTouches[0].clientY;
            const diff = touchStartY - touchEndY;
            if (Math.abs(diff) < 50) return;

            let targetIdx;
            if (diff > 0) {
                targetIdx = Math.min(currentSlideIdx + 1, totalSlides - 1);
            } else {
                targetIdx = Math.max(currentSlideIdx - 1, 0);
            }

            if (targetIdx !== currentSlideIdx) {
                goToSlide(targetIdx);
                cooldown = true;
                setTimeout(() => { cooldown = false; }, 850);
            }
        }, { passive: true });

        const handleKeydown = (e) => {
            if (!modal.classList.contains('show')) return;
            if (e.key === 'Escape') { closeModal(); return; }
            if (e.key === 'ArrowDown' || e.key === 'ArrowRight') {
                e.preventDefault();
                const targetIdx = Math.min(currentSlideIdx + 1, totalSlides - 1);
                if (targetIdx !== currentSlideIdx) goToSlide(targetIdx);
            }
            if (e.key === 'ArrowUp' || e.key === 'ArrowLeft') {
                e.preventDefault();
                const targetIdx = Math.max(currentSlideIdx - 1, 0);
                if (targetIdx !== currentSlideIdx) goToSlide(targetIdx);
            }
        };
        document.addEventListener('keydown', handleKeydown);
    },

    initRedAnnotations() {
        const observer = new IntersectionObserver((entries) => {
            entries.forEach(entry => {
                if (entry.isIntersecting) {
                    entry.target.classList.add('revealed');
                }
            });
        }, { threshold: 0.5 });

        document.querySelectorAll('.red-annotation').forEach(el => {
            observer.observe(el);
        });
    },

    initTimelineGames() {
        document.querySelectorAll('.timeline-gate').forEach(game => {
            const gameId = game.dataset.id;
            const items = game.querySelectorAll('.timeline-item');
            const slots = game.querySelectorAll('.timeline-slot');
            const submitBtn = game.querySelector('.timeline-submit');
            const result = game.querySelector('.timeline-result');
            const exitBtn = game.querySelector('.timeline-exit');
            const itemPool = game.querySelector('.timeline-item-pool');

            if (exitBtn) {
                exitBtn.addEventListener('click', () => {
                    this.switchView(this.currentView, 'route', 'slide-right');
                });
            }

            items.forEach(item => {
                item.draggable = true;
                item.addEventListener('dragstart', (e) => {
                    e.dataTransfer.setData('text/plain', item.dataset.order);
                    item.classList.add('dragging');
                });
                item.addEventListener('dragend', () => {
                    item.classList.remove('dragging');
                });

                this.makeTouchDraggable(item, slots, itemPool);
            });

            slots.forEach(slot => {
                slot.addEventListener('dragover', (e) => {
                    e.preventDefault();
                    slot.classList.add('drag-over');
                });
                slot.addEventListener('dragleave', () => {
                    slot.classList.remove('drag-over');
                });
                slot.addEventListener('drop', (e) => {
                    e.preventDefault();
                    slot.classList.remove('drag-over');
                    const order = e.dataTransfer.getData('text/plain');
                    const draggedItem = game.querySelector(`.timeline-item[data-order="${order}"]`);
                    if (draggedItem && !slot.querySelector('.timeline-item')) {
                        slot.appendChild(draggedItem);
                    }
                });
            });

            if (submitBtn) {
                submitBtn.addEventListener('click', () => {
                    const filledSlots = game.querySelectorAll('.timeline-slot');
                    let allFilled = true;
                    filledSlots.forEach(slot => {
                        if (!slot.querySelector('.timeline-item')) allFilled = false;
                    });
                    if (!allFilled) {
                        result.classList.remove('correct');
                        result.classList.add('wrong');
                        result.textContent = '请将所有事件放入时间线';
                        setTimeout(() => { result.textContent = ''; result.classList.remove('wrong'); }, 1500);
                        return;
                    }

                    let correct = true;
                    filledSlots.forEach((slot, idx) => {
                        const item = slot.querySelector('.timeline-item');
                        if (!item || parseInt(item.dataset.order) !== idx) {
                            correct = false;
                            if (item) item.classList.add('wrong');
                        }
                    });

                    if (correct) {
                        this.timelineCompleted[gameId] = true;
                        result.classList.add('correct');
                        result.classList.remove('wrong');
                        setTimeout(() => {
                            game.style.transition = 'opacity 0.8s ease-out';
                            game.style.opacity = '0';
                            setTimeout(() => {
                                game.style.display = 'none';
                            }, 800);
                        }, 1200);
                    } else {
                        result.classList.add('wrong');
                        result.classList.remove('correct');
                        this.playError();
                        setTimeout(() => {
                            game.querySelectorAll('.timeline-item.wrong').forEach(i => {
                                i.classList.remove('wrong');
                            });
                            game.querySelectorAll('.timeline-slot .timeline-item').forEach(item => {
                                if (itemPool) itemPool.appendChild(item);
                            });
                            result.classList.remove('wrong');
                        }, 800);
                    }
                });
            }
        });
    },

    makeTouchDraggable(item, slots, itemPool) {
        let clone = null;
        let startX, startY;
        let originSlot = null;

        item.addEventListener('touchstart', (e) => {
            const touch = e.touches[0];
            startX = touch.clientX;
            startY = touch.clientY;
            originSlot = item.parentElement;

            clone = item.cloneNode(true);
            clone.style.position = 'fixed';
            clone.style.zIndex = '10000';
            clone.style.width = item.offsetWidth + 'px';
            clone.style.opacity = '0.8';
            clone.style.pointerEvents = 'none';
            document.body.appendChild(clone);

            const rect = item.getBoundingClientRect();
            clone.style.left = rect.left + 'px';
            clone.style.top = rect.top + 'px';

            item.style.opacity = '0.3';
        }, { passive: true });

        item.addEventListener('touchmove', (e) => {
            e.preventDefault();
            if (!clone) return;
            const touch = e.touches[0];
            const dx = touch.clientX - startX;
            const dy = touch.clientY - startY;
            const rect = item.getBoundingClientRect();
            clone.style.left = (rect.left + dx) + 'px';
            clone.style.top = (rect.top + dy) + 'px';
        }, { passive: false });

        item.addEventListener('touchend', (e) => {
            if (!clone) return;
            const touch = e.changedTouches[0];

            clone.remove();
            item.style.opacity = '1';

            let dropped = false;
            slots.forEach(slot => {
                const rect = slot.getBoundingClientRect();
                if (touch.clientX >= rect.left && touch.clientX <= rect.right &&
                    touch.clientY >= rect.top && touch.clientY <= rect.bottom) {
                    if (!slot.querySelector('.timeline-item') || slot === originSlot) {
                        slot.appendChild(item);
                        dropped = true;
                    }
                }
            });
            if (!dropped && itemPool) {
                itemPool.appendChild(item);
            }

            clone = null;
        });
    },

    initPhotoPinIn() {
    },

    triggerBlackboardPinIn(blackboardSection) {
        if (blackboardSection.dataset.pinTriggered === 'true') return;
        const view = blackboardSection.closest('.view');
        if (!view || !view.classList.contains('active')) return;
        blackboardSection.dataset.pinTriggered = 'true';

        const photos = blackboardSection.querySelectorAll('.board-photo:not(.pin-in)');
        photos.forEach((photo, i) => {
            const rotate = photo.style.transform.match(/rotate\(([^)]+)\)/);
            const deg = rotate ? rotate[1] : '0deg';
            photo.style.setProperty('--photo-rotate', deg);
            setTimeout(() => {
                photo.classList.add('pin-in');
                this.playUnlock();
            }, i * 250 + 200);
        });
    },

    initRedStrings() {
    },

    triggerTypewriterReveal(section) {
        const paragraphs = section.querySelectorAll('.typewriter-reveal:not(.revealed)');
        if (paragraphs.length === 0) return;
        paragraphs.forEach((p, i) => {
            setTimeout(() => {
                p.classList.add('revealed');
            }, i * 500 + 300);
        });
    },

    triggerStaggerReveal(section) {
        if (section.dataset.staggerTriggered === 'true') return;
        section.dataset.staggerTriggered = 'true';
        const children = section.querySelectorAll('.detail-section, .polaroid, .handwrite-text, .stamp-highlight');
        children.forEach((el, i) => {
            el.style.opacity = '0';
            el.style.transform = 'translateY(16px)';
            el.style.transition = 'none';
            setTimeout(() => {
                el.style.transition = 'opacity 0.7s cubic-bezier(0.22, 1, 0.36, 1), transform 0.7s cubic-bezier(0.22, 1, 0.36, 1)';
                el.style.opacity = '';
                el.style.transform = '';
            }, i * 120 + 200);
        });
    },

    initCredits() {
        const stamp = document.getElementById('credits-stamp');
        if (stamp) {
            let stamped = false;
            const observer = new MutationObserver(() => {
                const creditsView = document.getElementById('credits');
                if (creditsView && creditsView.classList.contains('active') && !stamped) {
                    stamped = true;
                    setTimeout(() => {
                        stamp.classList.add('stamp-down');
                        this.playClick();
                    }, 800);
                }
            });
            observer.observe(document.getElementById('credits'), { attributes: true, attributeFilter: ['class'] });
        }
    },

    enterDetail(viewId) {
        this.switchView('route', viewId, 'zoom-in');
    },

    initScrollAnimations() {
        this._scrollObserver = new IntersectionObserver((entries) => {
            entries.forEach(entry => {
                const view = entry.target.closest('.view');
                if (!view || !view.classList.contains('active')) return;
                if (entry.isIntersecting) {
                    entry.target.classList.add('visible');
                    if (entry.target.classList.contains('scroll-section-blackboard')) {
                        this.triggerBlackboardPinIn(entry.target);
                        const chalkLines = entry.target.querySelectorAll('.chalk-underline');
                        chalkLines.forEach((line, i) => {
                            setTimeout(() => line.classList.add('revealed'), i * 200 + 400);
                        });
                    }
                    this.triggerTypewriterReveal(entry.target);
                    this.triggerStaggerReveal(entry.target);
                }
            });
        }, {
            threshold: 0.08,
            rootMargin: '0px 0px -20px 0px'
        });

        document.querySelectorAll('.scroll-section, .scroll-section-blackboard').forEach(section => {
            this._scrollObserver.observe(section);
        });

        this._initSnapScroll();
    },

    _initSnapScroll() {
        this._snapCurrentIdx = {};
        this._snapAnimating = {};

        const easeOutQuart = (t) => 1 - Math.pow(1 - t, 4);
        const easeInOutCubic = (t) => t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;

        const smoothScrollTo = (element, targetLeft, duration = 800) => {
            const startLeft = element.scrollLeft;
            const distance = targetLeft - startLeft;
            const startTime = performance.now();
            const viewId = element.id;

            if (Math.abs(distance) < 2) {
                element.scrollLeft = targetLeft;
                this._snapAnimating[viewId] = false;
                return;
            }

            const easing = Math.abs(distance) > window.innerWidth * 0.8 ? easeInOutCubic : easeOutQuart;

            const animate = (currentTime) => {
                const elapsed = currentTime - startTime;
                const progress = Math.min(elapsed / duration, 1);
                const eased = easing(progress);

                element.scrollLeft = startLeft + distance * eased;

                if (progress < 1) {
                    requestAnimationFrame(animate);
                } else {
                    element.scrollLeft = targetLeft;
                    this._snapAnimating[viewId] = false;
                }
            };

            this._snapAnimating[viewId] = true;
            requestAnimationFrame(animate);
        };

        this.detailViews.forEach(viewId => {
            this._snapCurrentIdx[viewId] = 0;
            this._snapAnimating[viewId] = false;
            const view = document.getElementById(viewId);
            if (!view) return;

            let touchStartX = 0;
            let touchStartTime = 0;
            let wheelAccum = 0;
            let wheelTimer = null;

            view.addEventListener('wheel', (e) => {
                if (this._snapAnimating[viewId]) return;
                if (!view.classList.contains('active')) return;
                const photoModal = document.getElementById('photo-modal');
                if (photoModal && photoModal.classList.contains('show')) return;

                e.preventDefault();

                wheelAccum += e.deltaY;

                if (wheelTimer) clearTimeout(wheelTimer);
                wheelTimer = setTimeout(() => { wheelAccum = 0; }, 200);

                const sections = Array.from(view.querySelectorAll('.scroll-section, .scroll-section-blackboard'));
                if (sections.length === 0) return;

                const currentIdx = this._snapCurrentIdx[viewId] || 0;
                let targetIdx;

                if (wheelAccum > 50) {
                    targetIdx = Math.min(currentIdx + 1, sections.length - 1);
                    wheelAccum = 0;
                } else if (wheelAccum < -50) {
                    targetIdx = Math.max(currentIdx - 1, 0);
                    wheelAccum = 0;
                } else {
                    return;
                }

                if (targetIdx !== currentIdx) {
                    this._snapCurrentIdx[viewId] = targetIdx;
                    const targetLeft = sections[targetIdx].offsetLeft;
                    smoothScrollTo(view, targetLeft, 800);
                }
            }, { passive: false });

            view.addEventListener('touchstart', (e) => {
                touchStartX = e.touches[0].clientX;
                touchStartTime = performance.now();
            }, { passive: true });

            view.addEventListener('touchend', (e) => {
                if (this._snapAnimating[viewId]) return;
                if (!view.classList.contains('active')) return;

                const touchEndX = e.changedTouches[0].clientX;
                const diff = touchStartX - touchEndX;
                const touchDuration = performance.now() - touchStartTime;

                const sections = Array.from(view.querySelectorAll('.scroll-section, .scroll-section-blackboard'));
                if (sections.length === 0) return;

                const currentIdx = this._snapCurrentIdx[viewId] || 0;
                let targetIdx = currentIdx;

                const swipeVelocity = Math.abs(diff) / touchDuration;
                const shouldSwipe = (Math.abs(diff) > 50) || (swipeVelocity > 0.4 && Math.abs(diff) > 20);

                if (shouldSwipe) {
                    if (diff > 0) {
                        targetIdx = Math.min(currentIdx + 1, sections.length - 1);
                    } else {
                        targetIdx = Math.max(currentIdx - 1, 0);
                    }
                }

                if (targetIdx !== currentIdx) {
                    this._snapCurrentIdx[viewId] = targetIdx;
                    const targetLeft = sections[targetIdx].offsetLeft;
                    const duration = Math.max(500, Math.min(900, 800 - swipeVelocity * 100));
                    smoothScrollTo(view, targetLeft, duration);
                }
            }, { passive: true });
        });
    },

    _revealScrollSections(view) {
        if (!view.classList.contains('active')) return;
        requestAnimationFrame(() => {
            setTimeout(() => {
                view.querySelectorAll('.scroll-section, .scroll-section-blackboard').forEach(section => {
                    const rect = section.getBoundingClientRect();
                    if (rect.left < window.innerWidth && rect.right > 0) {
                        section.classList.add('visible');
                        if (section.classList.contains('scroll-section-blackboard')) {
                            this.triggerBlackboardPinIn(section);
                        }
                    }
                });
            }, 100);
        });
    }
};

document.addEventListener('DOMContentLoaded', () => {
    try {
        App.init();
    } catch(e) {
        console.error('App.init() failed:', e);
        document.querySelectorAll('.view').forEach(v => v.classList.remove('active'));
        const entrance = document.getElementById('entrance');
        if (entrance) entrance.classList.add('active');
    }
});
