const output = document.getElementById('password-output');
const slider = document.getElementById('length-slider');
const lengthVal = document.getElementById('length-val');
const meterBar = document.getElementById('meter-bar');
const strengthText = document.getElementById('strength-text');
const btnGen = document.getElementById('btn-generate');
const btnCopy = document.getElementById('btn-copy');
const notify = document.getElementById('notification');
const expiryTimer = document.getElementById('expiry-timer');
let countdownInterval;


const opts = {
    upper: document.getElementById('opt-upper'),
    lower: document.getElementById('opt-lower'),
    num: document.getElementById('opt-number'),
    sym: document.getElementById('opt-symbol')
};

const chars = {
    upper: "ABCDEFGHIJKLMNOPQRSTUVWXYZ",
    lower: "abcdefghijklmnopqrstuvwxyz",
    num: "0123456789",
    sym: "!@#$%^&*()_+~`|}{[]:;?><,./-="
};

function showNotification(msg) {
    document.getElementById('notify-text').textContent = msg;
    notify.classList.remove('visible');
    void notify.offsetWidth;
    notify.classList.add('visible');
    setTimeout(() => notify.classList.remove('visible'), 3000);
}

function getSecureRandomIndex(max) {
    const array = new Uint32Array(1);
    let random;

    do {
        crypto.getRandomValues(array);
        random = array[0];
    } while (random >= Math.floor(0xFFFFFFFF / max) * max);

    return random % max;
}

function generate() {
    const length = parseInt(slider.value);

    let pool = "";
    let passwordArray = [];
    let selectedSets = [];

    if (opts.upper.checked) {
        pool += chars.upper;
        selectedSets.push(chars.upper);
    }

    if (opts.lower.checked) {
        pool += chars.lower;
        selectedSets.push(chars.lower);
    }

    if (opts.num.checked) {
        pool += chars.num;
        selectedSets.push(chars.num);
    }

    if (opts.sym.checked) {
        pool += chars.sym;
        selectedSets.push(chars.sym);
    }

    if (length < selectedSets.length) {
        showNotification("Tamanho muito pequeno para as opções escolhidas!");
        return;
    }

    if (!pool) {
        showNotification("Ative pelo menos uma opção!");
        return;
    }

    selectedSets.forEach(set => {
        const rand = new Uint32Array(1);
        crypto.getRandomValues(rand);
        passwordArray.push(set[rand[0] % set.length]);
    });

    const remaining = length - passwordArray.length;

    for (let i = 0; i < remaining; i++) {
        passwordArray.push(pool[getSecureRandomIndex(pool.length)]);
    }

    for (let i = passwordArray.length - 1; i > 0; i--) {
        const rand = new Uint32Array(1);
        crypto.getRandomValues(rand);
        const j = rand[0] % (i + 1);
        [passwordArray[i], passwordArray[j]] = [passwordArray[j], passwordArray[i]];
    }

    output.value = passwordArray.join('');
    const label = updateStrength(output.value);

    showNotification("Nova key gerada com sucesso");

    const entropy = Math.log2(pool.length) * length;
    strengthText.textContent = label;

    // Para o contador funcionar e ficar estilizado, so precisei por esse codigo:
    startExpiryCountdown(30);
}

function updateStrength(pwd) {
    let score = 0;
    if (pwd.length >= 12) score += 2;
    if (pwd.length >= 20) score += 1;

    const checks = [/[A-Z]/, /[a-z]/, /[0-9]/, /[^A-Za-z0-9]/];
    checks.forEach(regex => { if (regex.test(pwd)) score++; });

    let color = 'var(--danger)';
    let label = "Fraca";
    let width = "20%";

    if (score >= 6) {
        color = 'var(--success)';
        label = "Elite";
        width = "100%";
    } else if (score >= 4) {
        color = '#3c9cfb';
        label = "Segura";
        width = "65%";
    } else if (score >= 2) {
        color = '#fbde3c';
        label = "Aceitável";
        width = "40%";
    }

    meterBar.style.width = width;
    meterBar.style.backgroundColor = color;
    meterBar.style.color = color;
    strengthText.textContent = label;
    strengthText.style.color = color;

    return label;
}

// Função de copiar a key - Basico mas funcional
async function copy() {
    if (!output.value) return;
    try {

        await navigator.clipboard.writeText(output.value);
    } catch (err) {

        output.select();
        document.execCommand('copy');
    }
    showNotification("Senha copiada com sucesso!");

}


// Isso aqui impede que a notificação fique spammando quando gera uma key e arrasta.
slider.addEventListener('change', (e) => {
    lengthVal.textContent = e.target.value;
    generate();
});



// Aqui eu controlo o time do contador, cor e mensagem.
function startExpiryCountdown(seconds = 10) {
    clearInterval(countdownInterval);

    let timeLeft = seconds;

    expiryTimer.textContent = `Expira em ${timeLeft}s`;

    countdownInterval = setInterval(() => {
        timeLeft--;

        expiryTimer.textContent = `Expira em ${timeLeft}s`;

        if (timeLeft <= 1) {
            expiryTimer.style.color = 'var(--danger)';
        }

        if (timeLeft <= 0) {
            clearInterval(countdownInterval);

            output.value = "";
            passwordArray = [];
            expiryTimer.textContent = "SENHA EXPIRADA";
            expiryTimer.style.color = "#ff1500";
            strengthText.textContent = "SENHA EXPIRADA";
            strengthText.style.color = "#ff1500";
            meterBar.style.width = "0%";
        }
    }, 1000);
}

document.addEventListener("visibilitychange", () => {
    if (document.hidden) {
        output.value = "";
        expiryTimer.textContent = "SENHA APAGADA";
        expiryTimer.style.color = "#ff1500";
        meterBar.style.width = "0%";
        strengthText.textContent = "SENHA APAGADA";
        strengthText.style.color = "#ff1500";

        clearInterval(countdownInterval); //isso aqui faz o contador parar quando muda de aba
    }
});


Object.values(opts).forEach(check => check.addEventListener('change', generate));
btnGen.addEventListener('click', generate);
btnCopy.addEventListener('click', copy);


window.onload = () => {
    generate(true);
};

// RYHAN CAMILO CAMPOS DESENVOLVEDOR WEB - SISTEMAS DE INFORMAÇÃO -
// CODIGO COM DIREITOS AUTORAIS - FEITO POR RYHAN CAMILO CAMPOS -