document.addEventListener('DOMContentLoaded', () => {
    const dobInput = document.getElementById('dob');
    const resultsDiv = document.getElementById('results');
    const yearsEl = document.getElementById('years');
    const monthsEl = document.getElementById('months');
    const daysEl = document.getElementById('days');
    const totalSecondsEl = document.getElementById('total-seconds');
    
    // Set max date to today in the local timezone
    const today = new Date();
    const tzOffset = today.getTimezoneOffset() * 60000; // offset in milliseconds
    const localISOTime = (new Date(Date.now() - tzOffset)).toISOString().slice(0, -1);
    const formattedToday = localISOTime.split('T')[0];
    dobInput.max = formattedToday;

    let intervalId;

    function calculateAge(birthDate) {
        const now = new Date();
        
        let years = now.getFullYear() - birthDate.getFullYear();
        let months = now.getMonth() - birthDate.getMonth();
        let days = now.getDate() - birthDate.getDate();

        if (days < 0) {
            months--;
            // Get days in previous month
            const previousMonth = new Date(now.getFullYear(), now.getMonth(), 0);
            days += previousMonth.getDate();
        }

        if (months < 0) {
            years--;
            months += 12;
        }

        return { years, months, days };
    }

    function updateLiveCounter(birthDate) {
        const now = new Date();
        const diffInSeconds = Math.floor((now - birthDate) / 1000);
        totalSecondsEl.textContent = diffInSeconds.toLocaleString();
    }

    function animateValue(obj, start, end, duration) {
        let startTimestamp = null;
        const step = (timestamp) => {
            if (!startTimestamp) startTimestamp = timestamp;
            const progress = Math.min((timestamp - startTimestamp) / duration, 1);
            // Easing function: easeOutQuart
            const easeProgress = 1 - Math.pow(1 - progress, 4);
            const currentValue = Math.floor(easeProgress * (end - start) + start);
            obj.innerHTML = currentValue;
            if (progress < 1) {
                window.requestAnimationFrame(step);
            }
        };
        window.requestAnimationFrame(step);
    }

    dobInput.addEventListener('change', (e) => {
        if (!e.target.value) {
            resultsDiv.classList.add('hidden');
            setTimeout(() => {
                resultsDiv.style.display = 'none';
            }, 500);
            clearInterval(intervalId);
            return;
        }

        // Handle date properly without timezone shift
        const [year, month, day] = e.target.value.split('-');
        const birthDate = new Date(year, month - 1, day);
        
        if (birthDate > new Date()) return;

        const age = calculateAge(birthDate);

        // Show results with animation
        resultsDiv.style.display = 'flex';
        // Force reflow
        void resultsDiv.offsetWidth;
        resultsDiv.classList.remove('hidden');

        // Animate numbers
        animateValue(yearsEl, 0, age.years, 1500);
        animateValue(monthsEl, 0, age.months, 1000);
        animateValue(daysEl, 0, age.days, 1000);

        // Start live counter
        clearInterval(intervalId);
        updateLiveCounter(birthDate);
        intervalId = setInterval(() => updateLiveCounter(birthDate), 1000);
    });
});
