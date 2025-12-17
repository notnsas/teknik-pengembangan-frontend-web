// ============================================
// FRAUD DETECTION SYSTEM - MAIN SCRIPT
// ============================================

// DOM Elements
const amountSlider = document.getElementById('amount');
const amountValue = document.getElementById('amountValue');
const locationSelect = document.getElementById('location');
const transactionTypeSelect = document.getElementById('transaction-type');
const timeSelect = document.getElementById('time');
const detectBtn = document.getElementById('detectBtn');
const statusIcon = document.getElementById('statusIcon');
const statusText = document.getElementById('statusText');
const statusDetails = document.getElementById('statusDetails');
const confidenceValue = document.getElementById('confidenceValue');
const meterFill = document.getElementById('meterFill');
const riskList = document.getElementById('riskList');
const recommendation = document.getElementById('recommendation');
const historyContainer = document.getElementById('historyContainer');
const noHistory = document.getElementById('noHistory');
const safeCountElement = document.getElementById('safeCount');
const suspiciousCountElement = document.getElementById('suspiciousCount');
const fraudCountElement = document.getElementById('fraudCount');
const totalCountElement = document.getElementById('totalCount');
const exportBtn = document.getElementById('exportBtn');
const themeToggle = document.getElementById('themeToggle');
const filterButtons = document.querySelectorAll('.filter-btn');
const quickSafeBtn = document.getElementById('quickSafe');
const quickSuspiciousBtn = document.getElementById('quickSuspicious');
const helpModal = document.getElementById('helpModal');
const closeHelpModal = document.getElementById('closeHelpModal');

// Statistics
const detectionStats = {
    safe: 0,
    suspicious: 0,
    fraud: 0,
    total: 0
};

// User preferences
let userPreferences = {
    homeLocation: "jakarta",
    theme: "dark",
    notifications: true,
    sound: false
};

// Sample transaction history
const sampleHistory = [
    { location: "jakarta", amount: 1500000, type: "payment", time: "normal", status: "safe", fraudScore: 15, timestamp: "10:30 • 15 Nov 2023" },
    { location: "newyork", amount: 75000000, type: "transfer", time: "night", status: "fraud", fraudScore: 85, timestamp: "02:15 • 14 Nov 2023" },
    { location: "bandung", amount: 5000000, type: "purchase", time: "normal", status: "safe", fraudScore: 20, timestamp: "14:45 • 13 Nov 2023" },
    { location: "singapore", amount: 35000000, type: "withdrawal", time: "evening", status: "warning", fraudScore: 65, timestamp: "20:30 • 12 Nov 2023" },
    { location: "tokyo", amount: 120000000, type: "transfer", time: "night", status: "fraud", fraudScore: 90, timestamp: "03:20 • 11 Nov 2023" }
];

// ============================================
// INITIALIZATION FUNCTIONS
// ============================================

// Initialize the application
function initApp() {
    loadUserPreferences();
    initEventListeners();
    updateAmountDisplay();
    initHistory();
    updateStatsDisplay();
    
    // Show welcome message
    setTimeout(() => {
        showNotification("Selamat datang di FraudShield!", "Sistem siap digunakan.", "info");
    }, 1000);
}

// Load user preferences from localStorage
function loadUserPreferences() {
    const savedPrefs = localStorage.getItem('fraudShieldPrefs');
    if (savedPrefs) {
        userPreferences = JSON.parse(savedPrefs);
        
        // Apply theme
        if (userPreferences.theme === "light") {
            document.body.classList.add('light-theme');
            themeToggle.innerHTML = '<i class="fas fa-sun"></i>';
        }
        
        // Set home location
        const homeLocationOption = document.querySelector(`#location option[value="${userPreferences.homeLocation}"]`);
        if (homeLocationOption) {
            homeLocationOption.selected = true;
        }
    }
}

// Save user preferences to localStorage
function saveUserPreferences() {
    localStorage.setItem('fraudShieldPrefs', JSON.stringify(userPreferences));
}

// ============================================
// EVENT LISTENERS
// ============================================

