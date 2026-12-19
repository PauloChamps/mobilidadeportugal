(function () {
  'use strict';
  const rates = {
    cc: [3177, 6374, 12735, 43584],
    co2: [6515, 9763, 21204, 36325],
    environmental: [0, 0, 3177, 6374],
    diesel: [502, 1007, 2012, 6885]
  };
  const band = (number, limits) => {
    const found = limits.findIndex(limit => number <= limit);
    return found < 0 ? limits.length : found;
  };
  function calculate({date, cc, co2, cycle, fuel}) {
    const validDate = typeof date === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(date) &&
      date >= '2007-07-01' && date <= '2026-12-31' &&
      !Number.isNaN(Date.parse(date)) && new Date(date).toISOString().slice(0,10) === date;
    if (!validDate || !Number.isInteger(cc) || cc < 1 || !Number.isInteger(co2) || co2 < 0 ||
        !['nedc', 'wltp'].includes(cycle) || !['diesel', 'other'].includes(fuel)) {
      throw new Error('Verifique os dados do veículo.');
    }
    const ci = band(cc, [1250, 1750, 2500]);
    const ei = band(co2, cycle === 'nedc' ? [120,180,250] : [140,205,260]);
    const year = Number(date.slice(0,4));
    const factor = year === 2007 ? 100 : year === 2008 ? 105 : year === 2009 ? 110 : 115;
    const ccRate = rates.cc[ci];
    const co2Rate = rates.co2[ei];
    const env = date > '2017-01-01' ? rates.environmental[ei] : 0;
    const diesel = fuel === 'diesel' ? rates.diesel[ci] : 0;
    const total = Math.round((ccRate + co2Rate + env) * factor / 100) + diesel;
    return {ccRate, co2Rate, env, diesel, factor, total};
  }
  if (typeof module !== 'undefined' && module.exports) module.exports = calculate;
  if (typeof document === 'undefined') return;
  const form = document.getElementById('iuc-form');
  if (!form) return;
  const $ = id => document.getElementById(id);
  const currency = cents => (cents / 100).toLocaleString('pt-PT', {style:'currency',currency:'EUR'});
  const result = $('iuc-result');
  form.addEventListener('submit', event => {
    event.preventDefault();
    if (!form.reportValidity()) return;
    try {
      const output = calculate({
        date: $('iuc-date').value, cc: $('iuc-cc').valueAsNumber,
        co2: $('iuc-emissions').valueAsNumber, cycle: $('iuc-cycle').value,
        fuel: $('iuc-fuel').value
      });
      $('iuc-total').textContent = currency(output.total);
      $('iuc-component-cc').textContent = currency(output.ccRate);
      $('iuc-component-co2').textContent = currency(output.co2Rate);
      $('iuc-component-env').textContent = currency(output.env);
      $('iuc-component-diesel').textContent = currency(output.diesel);
      $('iuc-component-factor').textContent = (output.factor / 100).toLocaleString('pt-PT', {minimumFractionDigits:2});
      result.hidden = false;
    } catch (error) {
      result.hidden = true;
      $('iuc-date').setCustomValidity('Confirme a data da primeira matrícula e os restantes dados.');
      form.reportValidity();
      $('iuc-date').setCustomValidity('');
    }
  });
  form.addEventListener('reset', () => { result.hidden = true; });
  form.addEventListener('input', () => { result.hidden = true; });
})();
