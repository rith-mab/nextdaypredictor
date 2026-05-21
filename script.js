document.addEventListener('DOMContentLoaded', function() {
    // Dictionary
    const dict = {
        en: {
            title: "Next Day Predictor",
            selectDefault: "Select a day...",
            Monday: "Monday",
            Tuesday: "Tuesday",
            Wednesday: "Wednesday",
            Thursday: "Thursday",
            Friday: "Friday",
            Saturday: "Saturday",
            Sunday: "Sunday",
            startBtn: "Start Prediction",
            lblLoadingDay: "Day selected: ",
            analyzing: "Analyzing calendars...",
            askingGemini: "Asking Gemini...",
            askingChatGPT: "Asking ChatGPT...",
            gettingAPI: "Getting OpenAI API...",
            lblResultDay: "Selected day: ",
            lblNextDay: "The next day is ",
            predictAgain: "Predict Again"
        },
        km: {
            title: "ទស្សន៍ទាយថ្ងៃបន្ទាប់",
            selectDefault: "ជ្រើសរើសថ្ងៃ...",
            Monday: "ចន្ទ",
            Tuesday: "អង្គារ",
            Wednesday: "ពុធ",
            Thursday: "ព្រហស្បតិ៍",
            Friday: "សុក្រ",
            Saturday: "សៅរ៍",
            Sunday: "អាទិត្យ",
            startBtn: "ចាប់ផ្ដើមទស្សន៍ទាយ",
            lblLoadingDay: "ថ្ងៃដែលបានជ្រើសរើស: ",
            analyzing: "កំពុងវិភាគប្រតិទិន...",
            askingGemini: "កំពុងសួរ Gemini...",
            askingChatGPT: "កំពុងសួរ ChatGPT...",
            gettingAPI: "កំពុងទាញយក OpenAI API...",
            lblResultDay: "ថ្ងៃដែលបានជ្រើសរើស: ",
            lblNextDay: "ថ្ងៃស្អែកគឺ ",
            predictAgain: "ទស្សន៍ទាយម្ដងទៀត"
        }
    };

    let currentLang = 'en';
    let selectedValue = 'default';

    // Elements
    const customSelect = document.querySelector('.custom-select');
    const trigger = customSelect.querySelector('.select-trigger');
    const options = customSelect.querySelectorAll('.custom-option');
    const triggerSpan = document.getElementById('trigger-text');

    const inputSection = document.getElementById('input-section');
    const loadingSection = document.getElementById('loading-section');
    const resultSection = document.getElementById('result-section');

    const eAppTitle = document.getElementById('app-title');
    const eStartBtn = document.getElementById('start-btn');
    const eLblLoadingDay = document.getElementById('lbl-loading-day');
    const eLblResultDay = document.getElementById('lbl-result-day');
    const eLblNextDay = document.getElementById('lbl-next-day');
    const eResetBtn = document.getElementById('reset-btn');

    const loadingDay = document.getElementById('loading-day');
    const loadingText = document.getElementById('loading-text');
    const resultDay = document.getElementById('result-day');
    const nextDay = document.getElementById('next-day');

    const days = ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday", "Sunday"];

    // UI Controls
    const langDropdown = document.getElementById('lang-dropdown');
    const langTrigger = document.getElementById('lang-trigger');
    const langOptions = document.querySelectorAll('.lang-option');
    const currentLangFlag = document.getElementById('current-lang-flag');
    
    // Theme Dropdown Controls
    const themeDropdown = document.getElementById('theme-dropdown');
    const themeTrigger = document.getElementById('theme-trigger');
    const themeOptions = document.querySelectorAll('.theme-option');
    const currentThemeIcon = document.getElementById('current-theme-icon');

    let isLightMode = false;

    // Theme Switch Logic
    themeTrigger.addEventListener('click', (e) => {
        e.stopPropagation();
        themeDropdown.classList.toggle('open');
        langDropdown.classList.remove('open');
        customSelect.classList.remove('open');
    });

    themeOptions.forEach(opt => {
        opt.addEventListener('click', (e) => {
            e.stopPropagation();
            const selectedTheme = opt.dataset.theme;
            
            if (selectedTheme === 'light' && !isLightMode) {
                isLightMode = true;
                currentThemeIcon.textContent = '☀️';
            } else if (selectedTheme === 'dark' && isLightMode) {
                isLightMode = false;
                currentThemeIcon.textContent = '🌙';
            }
            document.body.className = `lang-${currentLang} ${isLightMode ? 'light-mode' : ''}`;
            themeDropdown.classList.remove('open');
        });
    });

    function applyBlurAnimation(element, text, animateBy = 'words', delay = 100) {
        element.innerHTML = '';
        const elements = animateBy === 'words' ? text.split(' ') : text.split('');
        
        elements.forEach((segment, index) => {
            const span = document.createElement('span');
            span.className = 'blur-text-span';
            span.style.animationDelay = `${(index * delay) / 1000}s`;
            
            if (segment === ' ' && animateBy !== 'words') {
                span.innerHTML = '&nbsp;';
            } else {
                span.textContent = segment;
                if (animateBy === 'words' && index < elements.length - 1) {
                    span.innerHTML += '&nbsp;';
                }
            }
            element.appendChild(span);
        });
    }

    function updateTexts() {
        const t = dict[currentLang];
        
        applyBlurAnimation(eAppTitle, t.title, 'words', 150);
        eStartBtn.textContent = t.startBtn;
        eLblLoadingDay.textContent = t.lblLoadingDay;
        eLblResultDay.textContent = t.lblResultDay;
        applyBlurAnimation(eLblNextDay, t.lblNextDay, 'words', 0);
        eResetBtn.textContent = t.predictAgain;

        options.forEach(opt => {
            const val = opt.dataset.value;
            opt.textContent = val === 'default' ? t.selectDefault : t[val];
        });

        if (selectedValue === 'default') {
            triggerSpan.textContent = t.selectDefault;
        } else {
            triggerSpan.textContent = t[selectedValue];
        }

        if (selectedValue !== 'default') {
            loadingDay.textContent = t[selectedValue];
            resultDay.textContent = t[selectedValue];
            const currentIndex = days.indexOf(selectedValue);
            const nextDayValue = days[(currentIndex + 1) % 7];
            applyBlurAnimation(nextDay, t[nextDayValue], 'words', 0);
        }
    }

    // Language switch logic
    langTrigger.addEventListener('click', (e) => {
        e.stopPropagation();
        langDropdown.classList.toggle('open');
        themeDropdown.classList.remove('open');
        customSelect.classList.remove('open');
    });

    langOptions.forEach(opt => {
        opt.addEventListener('click', (e) => {
            e.stopPropagation();
            const selectedLang = opt.dataset.lang;
            if (selectedLang !== currentLang) {
                currentLang = selectedLang;
                document.body.className = `lang-${currentLang} ${isLightMode ? 'light-mode' : ''}`;
                
                currentLangFlag.src = currentLang === 'en' 
                    ? 'https://flagcdn.com/w40/us.png' 
                    : 'https://flagcdn.com/w40/kh.png';
                
                updateTexts();
            }
            langDropdown.classList.remove('open');
        });
    });

    // Custom select logic
    trigger.addEventListener('click', function(e) {
        e.stopPropagation();
        customSelect.classList.toggle('open');
        langDropdown.classList.remove('open');
        themeDropdown.classList.remove('open');
    });

    options.forEach(option => {
        option.addEventListener('click', function(e) {
            e.stopPropagation();
            selectedValue = this.dataset.value;
            updateTexts();
            customSelect.classList.remove('open');
        });
    });

    window.addEventListener('click', function(e) {
        if (!customSelect.contains(e.target)) {
            customSelect.classList.remove('open');
        }
        if (!langDropdown.contains(e.target)) {
            langDropdown.classList.remove('open');
        }
        if (!themeDropdown.contains(e.target)) {
            themeDropdown.classList.remove('open');
        }
    });

    // App Logic
    eStartBtn.addEventListener('click', function() {
        if (selectedValue === "default") {
            return; 
        }

        const t = dict[currentLang];
        const currentIndex = days.indexOf(selectedValue);
        const nextDayValue = days[(currentIndex + 1) % 7];

        loadingDay.textContent = t[selectedValue];
        
        inputSection.classList.remove('active');
        inputSection.classList.add('hidden');
        
        loadingSection.classList.remove('hidden');
        loadingSection.classList.add('active');

        applyBlurAnimation(loadingText, t.analyzing, 'words', 100);
        
        setTimeout(() => {
            applyBlurAnimation(loadingText, t.askingGemini, 'words', 100);
        }, 1000);

        setTimeout(() => {
            applyBlurAnimation(loadingText, t.askingChatGPT, 'words', 100);
        }, 2000);

        setTimeout(() => {
            applyBlurAnimation(loadingText, t.gettingAPI, 'words', 100);
        }, 3000);

        setTimeout(() => {
            loadingSection.classList.remove('active');
            loadingSection.classList.add('hidden');
            
            resultDay.textContent = t[selectedValue];
            
            applyBlurAnimation(eLblNextDay, t.lblNextDay, 'words', 150);
            applyBlurAnimation(nextDay, t[nextDayValue], 'words', 150);
            
            resultSection.classList.remove('hidden');
            resultSection.classList.add('active');
        }, 4000);
    });

    eResetBtn.addEventListener('click', function() {
        resultSection.classList.remove('active');
        resultSection.classList.add('hidden');
        
        inputSection.classList.remove('hidden');
        inputSection.classList.add('active');
        
        selectedValue = "default";
        updateTexts();
    });

    updateTexts();

    // ==========================================
    // THREE.JS ANTIGRAVITY PARTICLES ANIMATION
    // ==========================================
    const canvas = document.getElementById('particles-bg');
    
    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(35, window.innerWidth / window.innerHeight, 0.1, 1000);
    camera.position.z = 50;
    
    const renderer = new THREE.WebGLRenderer({ canvas: canvas, alpha: true, antialias: true });
    renderer.setSize(window.innerWidth, window.innerHeight);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    
    const config = {
        count: 400,
        magnetRadius: 10,
        ringRadius: 10,
        waveSpeed: 0.4,
        waveAmplitude: 1,
        particleSize: 0.6,
        lerpSpeed: 0.1,
        autoAnimate: true,
        particleVariance: 1,
        rotationSpeed: 0,
        depthFactor: 1,
        pulseSpeed: 3,
        fieldStrength: 10
    };
    
    const colors = ['#4285F4', '#EA4335', '#FBBC05', '#34A853', '#8B5CF6'];
    const geometry = new THREE.CapsuleGeometry(0.1, 0.4, 4, 8);
    const material = new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true });
    
    const instancedMesh = new THREE.InstancedMesh(geometry, material, config.count);
    instancedMesh.instanceMatrix.setUsage( THREE.DynamicDrawUsage );
    
    const dummy = new THREE.Object3D();
    const particles = [];
    
    for (let i = 0; i < config.count; i++) {
        instancedMesh.setColorAt(i, new THREE.Color(colors[Math.floor(Math.random() * colors.length)]));
    }
    instancedMesh.instanceColor.needsUpdate = true;
    scene.add(instancedMesh);
    
    const vFov = camera.fov * Math.PI / 180;
    let height = 2 * Math.tan(vFov / 2) * camera.position.z;
    let width = height * camera.aspect;

    for (let i = 0; i < config.count; i++) {
        const t = Math.random() * 100;
        const speed = 0.01 + Math.random() / 200;
        const x = (Math.random() - 0.5) * width;
        const y = (Math.random() - 0.5) * height;
        const z = (Math.random() - 0.5) * 20;
        const randomRadiusOffset = (Math.random() - 0.5) * 2;

        particles.push({
            t, speed, 
            mx: x, my: y, mz: z, 
            cx: x, cy: y, cz: z, 
            randomRadiusOffset
        });
    }

    let lastMousePos = { x: 0, y: 0 };
    let lastMouseMoveTime = 0;
    let virtualMouse = { x: 0, y: 0 };
    let pointer = { x: 0, y: 0 };

    window.addEventListener('mousemove', (e) => {
        pointer.x = (e.clientX / window.innerWidth) * 2 - 1;
        pointer.y = -(e.clientY / window.innerHeight) * 2 + 1;
    });

    window.addEventListener('touchmove', (e) => {
        if(e.touches.length > 0) {
            pointer.x = (e.touches[0].clientX / window.innerWidth) * 2 - 1;
            pointer.y = -(e.touches[0].clientY / window.innerHeight) * 2 + 1;
        }
    });

    const clock = new THREE.Clock();

    function animateParticles() {
        requestAnimationFrame(animateParticles);
        
        const time = clock.getElapsedTime();
        const m = pointer;
        
        const mouseDist = Math.sqrt(Math.pow(m.x - lastMousePos.x, 2) + Math.pow(m.y - lastMousePos.y, 2));

        if (mouseDist > 0.001) {
            lastMouseMoveTime = Date.now();
            lastMousePos = { x: m.x, y: m.y };
        }

        let destX = (m.x * width) / 2;
        let destY = (m.y * height) / 2;

        if (config.autoAnimate && Date.now() - lastMouseMoveTime > 2000) {
            destX = Math.sin(time * 0.5) * (width / 4);
            destY = Math.cos(time * 0.5 * 2) * (height / 4);
        }

        const smoothFactor = 0.05;
        virtualMouse.x += (destX - virtualMouse.x) * smoothFactor;
        virtualMouse.y += (destY - virtualMouse.y) * smoothFactor;

        const targetX = virtualMouse.x;
        const targetY = virtualMouse.y;
        const globalRotation = time * config.rotationSpeed;

        particles.forEach((particle, i) => {
            particle.t += particle.speed / 2;
            const { t, mx, my, mz, randomRadiusOffset } = particle;

            const projectionFactor = 1 - Math.max(-50, particle.cz) / 50; 
            const projectedTargetX = targetX * projectionFactor;
            const projectedTargetY = targetY * projectionFactor;

            const dx = mx - projectedTargetX;
            const dy = my - projectedTargetY;
            const dist = Math.sqrt(dx * dx + dy * dy);

            let targetPos = { x: mx, y: my, z: mz * config.depthFactor };

            if (dist < config.magnetRadius) {
                const angle = Math.atan2(dy, dx) + globalRotation;
                const wave = Math.sin(t * config.waveSpeed + angle) * (0.5 * config.waveAmplitude);
                const deviation = randomRadiusOffset * (5 / (config.fieldStrength + 0.1));
                const currentRingRadius = config.ringRadius + wave + deviation;

                targetPos.x = projectedTargetX + currentRingRadius * Math.cos(angle);
                targetPos.y = projectedTargetY + currentRingRadius * Math.sin(angle);
                targetPos.z = mz * config.depthFactor + Math.sin(t) * (1 * config.waveAmplitude * config.depthFactor);
            }

            particle.cx += (targetPos.x - particle.cx) * config.lerpSpeed;
            particle.cy += (targetPos.y - particle.cy) * config.lerpSpeed;
            particle.cz += (targetPos.z - particle.cz) * config.lerpSpeed;

            dummy.position.set(particle.cx, particle.cy, particle.cz);
            dummy.lookAt(projectedTargetX, projectedTargetY, particle.cz);
            dummy.rotateX(Math.PI / 2);

            const currentDistToMouse = Math.sqrt(
                Math.pow(particle.cx - projectedTargetX, 2) + Math.pow(particle.cy - projectedTargetY, 2)
            );

            const distFromRing = Math.abs(currentDistToMouse - config.ringRadius);
            let scaleFactor = 1 - distFromRing / 10;
            scaleFactor = Math.max(0, Math.min(1, scaleFactor));

            const finalScale = scaleFactor * (0.8 + Math.sin(t * config.pulseSpeed) * 0.2 * config.particleVariance) * config.particleSize;
            dummy.scale.set(finalScale, finalScale, finalScale);
            dummy.updateMatrix();

            instancedMesh.setMatrixAt(i, dummy.matrix);
        });

        instancedMesh.instanceMatrix.needsUpdate = true;
        
        material.opacity = isLightMode ? 0.7 : 0.9;
        
        renderer.render(scene, camera);
    }

    animateParticles();

    window.addEventListener('resize', () => {
        camera.aspect = window.innerWidth / window.innerHeight;
        camera.updateProjectionMatrix();
        renderer.setSize(window.innerWidth, window.innerHeight);
        
        height = 2 * Math.tan(vFov / 2) * camera.position.z;
        width = height * camera.aspect;
    });

    // ==========================================
    // CLICK SPARK ANIMATION
    // ==========================================
    const sparkCanvas = document.createElement('canvas');
    sparkCanvas.style.position = 'fixed';
    sparkCanvas.style.top = '0';
    sparkCanvas.style.left = '0';
    sparkCanvas.style.width = '100vw';
    sparkCanvas.style.height = '100vh';
    sparkCanvas.style.pointerEvents = 'none';
    sparkCanvas.style.zIndex = '9999';
    document.body.appendChild(sparkCanvas);

    const sCtx = sparkCanvas.getContext('2d');
    let sparks = [];

    const sparkConfig = {
        color: '#fff',
        size: 10,
        radius: 15,
        count: 8,
        duration: 400,
        easing: 'ease-out',
        extraScale: 1.0
    };

    function resizeSparkCanvas() {
        sparkCanvas.width = window.innerWidth;
        sparkCanvas.height = window.innerHeight;
    }
    
    window.addEventListener('resize', resizeSparkCanvas);
    resizeSparkCanvas();

    function easeFunc(t) {
        if (sparkConfig.easing === 'linear') return t;
        if (sparkConfig.easing === 'ease-in') return t * t;
        if (sparkConfig.easing === 'ease-in-out') return t < 0.5 ? 2 * t * t : -1 + (4 - 2 * t) * t;
        return t * (2 - t); 
    }

    function animateSparks(timestamp) {
        sCtx.clearRect(0, 0, sparkCanvas.width, sparkCanvas.height);
        
        sparks = sparks.filter(spark => {
            const elapsed = timestamp - spark.startTime;
            if (elapsed >= sparkConfig.duration) {
                return false;
            }

            const progress = elapsed / sparkConfig.duration;
            const eased = easeFunc(progress);

            const distance = eased * sparkConfig.radius * sparkConfig.extraScale;
            const lineLength = sparkConfig.size * (1 - eased);

            const x1 = spark.x + distance * Math.cos(spark.angle);
            const y1 = spark.y + distance * Math.sin(spark.angle);
            const x2 = spark.x + (distance + lineLength) * Math.cos(spark.angle);
            const y2 = spark.y + (distance + lineLength) * Math.sin(spark.angle);

            sCtx.strokeStyle = isLightMode ? '#333' : sparkConfig.color;
            sCtx.lineWidth = 2;
            sCtx.lineCap = 'round';
            sCtx.beginPath();
            sCtx.moveTo(x1, y1);
            sCtx.lineTo(x2, y2);
            sCtx.stroke();

            return true;
        });

        requestAnimationFrame(animateSparks);
    }
    requestAnimationFrame(animateSparks);

    document.addEventListener('click', (e) => {
        const x = e.clientX;
        const y = e.clientY;
        const now = performance.now();

        for (let i = 0; i < sparkConfig.count; i++) {
            sparks.push({
                x,
                y,
                angle: (2 * Math.PI * i) / sparkConfig.count,
                startTime: now
            });
        }
    });

})
;
