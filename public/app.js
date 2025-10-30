const v = document.getElementById('video');
const c = document.getElementById('canvas');
const count = document.getElementById('count');
const flash = document.getElementById('flash');
const shutter = document.getElementById('shutter');
const strip = document.getElementById('strip');
const emojiEl = document.getElementById('emoji');
const dialog = document.getElementById('dialog');

let timerOn = true;

async function initCam() {
  const stream = await navigator.mediaDevices.getUserMedia({
    video: { facingMode:'user', width:{ideal:1280}, height:{ideal:800} },
    audio:false
  });
  v.srcObject = stream;
  await v.play();
}
initCam().catch(e => alert('Camera error: '+ e.message));

async function countdown(seconds=3){
  if(!timerOn) return;
  shutter.disabled = true;
  for(let s=seconds; s>=1; s--){
    count.textContent = s;
    count.classList.add('show');
    await new Promise(r => setTimeout(r, 1000));
  }
  count.classList.remove('show');
  shutter.disabled = false;
}

function flashScreen() {
  flash.classList.remove('on');
  void flash.offsetWidth;
  flash.classList.add('on');
}

async function captureAndSend() {
  if (!v.videoWidth) {
    return;
  }
  c.width = v.videoWidth; c.height = v.videoHeight;
  const ctx = c.getContext('2d');
  ctx.drawImage(v, 0, 0, c.width, c.height);

  flashScreen();

  const blob = await new Promise(r => c.toBlob(r, 'image/jpeg', 0.92));
  const fd = new FormData();
  fd.append('photo', blob, 'frame.jpg');

  const res = await fetch('/classify', { method:'POST', body: fd });
  const data = await res.json();
  emojiEl.textContent = (data.emoji || '😉').trim();
  dialog.showModal();
}

async function shoot() {
  await countdown(3);
  await captureAndSend();
}

shutter.addEventListener('click', shoot);
window.addEventListener('keydown', (e) => {
  if (e.code === 'Space') {
    e.preventDefault();
    shoot();
  }
});

document.getElementById('timer').onclick = function() {
  timerOn = !timerOn;
  this.querySelector('span').textContent = timerOn ? '3s' : 'Off';
}

document.getElementById('close_dialog').onclick = function() {
  dialog.close();
}
