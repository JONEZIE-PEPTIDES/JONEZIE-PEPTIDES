// Homepage-only seasonal switch. Set enabled to false to disable the whole treatment.
window.JONEZIE_HOME_SEASONAL = {
  enabled: true,
  navigationEnabled: true, // Set false to remove only the snow and lights.
  timeZone: 'America/Detroit',
  startsOn: '2026-12-01',
  endsOn: '2027-01-01'
};
(() => {
  const config = window.JONEZIE_HOME_SEASONAL;
  config.isActive = (now = new Date()) => {
    if (!config.enabled) return false;
    const parts = new Intl.DateTimeFormat('en-US', {
      timeZone: config.timeZone, year: 'numeric', month: '2-digit', day: '2-digit'
    }).formatToParts(now).reduce((out, part) => {
      if (part.type !== 'literal') out[part.type] = part.value;
      return out;
    }, {});
    const day = `${parts.year}-${parts.month}-${parts.day}`;
    return day >= config.startsOn && day < config.endsOn;
  };
  document.documentElement.classList.toggle('december-home-active', config.isActive());
})();
