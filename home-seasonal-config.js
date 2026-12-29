// Homepage-only seasonal switch. Set enabled to false to disable the whole treatment.
window.JONEZIE_HOME_SEASONAL = {
  enabled: true,
  navigationEnabled: false, // Set false to remove only the snow and lights.
  timeZone: 'America/Detroit',
  startsOn: '2026-12-01',
  endsOn: '2027-01-01',
  packingEndsOn: '2027-02-01' // Exclusive, in Detroit time.
};
(() => {
  const config = window.JONEZIE_HOME_SEASONAL;
  const inWindow = (now, end) => {
    if (!config.enabled) return false;
    const parts = new Intl.DateTimeFormat('en-US', {
      timeZone: config.timeZone, year: 'numeric', month: '2-digit', day: '2-digit'
    }).formatToParts(now).reduce((out, part) => {
      if (part.type !== 'literal') out[part.type] = part.value;
      return out;
    }, {});
    const day = `${parts.year}-${parts.month}-${parts.day}`;
    return day >= config.startsOn && day < end;
  };
  config.isActive = (now = new Date()) => inWindow(now, config.endsOn);
  config.refresh = (now = new Date()) => {
    const classes = document.documentElement.classList;
    classes.toggle('december-home-active', config.isActive(now));
    classes.toggle('packing-banner-active', inWindow(now, config.packingEndsOn));
  };
  config.refresh();
})();