// Initialize all event listeners
function initEventListeners() {
    // Amount slider
    amountSlider.addEventListener('input', updateAmountDisplay);
    
    // Detect button
    detectBtn.addEventListener('click', analyzeTransaction);
    
    // Export button
    exportBtn.addEventListener('click', exportHistory);
    
    // Theme toggle
    themeToggle.addEventListener('click', toggleTheme);
    
    // Filter buttons
    filterButtons.forEach(btn => {
        btn.addEventListener('click', () => filterHistory(btn.dataset.filter));
    });
    
    // Quick action buttons
    quickSafeBtn.addEventListener('click', () => setQuickTransaction('safe'));
    quickSuspiciousBtn.addEventListener('click', () => setQuickTransaction('suspicious'));
    
    // Help modal
    document.addEventListener('keydown', (e) => {
        if (e.key === 'Escape' && helpModal.classList.contains('active')) {
            closeModal();
        }
        if (e.key === 'F1') {
            e.preventDefault();
            openHelpModal();
        }
    });
    
    window.addEventListener('click', (e) => {
        if (e.target === helpModal) {
            closeModal();
        }
    });
    
    closeHelpModal.addEventListener('click', closeModal);
}

// Update amount display when slider changes
function updateAmountDisplay() {
    const amount = parseInt(amountSlider.value);
    amountValue.textContent = formatRupiah(amount);
}

// Toggle theme between dark and light
function toggleTheme() {
    document.body.classList.toggle('light-theme');
    
    if (document.body.classList.contains('light-theme')) {
        themeToggle.innerHTML = '<i class="fas fa-sun"></i>';
        userPreferences.theme = "light";
        showNotification("Mode terang diaktifkan", "Tema berhasil diubah", "info");
    } else {
        themeToggle.innerHTML = '<i class="fas fa-moon"></i>';
        userPreferences.theme = "dark";
        showNotification("Mode gelap diaktifkan", "Tema berhasil diubah", "info");
    }
    
    saveUserPreferences();
}

// ============================================
// TRANSACTION ANALYSIS FUNCTIONS
// ============================================

// Main function to analyze transaction
function analyzeTransaction() {
    const location = locationSelect.value;
    const amount = parseInt(amountSlider.value);
    const transactionType = transactionTypeSelect.value;
    const time = timeSelect.value;
    
    // Show loading state
    showLoadingState();
    
    // Simulate analysis delay
    setTimeout(() => {
        const result = detectFraud(location, amount, transactionType, time);
        displayResult(result, location, amount, transactionType, time);
        addToHistory(location, amount, transactionType, time, result.status, result.fraudScore);
        updateStats(result.status);
        playSoundEffect(result.status);
        
        // Show notification
        const notificationMsg = result.status === "safe" 
            ? "Transaksi aman terdeteksi" 
            : result.status === "warning" 
                ? "Transaksi mencurigakan terdeteksi" 
                : "Kemungkinan penipuan terdeteksi!";
        
        showNotification("Analisis Selesai", notificationMsg, result.status);
        
    }, 1500);
}

// Set quick transaction for testing
function setQuickTransaction(type) {
    if (type === 'safe') {
        locationSelect.value = "jakarta";
        amountSlider.value = "2000000";
        transactionTypeSelect.value = "payment";
        timeSelect.value = "normal";
    } else {
        locationSelect.value = "newyork";
        amountSlider.value = "50000000";
        transactionTypeSelect.value = "transfer";
        timeSelect.value = "night";
    }
    
    updateAmountDisplay();
    showNotification("Transaksi contoh disetel", `Mode ${type === 'safe' ? 'aman' : 'mencurigakan'} diaktifkan`, "info");
}

