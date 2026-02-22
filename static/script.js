document.addEventListener('DOMContentLoaded', () => {
    const checkBtn = document.getElementById('check-btn');
    const newsText = document.getElementById('news-text');
    const loader = document.getElementById('loader');
    const resultSection = document.getElementById('result-section');
    const errorMessage = document.getElementById('error-message');

    const predictionText = document.getElementById('prediction-text');
    const confidenceValue = document.getElementById('confidence-value');
    const circularProgress = document.querySelector('.circular-progress');
    const articlesList = document.getElementById('articles-list');

    checkBtn.addEventListener('click', async () => {
        const text = newsText.value.trim();

        if (!text) {
            showError("Please enter some text to analyze.");
            return;
        }

        // Reset UI
        hideError();
        resultSection.classList.add('hidden');
        loader.classList.remove('hidden');
        checkBtn.disabled = true;

        try {
            const response = await fetch('/detect', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify({ text: text })
            });

            if (!response.ok) {
                throw new Error('Network response was not ok');
            }

            const data = await response.json();

            if (data.error) {
                throw new Error(data.error);
            }

            displayResult(data);
        } catch (error) {
            showError(error.message || "An error occurred while analyzing the text.");
        } finally {
            loader.classList.add('hidden');
            checkBtn.disabled = false;
        }
    });

    function displayResult(data) {
        // Set Prediction Text & Style
        predictionText.textContent = data.prediction;
        predictionText.className = ''; // Reset classes

        const isReal = data.prediction.toLowerCase().includes('real');
        const color = isReal ? '#2ea043' : '#f85149';

        predictionText.classList.add(isReal ? 'pred-real' : 'pred-fake');

        // Animate Confidence Progress
        let startValue = 0;
        const endValue = data.confidence;
        const duration = 1500;
        const frameDuration = 1000 / 60;
        const totalFrames = Math.round(duration / frameDuration);
        const increment = endValue / totalFrames;

        let currentFrame = 0;

        const animateProgress = setInterval(() => {
            currentFrame++;
            startValue += increment;

            if (currentFrame >= totalFrames) {
                startValue = endValue;
                clearInterval(animateProgress);
            }

            const currentPercent = Math.round(startValue);
            confidenceValue.textContent = `${currentPercent}%`;

            // Update conic gradient
            circularProgress.style.background = `conic-gradient(
                ${color} ${currentPercent * 3.6}deg,
                rgba(255,255,255,0.1) ${currentPercent * 3.6}deg
            )`;
        }, frameDuration);

        // Populate Related Articles
        articlesList.innerHTML = '';
        data.related_articles.forEach(article => {
            const li = document.createElement('li');
            const a = document.createElement('a');
            a.href = article.link;
            a.textContent = article.title;
            a.target = "_blank";
            a.rel = "noopener noreferrer";
            li.appendChild(a);
            articlesList.appendChild(li);
        });

        // Show Result Section
        resultSection.classList.remove('hidden');
    }

    function showError(message) {
        errorMessage.textContent = message;
        errorMessage.classList.remove('hidden');
    }

    function hideError() {
        errorMessage.classList.add('hidden');
    }
});