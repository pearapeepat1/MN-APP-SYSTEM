// Utility to toggle screens
function goTo(screenId) {
    document.querySelectorAll('.screen').forEach(el => el.classList.add('hidden'));
    const target = document.getElementById(screenId);
    if(target) {
        target.classList.remove('hidden');
        // Small pop animation effect
        target.classList.add('scale-95', 'opacity-0');
        setTimeout(() => {
            target.style.transition = 'all 0.2s ease-out';
            target.classList.remove('scale-95', 'opacity-0');
        }, 10);
    }
}

// Utility to toggle modals
function showModal(modalId) {
    const modal = document.getElementById(modalId);
    if (modal) {
        modal.classList.remove('hidden');
        
        // Auto-focus input if it's a scan modal
        if (modalId === 'modal-scan') {
            setTimeout(() => {
                const input = document.getElementById('scan-input');
                if(input) input.focus();
            }, 100);
        } else if (modalId === 'modal-scan-close') {
            setTimeout(() => {
                const input = document.getElementById('scan-close-input');
                if(input) input.focus();
            }, 100);
        }
    }
}

function closeModal(modalId) {
    const modal = document.getElementById(modalId);
    if (modal) {
        modal.classList.add('hidden');
    }
}

// Maintenance Process Logic
let isStarted = false;
let testTimer = null;
let secondsUsed = 0;

function submitScan() {    
    closeModal('modal-scan');
    goTo('screen-menu');
    
    // Start Time Tracking
    if (!isStarted) {
        isStarted = true;
        startTimer();
    }
}

function startTimer() {
    if (testTimer) clearInterval(testTimer);
    testTimer = setInterval(() => {
        secondsUsed++;
        
        const h = String(Math.floor(secondsUsed / 3600)).padStart(2, '0');
        const m = String(Math.floor((secondsUsed % 3600) / 60)).padStart(2, '0');
        const s = String(secondsUsed % 60).padStart(2, '0');
        
        const timeEl = document.getElementById('used-time');
        if(timeEl) timeEl.innerText = `${h}:${m}:${s}`;
        
    }, 1000);
}

function finishJob() {
    const OPID = document.getElementById('scan-close-input')?.value || 'Unknown OP';
    alert(`Job successfully closed by Operator!\nOperator ID: ${OPID}\nData sent to Python (FastAPI) Backend.\nMTTR metrics will be updated.`);
    
    // Reset App to Start Page
    clearInterval(testTimer);
    secondsUsed = 0;
    isStarted = false;
    document.getElementById('used-time').innerText = "00:00:00";
    document.getElementById('scan-input').value = "";
    document.getElementById('scan-close-input').value = "";
    
    closeModal('modal-scan-close');
    goTo('screen-menu'); // Keep menu behind
    showModal('modal-scan'); // Ask next tech to scan
}

// Full Screen Selection logic for Tablet
let currentSelectField = '';

function openSelect(title, options) {
    currentSelectField = title;
    
    document.getElementById('select-title').innerText = `SELECT ${title}`;
    
    const container = document.getElementById('select-options');
    container.innerHTML = ''; // clear old
    
    options.forEach((opt, index) => {
        const btn = document.createElement('button');
        btn.className = "bg-slate-800 text-white p-10 rounded-[2rem] text-left text-4xl font-bold shadow-lg active:bg-blue-900 border-[6px] border-slate-600 active:border-blue-500 transition-all w-full flex items-center justify-between";
        btn.innerHTML = `
            <span class="leading-tight">${opt}</span>
            <div class="bg-slate-700 w-16 h-16 rounded-full flex items-center justify-center shrink-0 ml-6">
                 <i class="fa-solid fa-check text-slate-400 text-3xl"></i>
            </div>
        `;
        btn.onclick = () => selectOption(opt);
        
        // Stagger entrance animation
        btn.style.opacity = '0';
        btn.style.transform = 'translateY(20px)';
        container.appendChild(btn);
        
        setTimeout(() => {
            btn.style.transition = 'all 0.2s ease-out';
            btn.style.opacity = '1';
            btn.style.transform = 'translateY(0)';
        }, index * 50); // cascading load effect
    });
    
    showModal('modal-select');
}

function selectOption(value) {
    if(currentSelectField === 'JOB TYPE') {
        updateField('val-job-type', value);
    } else if (currentSelectField === 'PROBLEM CONDITION') {
        updateField('val-problem-condition', value);
    } else if (currentSelectField === 'INSPECTION METHOD') {
        updateField('val-inspection', value);
    } else if (currentSelectField === 'TROUBLESHOOTING') {
        updateField('val-action', value);
    }
    closeModal('modal-select');
}

function updateField(id, value) {
    const el = document.getElementById(id);
    if(el) {
        el.innerText = value;
        el.classList.remove('text-slate-400', 'font-medium');
        el.classList.add('text-slate-900', 'font-black'); // make selected text super bold
    }
}

// Manage Man Action Mocks
function addMan() {
    alert("Scan new employee card to add to this maintenance session...");
}

function removeMan() {
    alert("Removed the selected employee (002 - Jane Smith) from session.");
}

// Initialization on load
window.addEventListener('DOMContentLoaded', () => {
    // Hide all screens
    document.querySelectorAll('.screen').forEach(el => el.classList.add('hidden'));
    
    // Show behind-the-scenes menu screen
    document.getElementById('screen-menu').classList.remove('hidden');
    
    // Popup the Initial Scan Modal to acknowledge the request
    showModal('modal-scan');
    
    // Keyboard listeners for mock RFID scanning
    document.getElementById('scan-input')?.addEventListener('keypress', function (e) {
        if (e.key === 'Enter') {
            submitScan();
        }
    });
    
    document.getElementById('scan-close-input')?.addEventListener('keypress', function (e) {
        if (e.key === 'Enter') {
            finishJob();
        }
    });
});
