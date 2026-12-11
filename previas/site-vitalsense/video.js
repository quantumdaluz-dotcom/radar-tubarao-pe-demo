const dialog = document.querySelector('dialog');
const trigger = document.querySelector('.radar-watch');
const player = dialog.querySelector('video');

trigger.addEventListener('click', event => {
  if (typeof dialog.showModal !== 'function' || event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
  event.preventDefault();
  dialog.showModal();
  if (!player.hasAttribute('src')) player.src = trigger.href;
  player.play().catch(() => {});
});

dialog.addEventListener('close', () => {
  player.pause();
  trigger.focus();
});
