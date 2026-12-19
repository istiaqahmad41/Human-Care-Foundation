const menuToggle = document.querySelector('.menu-toggle');
const navMenu = document.querySelector('.nav-menu');

if (menuToggle && navMenu) {
  menuToggle.addEventListener('click', () => {
    const isOpen = menuToggle.getAttribute('aria-expanded') === 'true';
    menuToggle.setAttribute('aria-expanded', String(!isOpen));
    navMenu.classList.toggle('is-open', !isOpen);
  });
}

document.querySelectorAll('[data-demo-form]').forEach((form) => {
  form.addEventListener('submit', (event) => {
    event.preventDefault();
    const notice = form.querySelector('[data-form-notice]');
    if (notice) {
      notice.textContent = form.classList.contains('donation-form')
        ? 'Thanks for your interest. This demo does not take payments or save your details.'
        : 'Thanks for reaching out. This demo does not send or save messages.';
    }
  });
});

const contactNotice = document.querySelector('.contact-form [data-form-notice]');
if (contactNotice) {
  const contactStatuses = {
    sent: ['Thanks for your message. Our team will be in touch.', 'is-success'],
    invalid: ['Please check your details and try again. Your message was not saved.', 'is-error'],
    rate_limited: ['Please wait a moment before sending another message.', 'is-error'],
    unavailable: ['We could not save your message right now. Please try again later or email us.', 'is-error']
  };
  const status = new URLSearchParams(window.location.search).get('contact');
  if (status && contactStatuses[status]) {
    contactNotice.textContent = contactStatuses[status][0];
    contactNotice.classList.add(contactStatuses[status][1]);
  }
}
