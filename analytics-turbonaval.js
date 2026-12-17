(() => {
  'use strict';
  // TURBONAVAL GA4 web stream.
  const MEASUREMENT_ID = 'G-TTBNEFEXCL';
  if (!/^G-[A-Z0-9]+$/.test(MEASUREMENT_ID)) return;
  const KEY = 'tn_analytics_consent_v1';
  let enabled = false, loaded = false;
  try { enabled = localStorage.getItem(KEY) === 'yes'; } catch {}
  // Keep only the two published QR campaigns; never pass arbitrary URL parameters.
  const query = new URLSearchParams(location.search);
  const source = query.get('utm_source');
  const qr = ['storefront','business_card'].includes(source) && query.get('utm_medium') === 'qr' && query.get('utm_campaign') === 'turbonaval';
  const cleanURL = location.origin + location.pathname + (qr ? '?' + new URLSearchParams({utm_source:source,utm_medium:'qr',utm_campaign:'turbonaval'}) : '');
  let cleanReferrer = '';
  try { if(document.referrer){const ref=new URL(document.referrer);cleanReferrer=ref.origin === location.origin ? ref.origin+ref.pathname : ref.origin+'/';} } catch {}
  const categories = new Set(['Vente de turbocompresseurs','Diagnostic et réparation de turbos','Équilibrage statique et dynamique','Microbillage','Décalaminage et nettoyage FAP/CATA','Turbocompresseurs','Pièces de rechange','Demande générale']);
  function gtag(){ window.dataLayer.push(arguments); }
  function start(){
    if (loaded) return;
    loaded = true;
    window.dataLayer = window.dataLayer || [];
    gtag('js', new Date());
    gtag('config', MEASUREMENT_ID, {send_page_view:false,allow_google_signals:false,allow_ad_personalization_signals:false,page_location:cleanURL,page_referrer:cleanReferrer});
    gtag('event','page_view',{page_location:cleanURL,page_title:document.title,page_referrer:cleanReferrer});
    const script = document.createElement('script');
    script.async = true;
    script.src = 'https://www.googletagmanager.com/gtag/js?id=' + encodeURIComponent(MEASUREMENT_ID);
    document.head.append(script);
  }
  function event(name, category){
    if (!enabled || !loaded) return;
    const params = {page_location: cleanURL};
    if (categories.has(category)) params.quote_category = category;
    gtag('event', name, params);
  }
  function consent(yes){
    const wasEnabled = enabled;
    enabled = yes;
    try { localStorage.setItem(KEY, yes ? 'yes':'no'); } catch {}
    if(yes){
      window['ga-disable-'+MEASUREMENT_ID] = false;
      start();
    } else {
      window['ga-disable-'+MEASUREMENT_ID] = true;
      if(wasEnabled) {
        // Remove first-party analytics cookies on this host, then reload without the tag.
        document.cookie.split(';').map(x=>x.split('=')[0].trim()).filter(x=>x==='_ga'||x.startsWith('_ga_')).forEach(name=>{
          document.cookie=name+'=; Max-Age=0; path=/; SameSite=Lax';
          document.cookie=name+'=; Max-Age=0; path=/; domain='+location.hostname+'; SameSite=Lax';
        });
        location.reload();
      }
    }
  }
  function showConsent(){
    if(document.querySelector('#tn-analytics-consent')) return;
    const box=document.createElement('section');
    box.id='tn-analytics-consent';
    box.setAttribute('aria-label','Préférences de mesure d’audience');
    box.style.cssText='position:fixed;bottom:16px;left:16px;width:min(430px,calc(100vw - 32px));z-index:150;background:white;border:1px solid #dce3ec;box-shadow:0 6px 24px #07163026;color:#10234a;border-radius:6px;padding:16px;box-sizing:border-box;font-family:Arial,sans-serif';
    const title=document.createElement('strong');title.textContent='Mesure d’audience';
    const msg=document.createElement('p');msg.textContent='Avec votre accord, Google Analytics nous aide à mesurer les visites et les interactions avec le site. Vous pouvez refuser ou modifier votre choix à tout moment.';msg.style.cssText='font-size:14px;line-height:1.5;margin:8px 0 12px';
    const buttons=document.createElement('div');buttons.style.cssText='display:flex;gap:10px;flex-wrap:wrap';
    for(const [label,yes] of [['Refuser',false],['Accepter',true]]){
      const button=document.createElement('button');button.type='button';button.textContent=label;button.style.cssText='flex:1;font:inherit;font-weight:700;font-size:14px;border:1px solid #10234a;padding:10px;border-radius:6px;cursor:pointer;color:#071630;background:'+(yes?'#f57816':'#fff');
      button.addEventListener('click',()=>{box.remove();consent(yes);});buttons.append(button);
    }
    const policy=document.createElement('a');policy.href='confidentialite.html';policy.textContent='Politique de confidentialité';policy.style.cssText='display:inline-block;font-size:12px;margin-top:10px;color:#10234a;text-underline-offset:3px';
    box.append(title,msg,buttons,policy);document.body.append(box);
  }
  document.addEventListener('click',e=>{
    const link=e.target.closest?.('a[href]');
    if(!link || e.defaultPrevented || link.hasAttribute('data-quote-open')) return;
    const href=link.getAttribute('href') || '';
    if(/^tel:/i.test(href)) event('click_phone');
    else if(/^mailto:/i.test(href)) event('click_email');
    else {
      let u;try {u=new URL(link.href,location.href)} catch{return;}
      if(['wa.me','api.whatsapp.com','web.whatsapp.com'].includes(u.hostname)) event('click_whatsapp');
    }
  });
  document.addEventListener('tn-quote-opened',e=>event('quote_open',e.detail?.category));
  document.addEventListener('tn-quote-sent',e=>event('generate_lead',e.detail?.category));
  let choice=null;try{choice=localStorage.getItem(KEY)}catch{}
  if(enabled) start();
  else if(choice!=='no') showConsent();
  const footer=document.querySelector('[data-tn-footer]');
  if(footer){
    const btn=document.createElement('button');btn.type='button';btn.textContent='Préférences de confidentialité';btn.style.cssText='background:none;border:none;padding:0;margin-top:12px;color:inherit;text-decoration:underline;cursor:pointer;font:inherit;font-size:12px';btn.addEventListener('click',showConsent);footer.append(btn);
  }
})();
