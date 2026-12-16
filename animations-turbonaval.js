(() => {
  if (!('IntersectionObserver' in window) || !matchMedia('(min-width: 701px) and (hover: hover) and (prefers-reduced-motion: no-preference)').matches) return;
  const targets = document.querySelectorAll('main .tile, main .service-card, main .trust-intro, main .trust-grid article, main .tn-family, main .tn-brands-gallery, main .tn-workshop-inner, main .tn-contact-panel, main .tn-product-assistance');
  const observer = new IntersectionObserver(entries => {
    for (const entry of entries) if (entry.isIntersecting) {
      entry.target.classList.add('tn-entered'); observer.unobserve(entry.target);
    }
  }, { threshold: .08 });
  targets.forEach(el => { if (el.getBoundingClientRect().top > innerHeight) observer.observe(el); });
})();
