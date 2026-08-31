/* ==========================================================================
   SUVIN V P — HARDWARE SIMULATOR & VIPT CACHE BENCH
   Interactive 4-Bit ALU Simulator + VIPT Cache Hit Optimization Demonstrator
   ========================================================================== */

(function () {
  'use strict';

  // 1. 4-Bit ALU State
  let regA = 0b1010; // Default 10
  let regB = 0b0011; // Default 3
  let currentOp = 'ADD';

  const ALU_OPERATIONS = {
    ADD: (a, b) => a + b,
    SUB: (a, b) => a - b,
    AND: (a, b) => a & b,
    OR:  (a, b) => a | b,
    XOR: (a, b) => a ^ b,
    NAND: (a, b) => (~(a & b)) & 0x0F,
    NOR:  (a, b) => (~(a | b)) & 0x0F,
    SHL:  (a, b) => (a << 1) & 0x0F
  };

  function updateALU() {
    if (window.SoundEngine) window.SoundEngine.playCompute();
    if (window.CyberSilicon3D) window.CyberSilicon3D.boostClock();

    const opFn = ALU_OPERATIONS[currentOp] || ALU_OPERATIONS.ADD;
    let rawResult = opFn(regA, regB);
    
    // Mask to 4 bits
    const maskedResult = rawResult & 0x0F;
    const isZero = maskedResult === 0;
    const isCarry = rawResult > 15 || rawResult < 0;
    const isNegative = (maskedResult & 0x08) !== 0;
    const isOverflow = ((regA ^ rawResult) & (regB ^ rawResult) & 0x08) !== 0;

    // DOM Updates
    const resultBinEl = document.getElementById('alu-result-bin');
    const resultHexEl = document.getElementById('alu-result-hex');
    const resultDecEl = document.getElementById('alu-result-dec');

    if (resultBinEl) {
      resultBinEl.textContent = maskedResult.toString(2).padStart(4, '0');
    }
    if (resultHexEl) {
      resultHexEl.textContent = '0x' + maskedResult.toString(16).toUpperCase();
    }
    if (resultDecEl) {
      resultDecEl.textContent = maskedResult.toString(10);
    }

    // Update Flag Badges
    updateFlag('flag-z', isZero);
    updateFlag('flag-c', isCarry);
    updateFlag('flag-n', isNegative);
    updateFlag('flag-v', isOverflow);

    // Update Live Verilog snippet highlight
    const vSnippet = document.getElementById('verilog-live-display');
    if (vSnippet) {
      let codeText = `// FPGA ALU Execution Pipeline Cycle\n`;
      codeText += `assign reg_A = 4'b${regA.toString(2).padStart(4, '0')}; // [DEC ${regA}]\n`;
      codeText += `assign reg_B = 4'b${regB.toString(2).padStart(4, '0')}; // [DEC ${regB}]\n`;
      codeText += `always @(posedge clk_100MHz) begin\n`;
      codeText += `  case (opcode)\n`;
      codeText += `    OP_${currentOp}: {carry_out, alu_out} <= reg_A ${getOpSymbol(currentOp)} reg_B;\n`;
      codeText += `  endcase\n`;
      codeText += `end // Result = 4'b${maskedResult.toString(2).padStart(4, '0')}`;
      vSnippet.textContent = codeText;
    }
  }

  function getOpSymbol(op) {
    switch (op) {
      case 'ADD': return '+';
      case 'SUB': return '-';
      case 'AND': return '&';
      case 'OR': return '|';
      case 'XOR': return '^';
      case 'NAND': return '~&';
      case 'NOR': return '~|';
      case 'SHL': return '<< 1';
      default: return '+';
    }
  }

  function updateFlag(elementId, isActive) {
    const el = document.getElementById(elementId);
    if (el) {
      if (isActive) {
        el.classList.add('active');
      } else {
        el.classList.remove('active');
      }
    }
  }

  function setupLabEvents() {
    // 1. Bit Switch clicks for Register A
    const switchesA = document.querySelectorAll('.switches-a .bit-btn');
    switchesA.forEach(btn => {
      btn.addEventListener('click', function () {
        const bitPos = parseInt(this.dataset.bit, 10);
        regA ^= (1 << bitPos);
        this.classList.toggle('active', (regA & (1 << bitPos)) !== 0);
        this.textContent = (regA & (1 << bitPos)) ? '1' : '0';
        
        const labelHex = document.getElementById('reg-a-hex');
        if (labelHex) labelHex.textContent = '0x' + regA.toString(16).toUpperCase() + ` (${regA})`;
        
        updateALU();
      });
    });

    // 2. Bit Switch clicks for Register B
    const switchesB = document.querySelectorAll('.switches-b .bit-btn');
    switchesB.forEach(btn => {
      btn.addEventListener('click', function () {
        const bitPos = parseInt(this.dataset.bit, 10);
        regB ^= (1 << bitPos);
        this.classList.toggle('active', (regB & (1 << bitPos)) !== 0);
        this.textContent = (regB & (1 << bitPos)) ? '1' : '0';

        const labelHex = document.getElementById('reg-b-hex');
        if (labelHex) labelHex.textContent = '0x' + regB.toString(16).toUpperCase() + ` (${regB})`;

        updateALU();
      });
    });

    // 3. Opcode button selections
    const opBtns = document.querySelectorAll('.opcode-buttons .op-btn');
    opBtns.forEach(btn => {
      btn.addEventListener('click', function () {
        opBtns.forEach(b => b.classList.remove('active'));
        this.classList.add('active');
        currentOp = this.dataset.op;
        updateALU();
      });
    });

    // 4. Lab Tabs switching (ALU vs VIPT Cache)
    const tabBtns = document.querySelectorAll('.lab-tab-btn');
    tabBtns.forEach(btn => {
      btn.addEventListener('click', function () {
        tabBtns.forEach(b => b.classList.remove('active'));
        this.classList.add('active');
        const tabTarget = this.dataset.tab;

        document.querySelectorAll('.lab-panel').forEach(p => p.classList.remove('active'));
        const activePanel = document.getElementById(`lab-panel-${tabTarget}`);
        if (activePanel) activePanel.classList.add('active');

        if (window.SoundEngine) window.SoundEngine.playClick();
      });
    });

    // Initial ALU trigger
    updateALU();
  }

  // Auto-init
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', setupLabEvents);
  } else {
    setupLabEvents();
  }
})();
