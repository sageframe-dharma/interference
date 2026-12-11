const ask = document.getElementById('ask');
const decision = document.getElementById('decision');
const choices = document.getElementById('choices');
const tuesday = document.getElementById('tuesday');
const summary = decision.querySelector('[role="status"]');

decision.hidden = true;
ask.hidden = false;
choices.hidden = false;

ask.addEventListener('click', () => {
  decision.hidden = false;
  ask.hidden = true;
  document.getElementById('question').focus({ preventScroll: true });
});

function updateCalendar() {
  const shaded = choices.querySelector('input[value="shade"]').matches(':checked');
  tuesday.classList.toggle('calendar__activity', shaded);
  tuesday.textContent = shaded ? 'Activity without a match' : '';
  summary.textContent = shaded
    ? 'Monday has a match. Tuesday shows activity without a match. Wednesday is blank.'
    : 'Monday has a match. Tuesday and Wednesday are blank.';
}

choices.addEventListener('change', updateCalendar);
window.addEventListener('pageshow', updateCalendar);
