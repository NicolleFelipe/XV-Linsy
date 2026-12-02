const config = {
  fecha: '2027-01-23T16:00:00-06:00',
  lugar: '11 Av. 15-34, Colonia San Ignacio, Zona 7 de Mixco, Guatemala',
  hora: '4:00 p. m.',
  mapa: 'https://maps.app.goo.gl/PGA5Cg3UJtVKTiecA',
  musica: 'https://nicollefelipe.github.io/XV-Linsy/assets/all-of-me.mp3',
  api: 'https://script.google.com/macros/s/AKfycbzbIUOjTRCRaNh9pQuspmJpryWyZtcUTVbgdbWvxOw1TVBJIWEkeQfwnbiJhS-AL5SS/exec' // URL /exec de Google Apps Script
};

const $ = id => document.getElementById(id);
$('venue').textContent = config.lugar;
$('hour').textContent = config.hora;
$('map').href = config.mapa;

const audio = $('audio');
audio.volume = 0.35;
const music = $('music');
if (config.musica) {
  audio.src = config.musica;
  music.hidden = false;
}

async function playMusic() {
  try {
    await audio.play();
    music.textContent = 'Ⅱ Pausar música';
  } catch {
    music.textContent = '♫ Reproducir música';
  }
}

music.addEventListener('click', () => {
  if (audio.paused) playMusic();
  else {
    audio.pause();
    music.textContent = '♫ Reproducir música';
  }
});

$('envelope').addEventListener('click', function () {

    if (this.classList.contains('opened')) {
        return;
    }

    this.classList.add('opened');

    if (config.musica) {
        playMusic();
    }

    const reduceMotion = window.matchMedia(
        '(prefers-reduced-motion: reduce)'
    ).matches;

    setTimeout(() => {

        $('cover').hidden = true;
        $('invitation').hidden = false;

        window.scrollTo({
            top: 0,
            behavior: 'instant'
        });

    }, reduceMotion ? 100 : 2600);

});

const calendarContainer = $('calendar');
const daysHeader = ['D', 'L', 'M', 'M', 'J', 'V', 'S'];
const firstDayIndex = 5;
[...daysHeader, ...Array(firstDayIndex).fill(''), ...Array.from({ length: 31 }, (_, i) => i + 1)].forEach(day => {
  const span = document.createElement('span');
  span.textContent = day;
  if (day === 23) span.classList.add('marked');
  calendarContainer.append(span);
});

function updateCountdown() {
  const seconds = Math.max(0, Math.floor((new Date(config.fecha) - Date.now()) / 1000));
  const values = [
    Math.floor(seconds / 86400),
    Math.floor(seconds / 3600) % 24,
    Math.floor(seconds / 60) % 60,
    seconds % 60
  ];
  $('countdown').innerHTML = values.map((value, index) => `
    <div>
      <strong>${String(value).padStart(2, '0')}</strong>
      <small>${['DÍAS','HORAS','MIN','SEG'][index]}</small>
    </div>
  `).join('');
}
updateCountdown();
setInterval(updateCountdown, 1000);

$('attendance').addEventListener('change', () => {
  const attending = $('attendance').value === 'si';
  $('details-form').hidden = !attending;
  $('number').required = attending;
  $('number').disabled = !attending;
});
$('attendance').dispatchEvent(new Event('change'));

$('response').addEventListener('submit', event => {
  event.preventDefault();
  if (!config.api) {
    $('pending').textContent = 'Modo de prueba: todavía no se ha agregado la URL de Google Apps Script. No se guardaron datos.';
    return;
  }

  const attending = $('attendance').value === 'si';
  const payload = {
    nombre: $('name').value.trim(),
    asistencia: $('attendance').value,
    cantidad: attending ? $('number').value : '0',
    acompanantes: attending ? $('companions').value : '',
    mensaje: $('message').value
  };

  const form = document.createElement('form');
  form.method = 'POST';
  form.action = config.api;
  form.target = '_self';

  Object.entries(payload).forEach(([key, value]) => {
    const input = document.createElement('input');
    input.type = 'hidden';
    input.name = key;
    input.value = value;
    form.appendChild(input);
  });

  document.body.appendChild(form);
  form.submit();
});
