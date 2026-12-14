// Redefine replaces the navbar on Swup visits. Keep one listener for all pages.
document.addEventListener('click', (event) => {
  if (event.target.closest('.haru-mode')) {
    document.querySelector('.side-tools-container .tool-dark-light-toggle')?.click();
  }
  const menu = document.querySelector('.haru-nav details[open]');
  if (menu && !event.target.closest('.haru-nav summary')) menu.open = false;
});
document.addEventListener('keydown', (event) => {
  if (event.key !== 'Escape') return;
  const menu = document.querySelector('.haru-nav details[open]');
  if (menu) {
    menu.open = false;
    menu.querySelector('summary').focus();
  } else if (document.body.classList.contains('navbar-drawer-show')) {
    document.querySelector('.navbar-bar').click();
  }
});
