(function () {
  'use strict';
  // Portaria 529/2026/1, tarifa base em cêntimos; IVA continental 23%.
  const tariffs = {
    periodica: {initial:3046, repeat:764},
    matricula: {initial:7603, repeat:7603/2},
    extraordinaria: {initial:10634, repeat:10634/2}
  };
  const cents = n => {
    if (typeof n !== 'number' || !Number.isFinite(n) || n < 0 || n > 1000000)
      throw new Error('Introduza um valor válido igual ou superior a zero.');
    const result = Math.round(n*100);
    if (Math.abs(result-n*100)>0.00001) throw new Error('Utilize até duas casas decimais.');
    return result;
  };
  function calculate({type,mode,workshop,other}) {
    if (!Object.prototype.hasOwnProperty.call(tariffs,type) ||
        !['initial','both','repeat'].includes(mode)) throw new Error('Escolha uma modalidade válida.');
    const tariff = tariffs[type];
    const initial = mode === 'repeat' ? 0 : Math.round(tariff.initial*123/100);
    const repeat = mode === 'initial' ? 0 : Math.round(tariff.repeat*123/100);
    const repair = cents(workshop), transport = cents(other);
    return {initial,repeat,repair,transport,total:initial+repeat+repair+transport};
  }
  if (typeof module !== 'undefined' && module.exports) module.exports=calculate;
  if (typeof document === 'undefined') return;
  const $ = id => document.getElementById(id);
  const form=$('ipo-form');
  if (!form) return;
  const result=$('ipo-result');
  const display=c => (c/100).toLocaleString('pt-PT',{style:'currency',currency:'EUR'});
  form.addEventListener('submit',event=>{
    event.preventDefault();
    if (!form.reportValidity()) return;
    try {
      const o=calculate({type:$('ipo-type').value,mode:$('ipo-mode').value,
        workshop:$('ipo-workshop').valueAsNumber, other:$('ipo-other').valueAsNumber});
      $('ipo-total').textContent=display(o.total);
      $('ipo-component-initial').textContent=display(o.initial);
      $('ipo-component-repeat').textContent=display(o.repeat);
      $('ipo-component-workshop').textContent=display(o.repair);
      $('ipo-component-other').textContent=display(o.transport);
      result.hidden=false;
    } catch (e) {
      result.hidden=true;
      $('ipo-workshop').setCustomValidity('Confirme os valores e use até duas casas decimais.');
      form.reportValidity();
      $('ipo-workshop').setCustomValidity('');
    }
  });
  form.addEventListener('input',()=>{result.hidden=true;});
  form.addEventListener('reset',()=>{result.hidden=true;});
})();
