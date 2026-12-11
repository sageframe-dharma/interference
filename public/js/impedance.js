document.querySelectorAll('button[data-reveal]').forEach((button) => {
  const revision = document.getElementById(button.getAttribute('aria-controls'));
  revision.hidden = true;
  button.removeAttribute('hidden');
  revision.querySelector('fieldset')?.removeAttribute('hidden');

  button.addEventListener('click', () => {
    revision.hidden = false;
    button.setAttribute('hidden', '');
    revision.querySelector('h3').focus();
  });
});

const calendarChoices = document.getElementById('choices');
const tuesday = document.getElementById('tuesday');
const summary = document.querySelector('#decision [role="status"]');

function updateCalendar() {
  const shaded = calendarChoices.querySelector('input[value="shade"]').matches(':checked');
  tuesday.classList.toggle('calendar__activity', shaded);
  tuesday.textContent = shaded ? 'Activity without a match' : '';
  summary.textContent = shaded
    ? 'Monday has a match. Tuesday shows activity without a match. Wednesday is blank.'
    : 'Monday has a match. Tuesday and Wednesday are blank.';
}

const commandChoices = document.getElementById('command-choices');
const commandResult = document.getElementById('command-result');

function updateCommand() {
  const replace = commandChoices.querySelector('input[value="replace"]').matches(':checked');
  commandResult.textContent = replace ? 'I’m on my way.' : 'Hi, Sam! I’m on my way.';
}

calendarChoices.addEventListener('change', updateCalendar);
commandChoices.addEventListener('change', updateCommand);
window.addEventListener('pageshow', () => {
  updateCalendar();
  updateCommand();
});
