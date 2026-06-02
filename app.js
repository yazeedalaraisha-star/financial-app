let coreStorage = {
    profile: { name: "المستخدم الذكي" },
    pet: { level: 1, xp: 0, lastSpinDate: "" },
    income: 0,
    totalExpenses: 0,
    remainingBudget: 0,
    isSalaryLocked: true,
    lastExpenseDate: "",
    activeCurrency: "JOD",
    categoriesCount: { general: 0, entertainment: 0, bills: 0 },
    unlockedBadges: [],
    clickCount: 0
};

const EXCHANGE_RATE = 1.41; // الثبات المحاسبي (1 دينار أردني = 1.41 دولار)

// تسجيل تطبيق الهاتف (PWA Service Worker) للعمل أوفلاين كلياً بالشاشة الكاملة
if ("serviceWorker" in navigator) {
    navigator.serviceWorker.register("sw.js").then(() => console.log("🚀 تم تفعيل وضع الأوفلاين بنجاح!"));
}

window.onload = function() {
    loadDataFromDevice();
    checkZeroExpenseDay();
    updateUI();
};

function saveDataToDevice() {
    localStorage.setItem("ultimateAAA_FinancialDataStore", JSON.stringify(coreStorage));
}

function loadDataFromDevice() {
    const saved = localStorage.getItem("ultimateAAA_FinancialDataStore");
    if (saved) {
        try {
            coreStorage = JSON.parse(saved);
            document.getElementById("currencySelector").value = coreStorage.activeCurrency || "JOD";
        } catch(e) { console.error("فشل قراءة الملف المحفوظ"); }
    }
}

// محرك الصوت الإلكتروني الأصيل (Web Audio API) لتوليد نغمات الـ 8-bit بدون تحميل ملفات
function playSynthSound(type) {
    try {
        const audioCtx = new (window.AudioContext || window.webkitAudioContext)();
        const oscillator = audioCtx.createOscillator();
        const gainNode = audioCtx.createGain();
        
        oscillator.connect(gainNode);
        gainNode.connect(audioCtx.destination);
        
        if (type === "success") {
            oscillator.type = "sine";
            oscillator.frequency.setValueAtTime(300, audioCtx.currentTime);
            oscillator.frequency.exponentialRampToValueAtTime(800, audioCtx.currentTime + 0.3);
            gainNode.gain.setValueAtTime(0.15, audioCtx.currentTime);
            gainNode.gain.linearRampToValueAtTime(0, audioCtx.currentTime + 0.3);
            oscillator.start(); oscillator.stop(audioCtx.currentTime + 0.3);
        } else if (type === "expense") {
            oscillator.type = "triangle";
            oscillator.frequency.setValueAtTime(250, audioCtx.currentTime);
            oscillator.frequency.linearRampToValueAtTime(100, audioCtx.currentTime + 0.4);
            gainNode.gain.setValueAtTime(0.2, audioCtx.currentTime);
            gainNode.gain.linearRampToValueAtTime(0, audioCtx.currentTime + 0.4);
            oscillator.start(); oscillator.stop(audioCtx.currentTime + 0.4);
        } else if (type === "badge") {
            oscillator.type = "square";
            oscillator.frequency.setValueAtTime(440, audioCtx.currentTime);
            oscillator.frequency.setValueAtTime(554, audioCtx.currentTime + 0.1);
            oscillator.frequency.setValueAtTime(659, audioCtx.currentTime + 0.2);
            oscillator.frequency.setValueAtTime(880, audioCtx.currentTime + 0.3);
            gainNode.gain.setValueAtTime(0.1, audioCtx.currentTime);
            gainNode.gain.linearRampToValueAtTime(0, audioCtx.currentTime + 0.5);
            oscillator.start(); oscillator.stop(audioCtx.currentTime + 0.5);
        }
    } catch (e) { console.log("المتصفح يقيد الصوت قبل التفاعل الأول"); }
}

function triggerHaptic(pattern) {
    if (navigator.vibrate) navigator.vibrate(pattern);
}

