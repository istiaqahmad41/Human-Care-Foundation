const menuToggle = document.querySelector('.menu-toggle');
const navMenu = document.querySelector('.nav-menu');

if (menuToggle && navMenu) {
  menuToggle.addEventListener('click', () => {
    const isOpen = menuToggle.getAttribute('aria-expanded') === 'true';
    menuToggle.setAttribute('aria-expanded', String(!isOpen));
    navMenu.classList.toggle('is-open', !isOpen);
  });
}

async function readJsonResponse(response) {
  const contentType = response.headers.get('content-type') || '';
  if (!contentType.includes('application/json')) {
    throw new Error('The backend is unavailable. Deploy the site on Netlify and configure its database variables.');
  }
  return response.json();
}

async function postJson(url, data) {
  const response = await fetch(url, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    credentials: 'same-origin',
    body: JSON.stringify(data)
  });
  const result = await readJsonResponse(response);
  if (!response.ok) throw new Error(result.error || 'The request could not be completed.');
  return result;
}

function showStatus(element, message, kind) {
  if (!element) return;
  element.textContent = message;
  element.classList.remove('is-success', 'is-error');
  if (kind) element.classList.add(kind);
}

document.querySelectorAll('[data-demo-form]').forEach((form) => {
  form.addEventListener('submit', (event) => {
    event.preventDefault();
    showStatus(
      form.querySelector('[data-form-notice]'),
      'Thanks for your interest. This demo does not take payments or save your details.',
      'is-success'
    );
  });
});

document.querySelectorAll('[data-contact-form]').forEach((form) => {
  form.addEventListener('submit', async (event) => {
    event.preventDefault();
    const button = form.querySelector('button[type="submit"]');
    const notice = form.querySelector('[data-form-notice]');
    const formData = Object.fromEntries(new FormData(form).entries());
    if (button) button.disabled = true;

    try {
      const result = await postJson(form.action, formData);
      form.reset();
      showStatus(notice, result.message, 'is-success');
    } catch (error) {
      showStatus(notice, error.message || 'We could not save your message. Please try again later.', 'is-error');
    } finally {
      if (button) button.disabled = false;
    }
  });
});

document.querySelectorAll('[data-auth-form]').forEach((form) => {
  form.addEventListener('submit', async (event) => {
    event.preventDefault();
    const button = form.querySelector('button[type="submit"]');
    const status = form.querySelector('[data-auth-status]');
    const formData = Object.fromEntries(new FormData(form).entries());
    if (button) button.disabled = true;
    showStatus(status, 'Please wait…', '');

    try {
      const result = await postJson(form.action, formData);
      window.location.assign(result.user.role === 'admin' ? '/admin.html' : '/member.html');
    } catch (error) {
      showStatus(status, error.message || 'The request could not be completed. Try again.', 'is-error');
      if (button) button.disabled = false;
    }
  });
});

async function loadAdminMessages() {
  const list = document.querySelector('#messages-list');
  const status = document.querySelector('[data-account-status]');
  try {
    const response = await fetch('/api/admin/messages', { credentials: 'same-origin' });
    const result = await readJsonResponse(response);
    if (response.status === 401) {
      window.location.replace('/login.html');
      return;
    }
    if (!response.ok) throw new Error(result.error || 'Messages could not be loaded.');

    list.replaceChildren();
    if (result.messages.length === 0) {
      list.textContent = 'There are no messages yet.';
      showStatus(status, 'Inbox is up to date.', 'is-success');
      return;
    }

    for (const message of result.messages) {
      const card = document.createElement('article');
      card.className = 'message-card';

      const heading = document.createElement('div');
      heading.className = 'message-card-heading';
      const sender = document.createElement('h3');
      sender.textContent = message.name;
      const date = document.createElement('time');
      date.dateTime = message.created_at;
      const parsedDate = new Date(message.created_at);
      date.textContent = Number.isNaN(parsedDate.getTime()) ? '' : parsedDate.toLocaleString();
      heading.append(sender, date);

      const email = document.createElement('a');
      email.href = `mailto:${message.email}`;
      email.textContent = message.email;
      email.className = 'message-email';

      const topic = document.createElement('p');
      topic.className = 'message-topic';
      topic.textContent = message.topic;

      const body = document.createElement('p');
      body.className = 'message-body';
      body.textContent = message.message;
      card.append(heading, email, topic, body);
      list.append(card);
    }
    showStatus(status, `${result.messages.length} recent message${result.messages.length === 1 ? '' : 's'} loaded.`, 'is-success');
  } catch (error) {
    showStatus(status, error.message || 'Messages could not be loaded.', 'is-error');
  }
}

async function loadAccount() {
  const accountPage = document.body.dataset.accountPage;
  if (!accountPage) return;
  const status = document.querySelector('[data-account-status]');

  try {
    const response = await fetch('/api/auth/session', { credentials: 'same-origin' });
    const result = await readJsonResponse(response);
    if (response.status === 401) {
      window.location.replace('/login.html');
      return;
    }
    if (!response.ok) throw new Error(result.error || 'Your account could not be loaded.');

    if (accountPage === 'admin' && result.user.role !== 'admin') {
      window.location.replace('/member.html');
      return;
    }
    if (accountPage === 'member' && result.user.role === 'admin') {
      window.location.replace('/admin.html');
      return;
    }

    document.querySelectorAll('[data-user-name]').forEach((element) => {
      element.textContent = result.user.name;
    });
    if (accountPage === 'admin') await loadAdminMessages();
  } catch (error) {
    showStatus(status, error.message || 'Your account could not be loaded.', 'is-error');
  }
}

document.querySelectorAll('[data-logout]').forEach((button) => {
  button.addEventListener('click', async () => {
    button.disabled = true;
    try {
      await postJson('/api/auth/logout', {});
      window.location.replace('/login.html');
    } catch (error) {
      button.disabled = false;
      showStatus(document.querySelector('[data-account-status]'), error.message || 'Sign out failed.', 'is-error');
    }
  });
});

loadAccount();
