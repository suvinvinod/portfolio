/* ==========================================================================
   SUVIN V P — MAIN INTERACTION & APP CONTROLLER
   Theme Switching, Modals, Smooth Navigation, Sound, and Telemetry
   ========================================================================== */

(function () {
  'use strict';

  // 1. Projects Data for Detailed Inspection Modal
  const PROJECTS_DATA = {
    vipt: {
      title: 'Enhancing Cache Hit Speed of VIPT Cache using SEESAW',
      domain: 'VLSI & Computer Architecture Research',
      affiliation: 'VIT Chennai',
      metric: 'Estimated 10-12% Cache Hit Latency Reduction',
      desc: `Conducted research on Virtually Indexed Physically Tagged (VIPT) cache architecture, which is widely deployed in high-performance microprocessors (such as ARM Cortex and x86 cores). In standard VIPT caches, virtual index lookup and TLB physical address translation operate in parallel, but hit determination is often stalled waiting for physical tag arrival.
      
      Applied the SEESAW latency balancing technique to rebalance delay between indexing and tag comparison, mitigating critical path stalls. Achieved an estimated 10-12% hit latency reduction and improved instruction/data memory bandwidth efficiency.`,
      tags: ['VLSI', 'Computer Architecture', 'VIPT Cache', 'SEESAW', 'Memory Optimization', 'Hardware Benchmarking']
    },
    fpga: {
      title: '4-Bit Processor Design on FPGA',
      domain: 'Digital Logic & Microarchitecture',
      affiliation: 'VIT Chennai',
      metric: '8% Instruction Cycle Time Reduction via Pipeline Optimization',
      desc: `Architected and synthesized a complete 4-bit microprocessor on an FPGA board using Verilog HDL. Designed a custom Instruction Set Architecture (ISA), modular Arithmetic Logic Unit (ALU), instruction decoder, control unit, and register bank.
      
      Pipelined instruction fetch, decode, and execute stages, applying logic reduction techniques to minimize critical path delays. Reduced average instruction cycle time by approximately 8% while ensuring zero-glitch ALU status flag generation.`,
      tags: ['Verilog HDL', 'FPGA Design', 'Custom ISA', 'ALU Design', 'Pipeline Optimization', 'Xilinx Vivado']
    },
    route: {
      title: 'Realtime Fisherman Shortest Route Finder',
      domain: 'Algorithms & Geospatial Computing',
      affiliation: 'VIT Chennai',
      metric: '15% Route Computation Latency Reduction vs Naive Algorithms',
      desc: `Developed an algorithmic maritime navigation system optimizing fuel efficiency and travel duration for fishing fleets. Implemented Dijkstra's shortest-path algorithm enhanced with real-time geospatial coordinate telemetry and oceanic current data.
      
      Optimized graph node traversal to achieve a 15% reduction in compute latency compared to unweighted grid search, providing actionable real-time course corrections.`,
      tags: ['Dijkstra Algorithm', 'Data Structures & Algorithms', 'Geospatial Data', 'C++', 'Route Optimization']
    },
    security: {
      title: 'Intelligent Residential Security & Appliance Orchestration',
      domain: 'Cyber-Physical Systems & Automation',
      affiliation: 'VIT Chennai',
      metric: '10% Energy Efficiency Gain + Reduced Intrusion False Alarms',
      desc: `Constructed an intelligent embedded IoT security infrastructure uniting sensor-based perimeter intrusion detection with automated home electrical appliance scheduling.
      
      Fine-tuned multi-sensor hysteresis thresholds to curtail false intrusion alerts, and orchestrated idle appliance sleep states to elevate home energy conservation by 10%.`,
      tags: ['Embedded Systems', 'IoT Security', 'Intrusion Detection', 'Energy Optimization', 'Sensor Fusion']
    },
    shrimp: {
      title: 'AI-Powered Shrimp Farm Alert & Risk Prediction System',
      domain: 'IoT & Predictive Machine Learning',
      affiliation: 'VIT Chennai',
      metric: '20% Improvement in Early Warning Alert Precision',
      desc: `Architected an end-to-end telemetry system linking water quality IoT sensors (salinity, pH, dissolved oxygen, temperature) with a machine learning predictive model and automated Telegram bot.
      
      Delivers timely push alerts and risk scores for aquaculture pond operators, elevating early-warning detection accuracy by 20% to prevent biomass loss.`,
      tags: ['Python', 'Telegram Bot API', 'IoT Sensors', 'Predictive Modeling', 'Aquaculture Analytics']
    },
    solar: {
      title: 'Intelligent Dual-Axis Photovoltaic Alignment System',
      domain: 'Renewable Energy & Embedded Control',
      affiliation: 'VIT Chennai',
      metric: '15-18% Energy Capture Efficiency Gain over Fixed Solar Arrays',
      desc: `Designed and built an automated dual-axis solar tracking gimbal using light-dependent sensors and astronomical trajectory algorithms to follow the sun's azimuth and elevation.
      
      Boosted net daily photovoltaic energy absorption by 15-18% relative to stationary solar panels, with low-power sleep modes during overcast conditions.`,
      tags: ['Hardware Automation', 'Sensors', 'Photovoltaic Systems', 'Embedded C', 'Energy Harvesting']
    }
  };

  function initUI() {
    setupThemeToggle();
    setupAudioToggle();
    setupProjectFilters();
    setupProjectModals();
    setupTelemetryClock();
    setupNavigation();
    setupMobileMenu();
  }

  // Dual Theme Switcher (FPGA Silicon vs Cyber Matrix)
  function setupThemeToggle() {
    const btn = document.getElementById('theme-toggle-btn');
    const label = document.getElementById('theme-mode-label');
    if (!btn) return;

    btn.addEventListener('click', function () {
      const isCyber = document.body.classList.toggle('theme-cyber');
      const theme = isCyber ? 'cyber' : 'fpga';

      if (label) {
        label.textContent = isCyber ? 'CYBER DEFENSE' : 'FPGA SILICON';
      }

      if (window.CyberSilicon3D) {
        window.CyberSilicon3D.setTheme(theme);
      }
      if (window.SoundEngine) {
        window.SoundEngine.playModeSwitch(theme);
      }
    });
  }

  // Audio Toggle
  function setupAudioToggle() {
    const btn = document.getElementById('audio-toggle-btn');
    const icon = document.getElementById('audio-icon');
    if (!btn) return;

    btn.addEventListener('click', function () {
      if (!window.SoundEngine) return;
      const isMuted = window.SoundEngine.toggleMute();
      if (icon) {
        icon.textContent = isMuted ? '🔇' : '🔊';
      }
      if (!isMuted) {
        window.SoundEngine.playClick();
      }
    });
  }

  // Project Filtering
  function setupProjectFilters() {
    const filterBtns = document.querySelectorAll('.filter-btn');
    const projectCards = document.querySelectorAll('.project-card');

    filterBtns.forEach(btn => {
      btn.addEventListener('click', function () {
        filterBtns.forEach(b => b.classList.remove('active'));
        this.classList.add('active');

        const filter = this.dataset.filter;
        projectCards.forEach(card => {
          if (filter === 'all' || card.dataset.category.includes(filter)) {
            card.style.display = 'flex';
          } else {
            card.style.display = 'none';
          }
        });

        if (window.SoundEngine) window.SoundEngine.playClick();
      });
    });
  }

  // Project Detail Modals
  function setupProjectModals() {
    const modalBackdrop = document.getElementById('project-modal');
    const closeBtn = document.getElementById('modal-close-btn');
    const inspectBtns = document.querySelectorAll('.inspect-btn');

    if (!modalBackdrop) return;

    inspectBtns.forEach(btn => {
      btn.addEventListener('click', function () {
        const id = this.dataset.project;
        const data = PROJECTS_DATA[id];
        if (!data) return;

        document.getElementById('modal-title').textContent = data.title;
        document.getElementById('modal-domain').textContent = data.domain + ' • ' + data.affiliation;
        document.getElementById('modal-metric').textContent = '★ Key Impact: ' + data.metric;
        document.getElementById('modal-desc').textContent = data.desc;

        const tagsContainer = document.getElementById('modal-tags');
        if (tagsContainer) {
          tagsContainer.innerHTML = '';
          data.tags.forEach(t => {
            const span = document.createElement('span');
            span.className = 'tech-tag';
            span.textContent = t;
            tagsContainer.appendChild(span);
          });
        }

        modalBackdrop.classList.add('open');
        if (window.SoundEngine) window.SoundEngine.playClick();
      });
    });

    closeBtn.addEventListener('click', () => {
      modalBackdrop.classList.remove('open');
      if (window.SoundEngine) window.SoundEngine.playClick();
    });

    modalBackdrop.addEventListener('click', (e) => {
      if (e.target === modalBackdrop) {
        modalBackdrop.classList.remove('open');
      }
    });
  }

  // Telemetry HUD live clock
  function setupTelemetryClock() {
    const clockEl = document.getElementById('telemetry-clock');
    function tick() {
      const now = new Date();
      const timeStr = now.toISOString().replace('T', ' ').substring(0, 19) + ' UTC';
      if (clockEl) clockEl.textContent = timeStr;
    }
    setInterval(tick, 1000);
    tick();
  }

  // Smooth scroll links & audio clicks
  function setupNavigation() {
    const links = document.querySelectorAll('.nav-link, .hero-cta-group a');
    links.forEach(link => {
      link.addEventListener('click', function () {
        if (window.SoundEngine) window.SoundEngine.playClick();
      });
    });
  }

  // Mobile menu toggle
  function setupMobileMenu() {
    const toggle = document.querySelector('.mobile-menu-toggle');
    const nav = document.querySelector('.hud-nav');
    if (!toggle || !nav) return;

    toggle.addEventListener('click', () => {
      nav.classList.toggle('mobile-open');
    });

    nav.querySelectorAll('.nav-link').forEach(l => {
      l.addEventListener('click', () => {
        nav.classList.remove('mobile-open');
      });
    });
  }

  // Contact form submission feedback
  const contactForm = document.getElementById('secure-contact-form');
  if (contactForm) {
    contactForm.addEventListener('submit', function (e) {
      e.preventDefault();
      const btn = contactForm.querySelector('button[type="submit"]');
      const origText = btn.textContent;
      btn.textContent = 'TRANSMITTING VIA SECURE CHANNEL...';
      btn.disabled = true;

      setTimeout(() => {
        btn.textContent = '✓ TRANSMISSION DELIVERED TO SUVIN';
        btn.style.background = 'var(--color-primary)';
        btn.style.color = '#000';
        contactForm.reset();
        if (window.SoundEngine) window.SoundEngine.playClick();

        setTimeout(() => {
          btn.textContent = origText;
          btn.disabled = false;
          btn.style.background = '';
          btn.style.color = '';
        }, 4000);
      }, 1200);
    });
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', initUI);
  } else {
    initUI();
  }
})();
