(() => {
  const tabs = document.querySelector('.care-tabs');
  if (!tabs) return;
  const buttons = [...tabs.querySelectorAll('[role="tab"]')];
  const panels = buttons.map(button => document.getElementById(button.getAttribute('aria-controls')));
  if (buttons.length < 2 || panels.some(panel => !panel)) return;

  function select(index) {
    tabs.style.setProperty('--care-progress', index / (buttons.length - 1));
    buttons.forEach((button, i) => {
      button.setAttribute('aria-selected', String(i === index));
      button.tabIndex = i === index ? 0 : -1;
      panels[i].hidden = i !== index;
    });
  }

  buttons.forEach((button, i) => {
    panels[i].setAttribute('role', 'tabpanel');
    panels[i].setAttribute('aria-labelledby', button.id);
    panels[i].tabIndex = 0;
    button.addEventListener('click', () => select(i));
    button.addEventListener('keydown', event => {
      const row = Math.max(1, buttons.findIndex(item => item.offsetTop > buttons[0].offsetTop));
      const next = {
        ArrowLeft: i - 1, ArrowRight: i + 1, ArrowUp: i - row, ArrowDown: i + row,
        Home: 0, End: buttons.length - 1
      }[event.key];
      if (next === undefined) return;
      event.preventDefault();
      const index = (next + buttons.length) % buttons.length;
      select(index);
      buttons[index].focus();
    });
  });
  select(0);
  tabs.hidden = false;
})();