// Show loading state
function showLoadingState() {
    statusIcon.innerHTML = '<i class="fas fa-spinner loading"></i>';
    statusText.textContent = "MENGANALISIS...";
    statusDetails.textContent = "Sedang menganalisis transaksi berdasarkan lokasi, jumlah, jenis, dan waktu transaksi...";
    confidenceValue.textContent = "0%";
    meterFill.style.width = "0%";
    riskList.innerHTML = '<li><i class="fas fa-spinner loading"></i> Menganalisis faktor risiko...</li>';
    recommendation.querySelector('p').textContent = "Menunggu hasil analisis...";
    
    // Disable button during analysis
    detectBtn.disabled = true;
    detectBtn.innerHTML = '<i class="fas fa-spinner loading"></i> Menganalisis...';
}

// Fraud detection algorithm
function detectFraud(location, amount, transactionType, time) {
    let fraudScore = 0;
    let riskFactors = [];
    
    // 1. Amount analysis
    if (amount > 75000000) {
        fraudScore += 40;
        riskFactors.push("Transaksi sangat besar (> Rp 75 juta)");
    } else if (amount > 30000000) {
        fraudScore += 25;
        riskFactors.push("Transaksi besar (> Rp 30 juta)");
    } else if (amount < 100000) {
        fraudScore -= 10;
        riskFactors.push("Transaksi kecil (< Rp 100 ribu)");
    }
    
    // 2. Location analysis
    if (location !== userPreferences.homeLocation) {
        fraudScore += 20;
        riskFactors.push(`Transaksi dari luar lokasi biasa (${getLocationName(userPreferences.homeLocation)} → ${getLocationName(location)})`);
        
        if (["newyork", "london", "tokyo"].includes(location)) {
            fraudScore += 15;
            riskFactors.push(`Lokasi berisiko tinggi (${getLocationName(location)})`);
        }
    }
    
    // 3. Transaction type analysis
    if (["transfer", "withdrawal"].includes(transactionType)) {
        fraudScore += 15;
        riskFactors.push(`Jenis transaksi berisiko (${getTransactionTypeName(transactionType)})`);
    }
    
    // 4. Time analysis
    if (time === "night") {
        fraudScore += 20;
        riskFactors.push("Transaksi dilakukan pada malam hari (22:00-06:00)");
    } else if (time === "weekend") {
        fraudScore += 10;
        riskFactors.push("Transaksi dilakukan di akhir pekan");
    }
    
    // 5. Combined risk factors
    if (location !== userPreferences.homeLocation && amount > 50000000) {
        fraudScore += 20;
        riskFactors.push("Kombinasi lokasi tidak biasa dengan transaksi sangat besar");
    }
    
    if (transactionType === "transfer" && time === "night") {
        fraudScore += 15;
        riskFactors.push("Kombinasi transfer dengan waktu malam hari");
    }
    
    // Limit score between 0-100
    fraudScore = Math.max(0, Math.min(fraudScore, 100));
    
    // Determine status
    let status, message, icon;
    
    if (fraudScore >= 70) {
        status = "fraud";
        message = "TRANSAKSI BERISIKO TINGGI";
        icon = "exclamation-triangle";
    } else if (fraudScore >= 40) {
        status = "warning";
        message = "TRANSAKSI MENDUGA";
        icon = "exclamation-circle";
    } else {
        status = "safe";
        message = "TRANSAKSI AMAN";
        icon = "check-circle";
    }
    
    return {
        status,
        fraudScore,
        riskFactors,
        message,
        icon
    };
}

// Display analysis result
function displayResult(result, location, amount, transactionType, time) {
    // Update UI
    statusIcon.innerHTML = `<i class="fas fa-${result.icon} ${result.status}"></i>`;
    statusIcon.className = `status-icon ${result.status}`;
    statusText.textContent = result.message;
    statusText.className = `status-text ${result.status}`;
    
    // Update details
    statusDetails.innerHTML = `
        <strong>Detail Transaksi:</strong><br>
        • Lokasi: ${getLocationName(location)}<br>
        • Jumlah: Rp ${formatRupiah(amount)}<br>
        • Jenis: ${getTransactionTypeName(transactionType)}<br>
        • Waktu: ${getTimeName(time)}<br>
        • Skor Risiko: <strong>${result.fraudScore}%</strong>
    `;
    
    // Update confidence meter
    const confidence = 100 - result.fraudScore;
    confidenceValue.textContent = `${confidence}%`;
    meterFill.style.width = `${confidence}%`;
    
    // Update risk factors
    riskList.innerHTML = result.riskFactors.map(factor => 
        `<li><i class="fas fa-exclamation-circle"></i> ${factor}</li>`
    ).join('');
    
    // Update recommendation
    const recommendationText = getRecommendation(result.status, result.fraudScore);
    recommendation.querySelector('p').textContent = recommendationText;
    
    // Re-enable button
    detectBtn.disabled = false;
    detectBtn.innerHTML = '<i class="fas fa-radar"></i> Analisis Transaksi';
}