// نظام صندوق الأسرار والرموز المخفية (عند النقر 5 مرات على ليفل الرفيق)
function handleSecretClick() {
    coreStorage.clickCount++;
    triggerHaptic(40);
    
    if (coreStorage.clickCount >= 5) {
        coreStorage.clickCount = 0;
        const cheat = prompt("💻 تم فتح صندوق الأسرار العميقة للتطبيق!\nأدخل كود الشفرة السرية لتعديل الواقع المالي:");
        
        if (cheat && cheat.toUpperCase() === "RICHMAN") {
            coreStorage.income += 1000;
            coreStorage.remainingBudget += 1000;
            playSynthSound("badge");
            triggerHaptic([200, 100, 200, 100, 300]);
            saveDataToDevice(); updateUI();
            showSmartToast("👑 تم تفعيل شفرة الأثرياء! تم ضخ 1000 دينار مجانية لمحفظتك.");
        } else if (cheat && cheat.toUpperCase() === "LEVELMAX") {
            coreStorage.pet.level = 99;
            coreStorage.pet.xp = 0;
            playSynthSound("badge");
            saveDataToDevice(); updateUI();
            showSmartToast("⚡ شفرة القوة المطلقة! ارتقى رفيقك المالي فوراً للمستوى 99.");
        } else {
            showSmartToast("❌ شفرة خاطئة! لم يتغير شيء.");
        }
    }
}

function formatCurrencyValue(amountInJOD) {
    if (coreStorage.activeCurrency === "USD") return (amountInJOD * EXCHANGE_RATE).toFixed(2);
    return amountInJOD.toFixed(2);
}

function handleCurrencyChange() {
    triggerHaptic(30);
    coreStorage.activeCurrency = document.getElementById("currencySelector").value;
    document.querySelectorAll(".currency-label").forEach(el => el.innerText = coreStorage.activeCurrency);
    saveDataToDevice(); updateUI();
}

function updateUI() {
    document.getElementById("totalIncome").innerText = formatCurrencyValue(coreStorage.income);
    document.getElementById("totalExpenses").innerText = formatCurrencyValue(coreStorage.totalExpenses);
    document.getElementById("remainingBudget").innerText = formatCurrencyValue(coreStorage.remainingBudget);
    document.getElementById("petLevel").innerText = coreStorage.pet.level;
    document.getElementById("petXP").innerText = coreStorage.pet.xp;

    const forecastElement = document.getElementById("forecastStatus");
    const forecastText = calculateSpendingForecast();
    forecastElement.innerText = forecastText;

    updateDynamicChart();
    runHeuristicPatternAnalyzer();
    evaluateAchievementsAndBadges();
}

function calculateSpendingForecast() {
    if (coreStorage.totalExpenses === 0) return "مستقر وآمن 🛡️";
    const daysPassed = new Date().getDate();
    const averageDailyBurn = coreStorage.totalExpenses / daysPassed;
    const estimatedDaysLeft = coreStorage.remainingBudget / averageDailyBurn;
    if (estimatedDaysLeft < 5 && coreStorage.remainingBudget > 0) return `🚨 خطير: قد ينفد الرصيد خلال ${Math.round(estimatedDaysLeft)} أيام!`;
    return `آمن ✅ (يكفي لحوالي ${Math.round(estimatedDaysLeft)} يوم)`;
}

function updateDynamicChart() {
    const totalPool = coreStorage.income;
    const chartStroke = document.getElementById("chartExpenseStroke");
    const percentText = document.getElementById("chartPercentageValue");
    if (totalPool <= 0) { chartStroke.setAttribute("stroke-dasharray", "0, 100"); percentText.innerText = "0"; return; }
    const expensePercentage = Math.min(Math.round((coreStorage.totalExpenses / totalPool) * 100), 100);
    percentText.innerText = expensePercentage;
    chartStroke.setAttribute("stroke-dasharray", `${expensePercentage}, 100`);
}

function runHeuristicPatternAnalyzer() {
    const advisorBox = document.getElementById("aiAdvisorBox");
    const advisorText = document.getElementById("aiAdvisorText");
    if (coreStorage.categoriesCount.entertainment >= 2) {
        advisorBox.classList.remove("hidden");
        advisorText.innerText = `⚠️ رصد نمط استهلاك مكرر: لقد سجلت ${coreStorage.categoriesCount.entertainment} عمليات تحت بند "ترفيه ومطاعم" مؤخراً. ينصح بالطهي المنزلي!`;
    } else { advisorBox.classList.add("hidden"); }
}

function evaluateAchievementsAndBadges() {
    if (coreStorage.income > 0 && (coreStorage.totalExpenses / coreStorage.income) <= 0.65) unlockBadgeAction("badge_shield");
    if (coreStorage.pet.level >= 3) unlockBadgeAction("badge_millionaire");
}

function unlockBadgeAction(badgeId) {
    if (!coreStorage.unlockedBadges.includes(badgeId)) {
        coreStorage.unlockedBadges.push(badgeId);
        const el = document.getElementById(badgeId);
        if (el) { el.classList.remove("locked"); el.classList.add("unlocked"); }
        playSynthSound("badge");
        triggerHaptic([100, 50, 100, 50, 300]);
        showSmartToast(`🏆 إنجاز أسطوري: تم فتح وسام مالي جديد بنجاح!`);
        saveDataToDevice();
    } else {
        const el = document.getElementById(badgeId);
        if (el) { el.classList.remove("locked"); el.classList.add("unlocked"); }
    }
}

