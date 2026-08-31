/* ==========================================================================
   SUVIN V P — INTERACTIVE HACKER CLI TERMINAL (SuvinOS v1.0)
   Simulates authentic low-level hardware & cybersecurity CLI toolchain
   ========================================================================== */

(function () {
  'use strict';

  const terminalBody = document.getElementById('terminal-body');
  const terminalInput = document.getElementById('terminal-input');
  const quickCmdBtns = document.querySelectorAll('.quick-cmd-btn');

  const COMMAND_HISTORY = [];
  let historyIndex = -1;

  const HELP_TEXT = `Available Commands:
  [Core System]
    help          - Display this command dictionary
    whoami        - System operator identity & security clearance
    clear         - Clear terminal display buffer
    status        - Print hardware pipeline & defensive posture telemetry
    contact       - Display secure communication frequencies

  [Hardware & Architecture]
    vipt          - Deep dive into SEESAW VIPT cache architecture research
    fpga          - View 4-Bit Processor custom ISA and FPGA pipeline specs
    verilog       - Display sample ALU execution HDL module
    skills        - Print technical skill matrix across silicon & cyber

  [Cybersecurity & Pentesting]
    nmap          - Simulate network vulnerability audit on target node
    audit         - Penetration testing toolchain checklist
    matrix        - Trigger green digital rain burst in terminal buffer
    resume        - Quick resume summary & download link
`;

  const WHOAMI_TEXT = `OPERATOR IDENTITY:
  Name:       SUVIN V P
  Institute:  Vellore Institute of Technology (VIT Chennai), Class of 2027
  Focus:      Electronics & Computer Engineering | VLSI/FPGA Hardware Design | Offensive & Defensive Cybersecurity | Java
  Certified:  Oracle Java Foundations/Associate, ISRO GNSS/GIS, IISc Bangalore CeNSE 2025
  Mission:    Bridging bare-metal hardware logic, micro-architecture, and fortified cybersecurity systems.`;

  const VIPT_TEXT = `[RESEARCH: ENHANCING CACHE HIT SPEED OF VIPT CACHE USING SEESAW]
  Domain:     VLSI & Computer Microarchitecture (VIT Chennai)
  Problem:    Virtually Indexed Physically Tagged (VIPT) caches experience hit latency bottlenecks 
              during parallel TLB address translation and tag array indexing.
  Solution:   Applied the SEESAW latency-balancing technique across pipeline stages.
  Benchmark:  Reduced cache hit latency by an estimated 10-12%, significantly boosting processor memory throughput.`;

  const FPGA_TEXT = `[PROJECT: 4-BIT PROCESSOR DESIGN ON FPGA]
  Implementation: Verilog HDL on FPGA substrate (Xilinx Toolchain)
  Architecture:   Custom Instruction Set Architecture (ISA), pipelined execution
  Components:     4-Bit Arithmetic Logic Unit (ALU), Control Unit, Register File (R0-R3), Status Flags (Z, C, N, V)
  Benchmark:      Reduced instruction cycle execution latency by approx. 8% through critical path logic optimization.`;

  const COMMANDS = {
    help: () => HELP_TEXT,
    whoami: () => WHOAMI_TEXT,
    clear: () => {
      if (terminalBody) {
        // Keep prompt line, remove previous lines
        const lines = terminalBody.querySelectorAll('.terminal-line');
        lines.forEach(l => l.remove());
      }
      return null;
    },
    status: () => `[SYSTEM TELEMETRY]
  * FPGA CORE FREQ:  100 MHz [PLL LOCKED]
  * CACHE HIERARCHY: L1 I/D Cache (VIPT + SEESAW Optimized)
  * ISA INTEGRITY:   Custom 4-Bit RISC [ACTIVE]
  * FIREWALL MODE:   DEFCON 1 [HARDENED SILICON SHIELD]
  * HEALTH:          100% NOMINAL`,
    contact: () => `SECURE COMMS CHANNELS:
  * Email:     suvinvinodd@gmail.com
  * Phone:     +91 8590931655
  * Location:  Chennai / Kerala, India
  * LinkedIn:  https://linkedin.com
  * GitHub:    https://github.com`,
    vipt: () => VIPT_TEXT,
    fpga: () => FPGA_TEXT,
    skills: () => `TECHNICAL ARSENAL:
  [Hardware Design]  VLSI Fundamentals, FPGA Design, Digital Logic, Processor Architecture, Cache Optimization, Verilog HDL
  [Cybersecurity]    Web App Pentesting, Network Security, Wireless Security, SQLi, Hydra, Nmap, Burp Suite, Metasploit, Wireshark
  [Software Stack]   Java (Oracle Certified), C, C++, Embedded C, SQL, Data Structures & Algorithms, Linux`,
    nmap: () => `Starting Nmap 7.94 ( https://nmap.org ) at 2026-08-31 17:45 IST
Nmap scan report for suvin-silicon-node.local (192.168.1.137)
Host is up (0.00018s latency).
PORT     STATE SERVICE       VERSION
22/tcp   open  ssh           OpenSSH 9.3p1 (Ed25519)
80/tcp   open  http          SuvinOS Embedded Web Server
443/tcp  open  ssl/https     TLSv1.3 Encrypted Mesh
5000/tcp open  fpga-jtag     Xilinx Virtual Cable (Hardware Target Connected)
Nmap done: 1 IP address (1 host up) scanned in 0.42 seconds.
[DEFENSE AUDIT: NO CRITICAL VULNERABILITIES DETECTED]`,
    audit: () => `PENETRATION TESTING TOOLCHAIN:
  [+] Burp Suite Pro     : HTTP/S traffic interception & token tampering
  [+] Nmap & Nikto       : Port scanning & web server fingerprinting
  [+] SQLmap             : Database injection automated vulnerability testing
  [+] Metasploit & Hydra : Exploit development, credential brute-forcing
  [+] Wireshark          : Deep packet inspection and protocol analysis
  [+] Aircrack-ng        : 802.11 wireless security auditing`,
    verilog: () => `module alu_4bit (
    input  wire [3:0] a, b,
    input  wire [2:0] opcode,
    output reg  [3:0] alu_out,
    output reg        carry_out,
    output wire       zero_flag
);
    always @(*) begin
        case (opcode)
            3'b000: {carry_out, alu_out} = a + b;
            3'b001: {carry_out, alu_out} = a - b;
            3'b010: alu_out = a & b;
            3'b011: alu_out = a | b;
            3'b100: alu_out = a ^ b;
            default: alu_out = 4'b0000;
        endcase
    end
    assign zero_flag = (alu_out == 4'b0000);
endmodule`,
    matrix: () => `01000110 01010000 01000111 01000001 00100000 01010011 01001001 01001100 01001001 01000011 01001111 01001110
[CYBER-RAIN STREAM SYNCHRONIZED ACROSS LOGIC FABRIC]
01010011 01010101 01010110 01001001 01001110 00100000 01010110 01010000`,
    resume: () => `[RESUME: SUVIN V P]
  Download the latest hardware & cyber portfolio PDF directly from the Hero section button
  or email suvinvinodd@gmail.com for academic transcripts & research papers.`
  };

  function printLine(text, isCommand = false, prefix = 'guest@suvin-silicon:~$ ') {
    if (!terminalBody) return;

    const line = document.createElement('div');
    line.className = 'terminal-line';
    if (isCommand) {
      line.innerHTML = `<span class="terminal-prompt">${prefix}</span><span style="color:#fff;">${text}</span>`;
    } else {
      line.innerHTML = `<pre style="font-family:inherit; margin:0; white-space:pre-wrap; color:#9db5bb;">${text}</pre>`;
    }

    const inputRow = terminalBody.querySelector('.terminal-input-row');
    if (inputRow) {
      terminalBody.insertBefore(line, inputRow);
    } else {
      terminalBody.appendChild(line);
    }
    terminalBody.scrollTop = terminalBody.scrollHeight;
  }

  function handleCommand(cmdStr) {
    const raw = cmdStr.trim();
    if (!raw) return;

    const parts = raw.split(' ');
    const cmd = parts[0].toLowerCase();

    printLine(raw, true);
    COMMAND_HISTORY.push(raw);
    historyIndex = COMMAND_HISTORY.length;

    if (COMMANDS[cmd]) {
      const output = COMMANDS[cmd]();
      if (output) {
        printLine(output);
      }
    } else {
      printLine(`bash: command not found: ${cmd}. Type 'help' for authorized commands.`);
    }

    if (window.SoundEngine) window.SoundEngine.playKeyStroke();
  }

  function setupTerminal() {
    if (!terminalInput) return;

    terminalInput.addEventListener('keydown', function (e) {
      if (e.key === 'Enter') {
        const val = this.value;
        this.value = '';
        handleCommand(val);
      } else if (e.key === 'ArrowUp') {
        e.preventDefault();
        if (historyIndex > 0) {
          historyIndex--;
          this.value = COMMAND_HISTORY[historyIndex] || '';
        }
      } else if (e.key === 'ArrowDown') {
        e.preventDefault();
        if (historyIndex < COMMAND_HISTORY.length - 1) {
          historyIndex++;
          this.value = COMMAND_HISTORY[historyIndex] || '';
        } else {
          historyIndex = COMMAND_HISTORY.length;
          this.value = '';
        }
      } else {
        if (window.SoundEngine) window.SoundEngine.playKeyStroke();
      }
    });

    // Quick Command Buttons
    quickCmdBtns.forEach(btn => {
      btn.addEventListener('click', function () {
        const cmd = this.dataset.cmd;
        if (cmd) {
          handleCommand(cmd);
          if (terminalInput) terminalInput.focus();
        }
      });
    });
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', setupTerminal);
  } else {
    setupTerminal();
  }
})();
