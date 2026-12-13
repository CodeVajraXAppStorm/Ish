export function createControls() {
  const state = {
    move: { x: 0, y: 0 }, lookX: 0, lookY: 0,
    jump: false, cameraToggle: false, interact: false,
    boat: false, craft: false, save: false
  };
  const joystick = document.querySelector('#joystick');
  const stick = document.querySelector('#stick');
  let joystickId = null, origin = null, lookId = null, last = null;

  function setStick(dx, dy) {
    const max = 36;
    const length = Math.hypot(dx, dy);
    const scale = length > max ? max / length : 1;
    const x = dx * scale, y = dy * scale;
    stick.style.transform = `translate(${x}px, ${y}px)`;
    state.move.x = x / max;
    state.move.y = y / max;
  }

  joystick.addEventListener('pointerdown', event => {
    joystickId = event.pointerId;
    joystick.setPointerCapture(joystickId);
    origin = { x: event.clientX, y: event.clientY };
    setStick(0, 0);
  });
  joystick.addEventListener('pointermove', event => {
    if (event.pointerId === joystickId) setStick(event.clientX - origin.x, event.clientY - origin.y);
  });
  function endJoystick(event) {
    if (event.pointerId !== joystickId) return;
    joystickId = null;
    state.move.x = state.move.y = 0;
    stick.style.transform = 'translate(0,0)';
  }
  joystick.addEventListener('pointerup', endJoystick);
  joystick.addEventListener('pointercancel', endJoystick);

  window.addEventListener('pointerdown', event => {
    if (event.clientX > innerWidth * 0.48 && !event.target.closest('button') && !event.target.closest('#joystick')) {
      lookId = event.pointerId;
      last = { x: event.clientX, y: event.clientY };
    }
  });
  window.addEventListener('pointermove', event => {
    if (event.pointerId !== lookId) return;
    state.lookX += event.clientX - last.x;
    state.lookY += event.clientY - last.y;
    last = { x: event.clientX, y: event.clientY };
  });
  window.addEventListener('pointerup', event => { if (event.pointerId === lookId) lookId = null; });

  [
    ['cameraBtn', 'cameraToggle'], ['jumpBtn', 'jump'], ['interactBtn', 'interact'],
    ['boatBtn', 'boat'], ['craftBtn', 'craft'], ['saveBtn', 'save']
  ].forEach(([id, key]) => {
    document.getElementById(id).addEventListener('click', () => { state[key] = true; });
  });
  return state;
}