// ============================================
// HISTORY FUNCTIONS
// ============================================

// Initialize history with sample data
function initHistory() {
    sampleHistory.forEach(item => {
        addHistoryCard(item);
        updateStats(item.status);
    });
    updateNoHistoryVisibility();
}

// Add transaction to history
function addToHistory(location, amount, transactionType, time, status, fraudScore) {
    const historyItem = {
        location,
        amount,
        type: transactionType,
        time,
        status,
        fraudScore,
        timestamp: getCurrentTimestamp()
    };
    
    addHistoryCard(historyItem);
    updateNoHistoryVisibility();
}

// Add history card to DOM
function addHistoryCard(item) {
    const card = document.createElement('div');
    card.className = `history-card ${item.status}`;
    card.dataset.status = item.status;
    
    card.innerHTML = `
        <div class="history-header">
            <div class="history-location">
                <i class="fas fa-map-marker-alt"></i> ${getLocationName(item.location)}
            </div>
            <div class="history-time">${item.timestamp}</div>
        </div>
        <div class="history-amount">Rp ${formatRupiah(item.amount)}</div>
        <div class="history-details">
            <div class="history-type">
                <i class="fas fa-credit-card"></i> ${getTransactionTypeName(item.type)}
            </div>
            <div class="history-time">
                <i class="fas fa-clock"></i> ${getTimeName(item.time)}
            </div>
        </div>
        <div class="history-footer">
            <div class="history-status ${item.status}">
                <i class="fas fa-${getStatusIcon(item.status)}"></i>
                ${getStatusText(item.status)}
            </div>
            <div class="history-confidence">${item.fraudScore}% risiko</div>
        </div>
    `;
    
    historyContainer.prepend(card);
}

// Filter history by status
function filterHistory(status) {
    // Update active button
    filterButtons.forEach(btn => {
        btn.classList.toggle('active', btn.dataset.filter === status);
    });
    
    // Show/hide cards
    const cards = historyContainer.querySelectorAll('.history-card');
    let visibleCount = 0;
    
    cards.forEach(card => {
        if (status === 'all' || card.dataset.status === status) {
            card.style.display = 'flex';
            visibleCount++;
        } else {
            card.style.display = 'none';
        }
    });
    
    // Show/hide no history message
    noHistory.style.display = visibleCount === 0 ? 'flex' : 'none';
}

// Update no history visibility
function updateNoHistoryVisibility() {
    const hasHistory = historyContainer.children.length > 0;
    noHistory.style.display = hasHistory ? 'none' : 'flex';
}

// Export history to CSV
function exportHistory() {
    const cards = historyContainer.querySelectorAll('.history-card');
    if (cards.length === 0) {
        showNotification("Tidak ada data", "Belum ada riwayat untuk diekspor", "warning");
        return;
    }
    
    let csvContent = "Lokasi,Jumlah,Jenis,Waktu,Status,Risiko,Timestamp\n";
    
    cards.forEach(card => {
        const location = card.querySelector('.history-location').textContent.trim();
        const amount = card.querySelector('.history-amount').textContent.replace('Rp ', '').replace(/\./g, '');
        const type = card.querySelector('.history-type').textContent.trim();
        const time = card.querySelector('.history-time').textContent.trim();
        const status = card.querySelector('.history-status').textContent.trim();
        const risk = card.querySelector('.history-confidence').textContent.replace('% risiko', '');
        const timestamp = card.querySelector('.history-time').textContent.trim();
        
        csvContent += `"${location}","${amount}","${type}","${time}","${status}","${risk}","${timestamp}"\n`;
    });
    
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `fraudshield_history_${new Date().toISOString().slice(0,10)}.csv`;
    link.click();
    
    URL.revokeObjectURL(url);
    showNotification("Ekspor berhasil", "Riwayat telah diekspor ke CSV", "success");
}

