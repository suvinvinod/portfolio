/* ==========================================================================
   SUVIN V P — ADVANCED 3D SCROLL CHOREOGRAPHY & MOBILE-OPTIMIZED ENGINE
   Responsive camera staging (centered on mobile, offset on desktop),
   touch gesture controls, multi-stage scroll trajectory, layer explosion,
   and 60 FPS performance tuning for mobile and desktop viewports.
   ========================================================================== */

(function () {
  'use strict';

  // Three.js Core Globals
  let scene, camera, renderer;
  let mainAssemblyGroup, chipGroup, dieMesh, substrateMesh, substrateWire;
  let ringsGroup = [], ringMeshes = [];
  let logicCores = [];
  let interconnectPins = [];
  let floatingNodes = [];
  let particleSystem;
  let beaconBeam, radarGrid;
  
  // Interactive Raycasting & Touch
  let raycaster, mouse;
  let hoveredObject = null;
  let tooltipEl = null;

  // Touch tracking for mobile
  let touchStartX = 0, touchStartY = 0;
  let isTouching = false;

  // Mouse Parallax & Smooth Lerp
  let mouseX = 0, mouseY = 0;
  let targetMouseX = 0, targetMouseY = 0;
  let windowHalfX = window.innerWidth / 2;
  let windowHalfY = window.innerHeight / 2;
  let clock = new THREE.Clock();
  let isMobile = window.innerWidth <= 768;

  // Theme Color Configurations
  let currentTheme = 'fpga';
  const THEME_CONFIG = {
    fpga: {
      primary: 0x00ffaa,
      accent: 0xf5a623,
      substrate: 0x061118,
      die: 0x0b1f28,
      clb: 0x00ffaa,
      light1: 0x00ffaa,
      light2: 0xf5a623,
      fog: 0x05080c,
      grid: 0x00ffaa
    },
    cyber: {
      primary: 0x00e5ff,
      accent: 0xff0055,
      substrate: 0x0d091f,
      die: 0x161033,
      clb: 0x00e5ff,
      light1: 0x00e5ff,
      light2: 0xff0055,
      fog: 0x06050b,
      grid: 0x00e5ff
    }
  };

  // Section-based 3D Camera & Model Choreography Stages
  // Desktop vs Mobile responsive coordinates
  function getChoreographyStages(mobile) {
    if (mobile) {
      return [
        // 0: HERO (Centered directly in mobile 3D viewport)
        {
          posY: 0, posX: 0, posZ: 0,
          rotX: 0.65, rotY: -0.3, rotZ: 0.05,
          camZ: 21, camY: 3.5, camX: 0,
          dieOffsetY: 0.32,
          clbOffsetY: 0.5,
          ringsScale: 0.88,
          ringsRotSpeed: 1.0
        },
        // 1: HARDWARE LAB (Exploded View centered)
        {
          posY: -0.2, posX: 0, posZ: 1,
          rotX: 1.15, rotY: 0.05, rotZ: 0,
          camZ: 17, camY: 5.5, camX: 0,
          dieOffsetY: 1.3,
          clbOffsetY: 1.9,
          ringsScale: 1.1,
          ringsRotSpeed: 1.8
        },
        // 2: PROJECTS (Tilted high angle)
        {
          posY: 0.5, posX: 0, posZ: -1,
          rotX: 0.5, rotY: -0.8, rotZ: 0.1,
          camZ: 20, camY: 3, camX: 0,
          dieOffsetY: 0.45,
          clbOffsetY: 0.7,
          ringsScale: 1.3,
          ringsRotSpeed: 1.4
        },
        // 3: ARSENAL / SKILLS (Tilted Forward Scan)
        {
          posY: -0.4, posX: 0, posZ: 0.5,
          rotX: 0.85, rotY: 0.5, rotZ: -0.1,
          camZ: 19, camY: 4.5, camX: 0,
          dieOffsetY: 0.6,
          clbOffsetY: 0.95,
          ringsScale: 1.0,
          ringsRotSpeed: 1.6
        },
        // 4: TERMINAL (Flat Cyber Matrix Core View)
        {
          posY: 1.0, posX: 0, posZ: -2,
          rotX: 1.35, rotY: 0, rotZ: 0,
          camZ: 18, camY: 6, camX: 0,
          dieOffsetY: 0.38,
          clbOffsetY: 0.6,
          ringsScale: 1.5,
          ringsRotSpeed: 2.0
        },
        // 5: CREDENTIALS (Dyson Shield Formation)
        {
          posY: 0.2, posX: 0, posZ: 0,
          rotX: 0.45, rotY: -0.6, rotZ: 0.2,
          camZ: 20, camY: 3.5, camX: 0,
          dieOffsetY: 0.35,
          clbOffsetY: 0.55,
          ringsScale: 1.0,
          ringsRotSpeed: 1.2
        },
        // 6: CONTACT (Laser Beacon Ascent)
        {
          posY: -1.5, posX: 0, posZ: 1,
          rotX: 1.45, rotY: 0.3, rotZ: 0,
          camZ: 16, camY: 2, camX: 0,
          dieOffsetY: 0.32,
          clbOffsetY: 0.5,
          ringsScale: 1.8,
          ringsRotSpeed: 2.5
        }
      ];
    } else {
      return [
        // 0: HERO (Desktop offset to right of text)
        {
          posY: 0, posX: 2.2, posZ: 0,
          rotX: 0.55, rotY: -0.45, rotZ: 0.1,
          camZ: 18, camY: 4, camX: 0,
          dieOffsetY: 0.32,
          clbOffsetY: 0.5,
          ringsScale: 1.0,
          ringsRotSpeed: 1.0
        },
        // 1: HARDWARE LAB (Exploded Die View / Left offset)
        {
          posY: -0.5, posX: -1.8, posZ: 2,
          rotX: 1.1, rotY: 0.05, rotZ: -0.15,
          camZ: 14, camY: 6, camX: -1,
          dieOffsetY: 1.6,
          clbOffsetY: 2.3,
          ringsScale: 1.4,
          ringsRotSpeed: 2.0
        },
        // 2: PROJECTS (Side Profile, Holographic Projection Angle)
        {
          posY: 0.2, posX: 3.2, posZ: -1,
          rotX: 0.35, rotY: -1.3, rotZ: 0.2,
          camZ: 17, camY: 3, camX: 1,
          dieOffsetY: 0.5,
          clbOffsetY: 0.8,
          ringsScale: 1.8,
          ringsRotSpeed: 1.5
        },
        // 3: ARSENAL / SKILLS (Tilted Forward Radar Sweep)
        {
          posY: -0.8, posX: -2.8, posZ: 1,
          rotX: 0.8, rotY: 0.9, rotZ: -0.2,
          camZ: 16, camY: 5, camX: -0.5,
          dieOffsetY: 0.7,
          clbOffsetY: 1.1,
          ringsScale: 1.3,
          ringsRotSpeed: 1.8
        },
        // 4: TERMINAL (Flat Cyber Matrix Core View)
        {
          posY: 1.2, posX: 0, posZ: -3,
          rotX: 1.35, rotY: 0, rotZ: 0,
          camZ: 15, camY: 7, camX: 0,
          dieOffsetY: 0.4,
          clbOffsetY: 0.65,
          ringsScale: 2.2,
          ringsRotSpeed: 2.5
        },
        // 5: CREDENTIALS (Holographic Dyson Shield Formation)
        {
          posY: 0, posX: 2.5, posZ: 0,
          rotX: 0.4, rotY: -0.8, rotZ: 0.3,
          camZ: 18, camY: 4, camX: 0.5,
          dieOffsetY: 0.35,
          clbOffsetY: 0.55,
          ringsScale: 1.2,
          ringsRotSpeed: 1.2
        },
        // 6: CONTACT (Laser Beacon Ascent)
        {
          posY: -2.0, posX: 0, posZ: 2,
          rotX: 1.45, rotY: 0.5, rotZ: 0,
          camZ: 13, camY: 2, camX: 0,
          dieOffsetY: 0.32,
          clbOffsetY: 0.5,
          ringsScale: 2.5,
          ringsRotSpeed: 3.0
        }
      ];
    }
  }

  let choreographyStages = getChoreographyStages(isMobile);
  let currentStageIndex = 0;
  let targetChoreography = Object.assign({}, choreographyStages[0]);
  let currentChoreography = Object.assign({}, choreographyStages[0]);

  function initThree() {
    const container = document.getElementById('webgl-canvas-container');
    if (!container) return;

    // 1. Scene & Fog
    scene = new THREE.Scene();
    scene.fog = new THREE.FogExp2(THEME_CONFIG.fpga.fog, isMobile ? 0.03 : 0.022);

    // 2. Camera
    camera = new THREE.PerspectiveCamera(isMobile ? 52 : 45, window.innerWidth / window.innerHeight, 0.1, 1000);
    camera.position.set(0, 4, isMobile ? 21 : 18);
    camera.lookAt(0, 0, 0);

    // 3. Renderer with Mobile Optimization
    renderer = new THREE.WebGLRenderer({
      antialias: !isMobile, // Disable MSAA on mobile for 60fps battery efficiency
      alpha: true,
      powerPreference: 'high-performance'
    });
    renderer.setSize(window.innerWidth, window.innerHeight);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, isMobile ? 1.5 : 2));
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.1;
    container.appendChild(renderer.domElement);

    // 4. Raycaster & Tooltips
    raycaster = new THREE.Raycaster();
    mouse = new THREE.Vector2();
    create3DTooltipDOM();

    // 5. Lighting
    setupLighting();

    // 6. Build 3D Models
    buildAssembly();
    buildGroundRadarGrid();
    buildParticleSystem();
    buildBeaconBeam();

    // 7. Event Listeners (Mouse + Touch + Scroll)
    window.addEventListener('resize', onWindowResize, false);
    document.addEventListener('mousemove', onDocumentMouseMove, false);
    window.addEventListener('scroll', onWindowScroll, { passive: true });

    // Touch Event Listeners for Mobile Swipe Exploration
    setupTouchListeners();

    // Initial Trigger
    onWindowScroll();

    // 8. Start Loop
    animate();
  }

  function setupLighting() {
    const ambient = new THREE.AmbientLight(0x0a1622, 2.0);
    ambient.name = 'ambientLight';
    scene.add(ambient);

    const dirLight1 = new THREE.DirectionalLight(THEME_CONFIG.fpga.light1, 2.8);
    dirLight1.position.set(12, 22, 16);
    dirLight1.name = 'dirLight1';
    scene.add(dirLight1);

    const dirLight2 = new THREE.DirectionalLight(THEME_CONFIG.fpga.light2, 2.2);
    dirLight2.position.set(-16, -12, -12);
    dirLight2.name = 'dirLight2';
    scene.add(dirLight2);

    const coreLight = new THREE.PointLight(THEME_CONFIG.fpga.primary, 4.0, 30);
    coreLight.position.set(0, 1.5, 0);
    coreLight.name = 'coreLight';
    scene.add(coreLight);
  }

  function buildAssembly() {
    mainAssemblyGroup = new THREE.Group();
    chipGroup = new THREE.Group();

    // Substrate
    const substrateGeo = new THREE.BoxGeometry(7.6, 0.45, 7.6);
    const substrateMat = new THREE.MeshStandardMaterial({
      color: THEME_CONFIG.fpga.substrate,
      metalness: 0.88,
      roughness: 0.22
    });
    substrateMesh = new THREE.Mesh(substrateGeo, substrateMat);
    substrateMesh.userData = { name: 'FPGA Substrate Carrier', detail: 'High-density multi-layer BGA package' };
    chipGroup.add(substrateMesh);

    const edges = new THREE.EdgesGeometry(substrateGeo);
    const lineMat = new THREE.LineBasicMaterial({ color: THEME_CONFIG.fpga.primary, transparent: true, opacity: 0.45 });
    substrateWire = new THREE.LineSegments(edges, lineMat);
    chipGroup.add(substrateWire);

    // Central Silicon Die
    const dieGeo = new THREE.BoxGeometry(4.4, 0.35, 4.4);
    const dieMat = new THREE.MeshStandardMaterial({
      color: THEME_CONFIG.fpga.die,
      metalness: 0.95,
      roughness: 0.12
    });
    dieMesh = new THREE.Mesh(dieGeo, dieMat);
    dieMesh.position.y = 0.32;
    dieMesh.userData = { name: 'Silicon Die [Core]', detail: 'Custom 4-Bit Microprocessor & VIPT Cache' };
    chipGroup.add(dieMesh);

    const dieEdges = new THREE.EdgesGeometry(dieGeo);
    const dieLineMat = new THREE.LineBasicMaterial({ color: THEME_CONFIG.fpga.accent, transparent: true, opacity: 0.65 });
    const dieWire = new THREE.LineSegments(dieEdges, dieLineMat);
    dieWire.position.y = 0.32;
    chipGroup.add(dieWire);

    // 4x4 CLB array
    const clbSize = 0.6;
    const clbGeo = new THREE.BoxGeometry(clbSize, 0.22, clbSize);
    const clbMat = new THREE.MeshStandardMaterial({
      color: 0x04241d,
      emissive: THEME_CONFIG.fpga.clb,
      emissiveIntensity: 0.3,
      metalness: 0.8,
      roughness: 0.25
    });

    const clbCount = 4;
    const clbOffset = (clbCount - 1) * 0.85 / 2;

    for (let x = 0; x < clbCount; x++) {
      for (let z = 0; z < clbCount; z++) {
        const clb = new THREE.Mesh(clbGeo, clbMat.clone());
        clb.position.set(
          (x * 0.85) - clbOffset,
          0.5,
          (z * 0.85) - clbOffset
        );
        clb.userData = {
          name: `CLB [LUT-6 / FF Array (${x},${z})]`,
          detail: 'Pipelined Logic Stage // Clock: 100MHz',
          pulseSpeed: 2.0 + Math.random() * 2.5,
          phase: Math.random() * Math.PI * 2,
          baseY: 0.5
        };
        chipGroup.add(clb);
        logicCores.push(clb);
      }
    }

    // Gold I/O pins
    const pinGeo = new THREE.BoxGeometry(0.18, 0.25, 0.7);
    const pinMat = new THREE.MeshStandardMaterial({
      color: THEME_CONFIG.fpga.accent,
      metalness: 0.98,
      roughness: 0.1
    });

    const pinCountSide = isMobile ? 8 : 12; // Fewer draw calls on mobile
    const chipWidth = 7.6;
    const spacing = chipWidth / (pinCountSide + 1);

    for (let i = 1; i <= pinCountSide; i++) {
      const pos = -chipWidth / 2 + i * spacing;

      const p1 = new THREE.Mesh(pinGeo, pinMat);
      p1.position.set(pos, 0, -3.9);
      chipGroup.add(p1);

      const p2 = new THREE.Mesh(pinGeo, pinMat);
      p2.position.set(pos, 0, 3.9);
      chipGroup.add(p2);

      const p3 = new THREE.Mesh(pinGeo, pinMat);
      p3.rotation.y = Math.PI / 2;
      p3.position.set(3.9, 0, pos);
      chipGroup.add(p3);

      const p4 = new THREE.Mesh(pinGeo, pinMat);
      p4.rotation.y = Math.PI / 2;
      p4.position.set(-3.9, 0, pos);
      chipGroup.add(p4);
    }

    // Core Processor Status Glyph
    const coreGlowGeo = new THREE.CylinderGeometry(0.9, 0.9, 0.08, 32);
    const coreGlowMat = new THREE.MeshBasicMaterial({
      color: THEME_CONFIG.fpga.primary,
      transparent: true,
      opacity: 0.7
    });
    const coreGlow = new THREE.Mesh(coreGlowGeo, coreGlowMat);
    coreGlow.position.y = 0.62;
    coreGlow.userData = { name: 'Suvin Core ISA Matrix', detail: '4-Bit Optimized Execution Pipeline' };
    chipGroup.add(coreGlow);

    mainAssemblyGroup.add(chipGroup);

    // Defense Rings
    const ringRadii = [5.6, 7.2, 9.2];
    const ringColors = [THEME_CONFIG.fpga.primary, THEME_CONFIG.fpga.accent, 0x00d4ff];

    ringRadii.forEach((r, idx) => {
      const ringGeo = new THREE.RingGeometry(r, r + 0.07, isMobile ? 48 : 72);
      const ringMat = new THREE.MeshBasicMaterial({
        color: ringColors[idx],
        side: THREE.DoubleSide,
        transparent: true,
        opacity: 0.5,
        wireframe: false
      });
      const ring = new THREE.Mesh(ringGeo, ringMat);
      ring.rotation.x = Math.PI / 2.15;
      ring.userData = {
        baseRotSpeed: (idx % 2 === 0 ? 0.006 : -0.009) * (idx + 1) * 0.55,
        radius: r
      };
      mainAssemblyGroup.add(ring);
      ringMeshes.push(ring);
    });

    // Orbiting nodes
    const nodeCount = isMobile ? 6 : 10;
    const nodeGeo = new THREE.SphereGeometry(0.14, 10, 10);
    const nodeMat = new THREE.MeshBasicMaterial({ color: THEME_CONFIG.fpga.primary });

    for (let i = 0; i < nodeCount; i++) {
      const node = new THREE.Mesh(nodeGeo, nodeMat);
      const angle = (i / nodeCount) * Math.PI * 2;
      const radius = 6.4;
      node.position.set(Math.cos(angle) * radius, 0, Math.sin(angle) * radius);
      node.userData = {
        name: `Telemetry Node #0x${i.toString(16).toUpperCase()}`,
        detail: 'Hardware Intrusion & Packet Interceptor'
      };
      mainAssemblyGroup.add(node);
      floatingNodes.push(node);
    }

    scene.add(mainAssemblyGroup);
  }

  function buildGroundRadarGrid() {
    const size = isMobile ? 40 : 60;
    const divisions = isMobile ? 24 : 40;
    radarGrid = new THREE.GridHelper(size, divisions, THEME_CONFIG.fpga.primary, 0x0a2228);
    radarGrid.position.y = -6;
    scene.add(radarGrid);
  }

  function buildParticleSystem() {
    const particleCount = isMobile ? 250 : 600;
    const geometry = new THREE.BufferGeometry();
    const positions = new Float32Array(particleCount * 3);
    const colors = new Float32Array(particleCount * 3);

    const c1 = new THREE.Color(THEME_CONFIG.fpga.primary);
    const c2 = new THREE.Color(THEME_CONFIG.fpga.accent);

    for (let i = 0; i < particleCount * 3; i += 3) {
      positions[i] = (Math.random() - 0.5) * 55;
      positions[i + 1] = (Math.random() - 0.5) * 45;
      positions[i + 2] = (Math.random() - 0.5) * 50;

      const chosen = Math.random() > 0.45 ? c1 : c2;
      colors[i] = chosen.r;
      colors[i + 1] = chosen.g;
      colors[i + 2] = chosen.b;
    }

    geometry.setAttribute('position', new THREE.BufferAttribute(positions, 3));
    geometry.setAttribute('color', new THREE.BufferAttribute(colors, 3));

    const material = new THREE.PointsMaterial({
      size: isMobile ? 0.22 : 0.18,
      vertexColors: true,
      transparent: true,
      opacity: 0.75,
      blending: THREE.AdditiveBlending
    });

    particleSystem = new THREE.Points(geometry, material);
    scene.add(particleSystem);
  }

  function buildBeaconBeam() {
    const beamGeo = new THREE.CylinderGeometry(0.08, 0.5, 40, 16);
    const beamMat = new THREE.MeshBasicMaterial({
      color: THEME_CONFIG.fpga.primary,
      transparent: true,
      opacity: 0.25,
      blending: THREE.AdditiveBlending
    });
    beaconBeam = new THREE.Mesh(beamGeo, beamMat);
    beaconBeam.position.set(0, 15, 0);
    beaconBeam.visible = false;
    scene.add(beaconBeam);
  }

  function create3DTooltipDOM() {
    tooltipEl = document.createElement('div');
    tooltipEl.id = 'webgl-hover-tooltip';
    tooltipEl.style.position = 'fixed';
    tooltipEl.style.display = 'none';
    tooltipEl.style.pointerEvents = 'none';
    tooltipEl.style.zIndex = '9999';
    tooltipEl.style.background = 'rgba(5, 12, 18, 0.92)';
    tooltipEl.style.border = '1px solid #00ffaa';
    tooltipEl.style.boxShadow = '0 0 15px rgba(0,255,170,0.4)';
    tooltipEl.style.borderRadius = '4px';
    tooltipEl.style.padding = '0.45rem 0.75rem';
    tooltipEl.style.fontFamily = "'JetBrains Mono', monospace";
    tooltipEl.style.fontSize = '0.72rem';
    tooltipEl.style.color = '#fff';
    tooltipEl.style.backdropFilter = 'blur(8px)';
    document.body.appendChild(tooltipEl);
  }

  // Touch Event Handlers for Mobile Swipe Parallax
  function setupTouchListeners() {
    window.addEventListener('touchstart', function (e) {
      if (e.touches.length === 1) {
        touchStartX = e.touches[0].clientX;
        touchStartY = e.touches[0].clientY;
        isTouching = true;
      }
    }, { passive: true });

    window.addEventListener('touchmove', function (e) {
      if (!isTouching || e.touches.length !== 1) return;
      const dx = e.touches[0].clientX - touchStartX;
      const dy = e.touches[0].clientY - touchStartY;

      // Subtle touch tilt without blocking native page scroll
      mouseX = (dx / window.innerWidth) * 0.8;
      mouseY = (dy / window.innerHeight) * 0.8;
    }, { passive: true });

    window.addEventListener('touchend', function () {
      isTouching = false;
      mouseX = 0;
      mouseY = 0;
    }, { passive: true });
  }

  // Scroll Choreography Handlers
  function onWindowScroll() {
    const scrollY = window.scrollY;
    const maxScroll = document.documentElement.scrollHeight - window.innerHeight;
    const overallProgress = maxScroll > 0 ? scrollY / maxScroll : 0;

    const sections = ['hero', 'lab', 'projects', 'skills', 'terminal', 'credentials', 'contact'];
    let activeIdx = 0;

    sections.forEach((secId, idx) => {
      const el = document.getElementById(secId);
      if (el) {
        const rect = el.getBoundingClientRect();
        if (rect.top <= window.innerHeight * 0.5 && rect.bottom >= window.innerHeight * 0.2) {
          activeIdx = idx;
        }
      }
    });

    currentStageIndex = activeIdx;
    targetChoreography = Object.assign({}, choreographyStages[activeIdx] || choreographyStages[0]);

    updateScrollHUD(activeIdx, overallProgress);

    if (beaconBeam) {
      beaconBeam.visible = (activeIdx === 6);
    }
  }

  function updateScrollHUD(stageIdx, progress) {
    const stageNames = [
      'STAGE 0: NEXUS CORE',
      'STAGE 1: HARDWARE LAB',
      'STAGE 2: PROJECT VAULT',
      'STAGE 3: ARSENAL AUDIT',
      'STAGE 4: TERMINAL CLI',
      'STAGE 5: CREDENTIALS',
      'STAGE 6: SECURE COMMS'
    ];

    const hudStageEl = document.getElementById('hud-active-stage');
    if (hudStageEl) {
      hudStageEl.textContent = stageNames[stageIdx] || stageNames[0];
    }

    const hudProgressFill = document.getElementById('hud-scroll-progress-fill');
    if (hudProgressFill) {
      hudProgressFill.style.width = (progress * 100).toFixed(1) + '%';
    }
  }

  function onDocumentMouseMove(e) {
    mouseX = (e.clientX - windowHalfX) * 0.0007;
    mouseY = (e.clientY - windowHalfY) * 0.0007;

    mouse.x = (e.clientX / window.innerWidth) * 2 - 1;
    mouse.y = -(e.clientY / window.innerHeight) * 2 + 1;

    if (tooltipEl && tooltipEl.style.display !== 'none') {
      tooltipEl.style.left = Math.min(e.clientX + 14, window.innerWidth - 220) + 'px';
      tooltipEl.style.top = (e.clientY + 14) + 'px';
    }
  }

  function onWindowResize() {
    windowHalfX = window.innerWidth / 2;
    windowHalfY = window.innerHeight / 2;
    isMobile = window.innerWidth <= 768;

    choreographyStages = getChoreographyStages(isMobile);
    targetChoreography = Object.assign({}, choreographyStages[currentStageIndex] || choreographyStages[0]);

    camera.aspect = window.innerWidth / window.innerHeight;
    camera.fov = isMobile ? 52 : 45;
    camera.updateProjectionMatrix();
    renderer.setSize(window.innerWidth, window.innerHeight);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, isMobile ? 1.5 : 2));
  }

  // Animation Loop
  function animate() {
    requestAnimationFrame(animate);

    const elapsedTime = clock.getElapsedTime();
    const lerpSpeed = 0.045;

    currentChoreography.posX += (targetChoreography.posX - currentChoreography.posX) * lerpSpeed;
    currentChoreography.posY += (targetChoreography.posY - currentChoreography.posY) * lerpSpeed;
    currentChoreography.posZ += (targetChoreography.posZ - currentChoreography.posZ) * lerpSpeed;

    currentChoreography.rotX += (targetChoreography.rotX - currentChoreography.rotX) * lerpSpeed;
    currentChoreography.rotY += (targetChoreography.rotY - currentChoreography.rotY) * lerpSpeed;
    currentChoreography.rotZ += (targetChoreography.rotZ - currentChoreography.rotZ) * lerpSpeed;

    currentChoreography.camX += (targetChoreography.camX - currentChoreography.camX) * lerpSpeed;
    currentChoreography.camY += (targetChoreography.camY - currentChoreography.camY) * lerpSpeed;
    currentChoreography.camZ += (targetChoreography.camZ - currentChoreography.camZ) * lerpSpeed;

    currentChoreography.dieOffsetY += (targetChoreography.dieOffsetY - currentChoreography.dieOffsetY) * lerpSpeed;
    currentChoreography.clbOffsetY += (targetChoreography.clbOffsetY - currentChoreography.clbOffsetY) * lerpSpeed;
    currentChoreography.ringsScale += (targetChoreography.ringsScale - currentChoreography.ringsScale) * lerpSpeed;
    currentChoreography.ringsRotSpeed += (targetChoreography.ringsRotSpeed - currentChoreography.ringsRotSpeed) * lerpSpeed;

    targetMouseX += (mouseX - targetMouseX) * 0.05;
    targetMouseY += (mouseY - targetMouseY) * 0.05;

    if (mainAssemblyGroup) {
      mainAssemblyGroup.position.set(
        currentChoreography.posX,
        currentChoreography.posY + Math.sin(elapsedTime * 1.5) * 0.12,
        currentChoreography.posZ
      );

      mainAssemblyGroup.rotation.x = currentChoreography.rotX + targetMouseY * 0.8;
      mainAssemblyGroup.rotation.y = currentChoreography.rotY + elapsedTime * 0.05 + targetMouseX * 0.8;
      mainAssemblyGroup.rotation.z = currentChoreography.rotZ;
    }

    if (camera) {
      camera.position.set(currentChoreography.camX, currentChoreography.camY, currentChoreography.camZ);
      camera.lookAt(mainAssemblyGroup.position.x * 0.5, mainAssemblyGroup.position.y * 0.5, mainAssemblyGroup.position.z * 0.5);
    }

    // Exploded layers
    if (dieMesh) {
      dieMesh.position.y = currentChoreography.dieOffsetY;
    }

    logicCores.forEach((clb) => {
      clb.position.y = currentChoreography.clbOffsetY;
      const val = 0.2 + 0.5 * Math.sin(elapsedTime * clb.userData.pulseSpeed + clb.userData.phase);
      if (clb.material.emissiveIntensity !== undefined) {
        clb.material.emissiveIntensity = Math.max(0.15, val);
      }
    });

    ringMeshes.forEach((ring) => {
      ring.scale.set(currentChoreography.ringsScale, currentChoreography.ringsScale, 1);
      ring.rotation.z += ring.userData.baseRotSpeed * currentChoreography.ringsRotSpeed;
    });

    floatingNodes.forEach((node, i) => {
      const angle = (i / floatingNodes.length) * Math.PI * 2 + elapsedTime * 0.8;
      const radius = 6.4 * currentChoreography.ringsScale;
      node.position.set(Math.cos(angle) * radius, Math.sin(elapsedTime * 2 + i) * 0.2, Math.sin(angle) * radius);
    });

    if (particleSystem) {
      particleSystem.rotation.y = elapsedTime * 0.015;
    }

    if (radarGrid) {
      radarGrid.rotation.y = elapsedTime * 0.02;
    }

    if (!isMobile) {
      performRaycasting();
    }

    renderer.render(scene, camera);
  }

  function performRaycasting() {
    if (!raycaster || !camera || !chipGroup) return;

    raycaster.setFromCamera(mouse, camera);
    const intersects = raycaster.intersectObjects(chipGroup.children, false);

    if (intersects.length > 0) {
      const hit = intersects[0].object;
      if (hit.userData && hit.userData.name) {
        if (hoveredObject !== hit) {
          hoveredObject = hit;
          if (tooltipEl) {
            tooltipEl.style.display = 'block';
            tooltipEl.innerHTML = `
              <div style="font-weight:700; color:var(--color-primary); margin-bottom:2px;">${hit.userData.name}</div>
              <div style="color:#aaa; font-size:0.7rem;">${hit.userData.detail}</div>
            `;
          }
        }
      }
    } else {
      if (hoveredObject !== null) {
        hoveredObject = null;
        if (tooltipEl) tooltipEl.style.display = 'none';
      }
    }
  }

  // Public CyberSilicon3D API
  window.CyberSilicon3D = {
    setTheme: function (themeName) {
      if (!THEME_CONFIG[themeName]) return;
      currentTheme = themeName;
      const t = THEME_CONFIG[themeName];

      const dirLight1 = scene.getObjectByName('dirLight1');
      const dirLight2 = scene.getObjectByName('dirLight2');
      const coreLight = scene.getObjectByName('coreLight');

      if (dirLight1) dirLight1.color.setHex(t.light1);
      if (dirLight2) dirLight2.color.setHex(t.light2);
      if (coreLight) coreLight.color.setHex(t.primary);

      if (substrateMesh) substrateMesh.material.color.setHex(t.substrate);
      if (substrateWire) substrateWire.material.color.setHex(t.primary);
      if (dieMesh) dieMesh.material.color.setHex(t.die);

      logicCores.forEach(clb => {
        clb.material.emissive.setHex(t.clb);
      });

      ringMeshes.forEach((r, i) => {
        r.material.color.setHex(i % 2 === 0 ? t.primary : t.accent);
      });

      if (radarGrid) radarGrid.material.color.setHex(t.primary);
      if (beaconBeam) beaconBeam.material.color.setHex(t.primary);

      scene.fog.color.setHex(t.fog);
    },
    boostClock: function () {
      if (mainAssemblyGroup) {
        gsap.to(mainAssemblyGroup.rotation, {
          y: mainAssemblyGroup.rotation.y + Math.PI * 2,
          duration: 0.85,
          ease: 'power2.out'
        });
      }
    },
    jumpToStage: function (stageIdx) {
      if (choreographyStages[stageIdx]) {
        targetChoreography = Object.assign({}, choreographyStages[stageIdx]);
      }
    }
  };

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', initThree);
  } else {
    initThree();
  }
})();