function addTransaction() {
    const type = document.getElementById("txType").value;
    const category = document.getElementById("txCategory").value;
    let inputAmount = parseFloat(document.getElementById("txAmount").value);
    const todayStr = new Date().toDateString();

    if (isNaN(inputAmount) || inputAmount <= 0) { showSmartToast("❌ الرجاء إدخال مبلغ صحيح!"); return; }

    if (coreStorage.activeCurrency === "USD") inputAmount = inputAmount / EXCHANGE_RATE;

    if (type === "income") {
        coreStorage.income += inputAmount;
        coreStorage.remainingBudget += inputAmount;
        playSynthSound("success"); triggerHaptic(60);
        showSmartToast("💰 تم ضخ وتغذية المحفظة بالدخل بنجاح.");
    } else {
        coreStorage.totalExpenses += inputAmount;
        coreStorage.remainingBudget -= inputAmount;
        coreStorage.lastExpenseDate = todayStr;
        if (coreStorage.categoriesCount[category] !== undefined) coreStorage.categoriesCount[category]++;
        coreStorage.pet.xp += 15;
        playSynthSound("expense"); triggerHaptic(120);
        checkPetLevelUpLogic();
    }
    saveDataToDevice(); checkZeroExpenseDay(); updateUI();
    document.getElementById("txAmount").value = "";
}

function checkPetLevelUpLogic() {
    if (coreStorage.pet.xp >= 100) {
        coreStorage.pet.level += 1;
        coreStorage.pet.xp -= 100;
        playSynthSound("badge");
        showSmartToast(`🎉 مبروك! ترقى رفيقك المالي إلى ليفل ${coreStorage.pet.level}!`);
    }
}

function checkZeroExpenseDay() {
    const todayStr = new Date().toDateString();
    const zeroExpenseCard = document.getElementById("zeroExpenseCard");[cite: 1]
    if (coreStorage.lastExpenseDate !== todayStr && coreStorage.totalExpenses > 0) {
        zeroExpenseCard.style.display = "block";[cite: 1]
        document.getElementById("wheelContainer").style.display = "block";
    } else { zeroExpenseCard.style.display = "none"; }[cite: 1]
}

function spinBonusWheel() {
    const todayStr = new Date().toDateString();
    if (coreStorage.pet.lastSpinDate === todayStr) { showSmartToast("🔒 لقد استخدمت اللفة المتاحة لك اليوم مسبقاً!"); return; }
    const wheel = document.getElementById("wheelGraphic");
    const randomDeg = Math.floor(Math.random() * 360) + 1440;
    wheel.style.transform = `rotate(${randomDeg}deg)`;
    document.getElementById("spinWheelBtn").disabled = true;
    let interval = setInterval(() => { triggerHaptic(20); }, 150);

    setTimeout(() => {
        clearInterval(interval);
        const xpGained = Math.floor(Math.random() * 40) + 25;
        coreStorage.pet.xp += xpGained; coreStorage.pet.lastSpinDate = todayStr;
        checkPetLevelUpLogic(); saveDataToDevice(); updateUI();
        document.getElementById("spinWheelBtn").disabled = false;
        showSmartToast(`🎁 رائع جداً! نلت +${xpGained} نقطة خبرة لرفيقك المالي.`);
    }, 3000);
}

function showSmartToast(message) {
    const toast = document.getElementById("smartToast");[cite: 1]
    toast.innerText = message; toast.classList.add("show");
    setTimeout(() => { toast.classList.remove("show"); }, 4000);
}

function exportBackupData() {
    const jsonString = btoa(unescape(encodeURIComponent(JSON.stringify(coreStorage))));
    document.getElementById("backupArea").value = jsonString;
    showSmartToast("📋 تم إنشاء كود نقل التقدم بنجاح بالصندوق أدناه!");[cite: 1]
}

function importBackupData() {
    const backupCode = document.getElementById("backupArea").value.trim();
    if (!backupCode) { showSmartToast("❌ الرجاء لصق كود المزامنة الصحيح!"); return; }
    try {
        const decodedString = decodeURIComponent(escape(atob(backupCode)));
        const parsed = JSON.parse(decodedString);[cite: 1]
        if (parsed.pet && parsed.income !== undefined) { coreStorage = parsed; saveDataToDevice();[cite: 1] location.reload(); }
        else { showSmartToast("🚨 الكود الملصق غير مطابِق!"); }
    } catch(e) { showSmartToast("🚨 فشل المزامنة: الكود تالف!");[cite: 1] }
}