// ============================================
// STATISTICS FUNCTIONS
// ============================================

// Update statistics
function updateStats(status) {
    detectionStats.total++;
    
    switch(status) {
        case "safe":
            detectionStats.safe++;
            break;
        case "warning":
            detectionStats.suspicious++;
            break;
        case "fraud":
            detectionStats.fraud++;
            break;
    }
    
    updateStatsDisplay();
}

// Update statistics display
function updateStatsDisplay() {
    safeCountElement.textContent = detectionStats.safe;
    suspiciousCountElement.textContent = detectionStats.suspicious;
    fraudCountElement.textContent = detectionStats.fraud;
    totalCountElement.textContent = detectionStats.total;
}

// ============================================
// HELPER FUNCTIONS
// ============================================

// Format number to Rupiah
function formatRupiah(amount) {
    return new Intl.NumberFormat('id-ID').format(amount);
}

// Get location name from value
function getLocationName(locationValue) {
    const locations = {
        "jakarta": "Jakarta, ID",
        "bandung": "Bandung, ID",
        "surabaya": "Surabaya, ID",
        "bali": "Bali, ID",
        "singapore": "Singapura",
        "kualalumpur": "Kuala Lumpur, MY",
        "bangkok": "Bangkok, TH",
        "tokyo": "Tokyo, JP",
        "newyork": "New York, US",
        "london": "London, UK",
        "sydney": "Sydney, AU",
        "other": "Lokasi Lain"
    };
    
    return locations[locationValue] || "Lokasi Tidak Dikenal";
}

// Get transaction type name
function getTransactionTypeName(typeValue) {
    const types = {
        "transfer": "Transfer Bank",
        "payment": "Pembayaran Online",
        "withdrawal": "Penarikan Tunai",
        "purchase": "Pembelian Retail",
        "deposit": "Deposit"
    };
    
    return types[typeValue] || "Jenis Transaksi Tidak Dikenal";
}

// Get time name from value
function getTimeName(timeValue) {
    const times = {
        "normal": "Waktu Normal",
        "evening": "Sore (18:00-22:00)",
        "night": "Malam (22:00-06:00)",
        "weekend": "Akhir Pekan"
    };
    
    return times[timeValue] || "Waktu Tidak Dikenal";
}

// Get status icon
function getStatusIcon(status) {
    const icons = {
        "fraud": "exclamation-triangle",
        "warning": "exclamation-circle",
        "safe": "check-circle"
    };
    
    return icons[status] || "question-circle";
}

// Get status text
function getStatusText(status) {
    const texts = {
        "fraud": "PENIPUAN",
        "warning": "MENDUGA",
        "safe": "AMAN"
    };
    
    return texts[status] || "TIDAK DIKENAL";
}

// Get recommendation based on status
function getRecommendation(status, fraudScore) {
    switch(status) {
        case "fraud":
            return `Transaksi ini memiliki risiko penipuan yang sangat tinggi (${fraudScore}%). Disarankan untuk MEMBLOKIR transaksi dan segera menghubungi bank Anda.`;
        case "warning":
            return `Transaksi ini menunjukkan tanda-tanda mencurigakan (${fraudScore}%). Verifikasi dengan penerima sebelum melanjutkan dan pantau aktivitas akun Anda.`;
        case "safe":
            return `Transaksi ini tampak aman (${fraudScore}% risiko). Anda dapat melanjutkan dengan tetap waspada terhadap aktivitas yang tidak biasa.`;
        default:
            return "Tidak ada rekomendasi tersedia.";
    }
}

