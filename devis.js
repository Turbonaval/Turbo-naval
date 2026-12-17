(() => {
  const dialog = document.querySelector('#devis');
  const triggers = document.querySelectorAll('[data-quote-open]');
  let opener = null;
  if (!dialog || !triggers.length || typeof dialog.showModal !== 'function') return;
  const form = dialog.querySelector('form');
  const submit = document.querySelector('#quote-submit');
  const status = document.querySelector('#quote-status');
  const endpoint = form.dataset.endpoint.trim();
  const online = /^https:\/\/formspree\.io\/f\/[a-z0-9]+$/i.test(endpoint);
  const service = form.elements.namedItem('service');
  const whatsApp = form.querySelector('.quote-wa');
  const recipient = 'kibirturbonaval@gmail.com';
  if (online) {
    submit.textContent = 'Envoyer la demande';
    status.textContent = '';
  }
  submit.disabled = false;
  triggers.forEach(trigger => trigger.addEventListener('click', event => {
    if (event.button !== 0 || event.ctrlKey || event.metaKey || event.altKey || event.shiftKey) return;
    event.preventDefault();
    if (!dialog.open) {
      opener = trigger;
      status.textContent = '';
      if (service) {
        const chosen = trigger.dataset.quoteService || '';
        service.value = chosen === 'Demande générale' ? '' : chosen;
        whatsApp.href = trigger.href;
      }
      dialog.showModal();
      document.dispatchEvent(new CustomEvent('tn-quote-opened', {detail:{category:trigger.dataset.quoteService || 'Demande générale'}}));
    }
  }));
  dialog.querySelector('[data-quote-close]').addEventListener('click', () => dialog.close());
  dialog.addEventListener('close', () => {
    const menu = opener?.closest('.tn-contact-menu');
    (menu && !menu.open ? menu.querySelector('summary') : opener)?.focus({preventScroll:true});
  });
  form.addEventListener('submit', async event => {
    event.preventDefault();
    const data = new FormData(form);
    if (!online) {
      const lines = [['Nom ou société','nom'],['E-mail','email'],['Téléphone','telephone'],['Secteur','secteur'],['Service demandé','service']]
        .filter(([, key]) => String(data.get(key) || '').trim())
        .map(([label,key]) => label + ' : ' + String(data.get(key)).trim());
      const body = lines.join('\r\n') + '\r\n\r\n' + String(data.get('message')).trim();
      status.textContent = 'Envoyez le brouillon depuis votre messagerie. Si elle ne s’ouvre pas, utilisez WhatsApp.';
      location.href = 'mailto:' + recipient + '?subject=' + encodeURIComponent('Demande de devis TURBONAVAL') + '&body=' + encodeURIComponent(body);
      return;
    }
    submit.disabled = true;
    status.textContent = 'Envoi en cours…';
    try {
      const response = await fetch(endpoint, {method:'POST', body:data, headers:{Accept:'application/json'}, signal:AbortSignal.timeout(15000)});
      if (!response.ok) throw new Error('Submission rejected');
      const result = await response.json();
      if (result.ok !== true) throw new Error('Submission unconfirmed');
      const selectedService = service?.value;
      const category = opener?.dataset.quoteService || 'Demande générale';
      form.reset();
      if (service) service.value = selectedService;
      status.textContent = 'Votre demande a été envoyée. Merci !';
      document.dispatchEvent(new CustomEvent('tn-quote-sent', {detail:{category}}));
    } catch {
      status.textContent = 'Envoi non confirmé. Réessayez ou utilisez WhatsApp.';
    } finally {
      submit.disabled = false;
    }
  });
})();