// Get current timestamp
function getCurrentTimestamp() {
    const now = new Date();
    const time = now.toLocaleTimeString('id-ID', { 
        hour: '2-digit', 
        minute: '2-digit',
        hour12: false 
    });
    const date = now.toLocaleDateString('id-ID', {
        day: '2-digit',
        month: 'short',
        year: 'numeric'
    });
    return `${time} • ${date}`;
}

// Show notification
function showNotification(title, message, type = "info") {
    // Create notification element
    const notification = document.createElement('div');
    notification.className = `notification ${type}`;
    
    // Set icon based on type
    let icon = "info-circle";
    if (type === "success") icon = "check-circle";
    if (type === "warning") icon = "exclamation-triangle";
    if (type === "fraud") icon = "exclamation-circle";
    
    notification.innerHTML = `
        <div class="notification-icon">
            <i class="fas fa-${icon}"></i>
        </div>
        <div class="notification-content">
            <div class="notification-title">${title}</div>
            <div class="notification-message">${message}</div>
        </div>
        <button class="notification-close">
            <i class="fas fa-times"></i>
        </button>
    `;
    
    // Add to document
    document.body.appendChild(notification);
    
    // Add close functionality
    notification.querySelector('.notification-close').addEventListener('click', () => {
        notification.remove();
    });
    
    // Auto remove after 5 seconds
    setTimeout(() => {
        if (notification.parentNode) {
            notification.remove();
        }
    }, 5000);
    
    // Add notification styles if not already added
    if (!document.getElementById('notification-styles')) {
        const style = document.createElement('style');
        style.id = 'notification-styles';
        style.textContent = `
            .notification {
                position: fixed;
                top: 20px;
                right: 20px;
                background: var(--secondary);
                border-left: 4px solid var(--warning);
                border-radius: 8px;
                padding: 15px;
                display: flex;
                align-items: center;
                gap: 15px;
                box-shadow: var(--box-shadow);
                z-index: 9999;
                max-width: 350px;
                animation: slideInRight 0.3s ease;
            }
            
            .notification.success {
                border-left-color: var(--safe);
            }
            
            .notification.warning, .notification.fraud {
                border-left-color: var(--accent);
            }
            
            .notification-icon {
                font-size: 1.5rem;
                color: var(--warning);
            }
            
            .notification.success .notification-icon {
                color: var(--safe);
            }
            
            .notification.warning .notification-icon,
            .notification.fraud .notification-icon {
                color: var(--accent);
            }
            
            .notification-content {
                flex: 1;
            }
            
            .notification-title {
                font-weight: 600;
                margin-bottom: 5px;
                color: var(--light);
            }
            
            .notification-message {
                font-size: 0.9rem;
                color: var(--gray);
            }
            
            .notification-close {
                background: none;
                border: none;
                color: var(--gray);
                cursor: pointer;
                font-size: 1rem;
                padding: 5px;
            }
            
            @keyframes slideInRight {
                from { transform: translateX(100%); opacity: 0; }
                to { transform: translateX(0); opacity: 1; }
            }
        `;
        document.head.appendChild(style);
    }
}

// Play sound effect based on status
function playSoundEffect(status) {
    if (!userPreferences.sound) return;
    
    // This is a placeholder for sound effects
    // In a real application, you would load and play audio files
    console.log(`Playing sound for status: ${status}`);
}

// Open help modal
function openHelpModal() {
    helpModal.classList.add('active');
}

// Close modal
function closeModal() {
    helpModal.classList.remove('active');
}

// ============================================
// INITIALIZE APPLICATION
// ============================================

// Initialize when DOM is loaded
document.addEventListener('DOMContentLoaded', initApp);

// Add keyboard shortcuts
document.addEventListener('keydown', (e) => {
    // Ctrl+Enter to analyze
    if (e.ctrlKey && e.key === 'Enter') {
        e.preventDefault();
        analyzeTransaction();
    }
    
    // Ctrl+E to export
    if (e.ctrlKey && e.key === 'e') {
        e.preventDefault();
        exportHistory();
    }
    
    // Ctrl+T to toggle theme
    if (e.ctrlKey && e.key === 't') {
        e.preventDefault();
        toggleTheme();
    }

    
});