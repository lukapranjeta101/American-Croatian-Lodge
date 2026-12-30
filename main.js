const drawer = document.querySelector('.drawer');
document.querySelector('.menu').addEventListener('click', () => drawer.showModal());
drawer.addEventListener('click', (e) => {
  if (e.target === drawer || e.target.closest('a, .close')) drawer.close();
});

const form = document.querySelector('#ask-form');
if (form) {
  const now = new Date();
  form.date.min = new Date(now - now.getTimezoneOffset() * 60000).toISOString().slice(0, 10);
  const result = form.querySelector('.result');
  const copy = result.querySelector('button');
  form.addEventListener('submit', (e) => {
    e.preventDefault();
    const f = Object.fromEntries(new FormData(form));
    const day = new Date(f.date + 'T12:00').toLocaleDateString('en-US', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' });
    const body = [`Celebrating: ${f.occasion}`, `Date: ${day}`, `Guests: ${f.guests}`, '', f.notes, '', f.name, f.email, f.phone].join('\n').trim();
    result.querySelector('pre').textContent = body;
    result.hidden = false;
    result.focus();
    location.href = `mailto:${form.dataset.email}?subject=${encodeURIComponent(`${f.occasion}, ${day}`)}&body=${encodeURIComponent(body.replace(/\n/g, '\r\n'))}`;
  });
  copy.addEventListener('click', async () => {
    try {
      await navigator.clipboard.writeText(result.querySelector('pre').textContent);
      copy.textContent = 'Copied';
    } catch {
      getSelection().selectAllChildren(result.querySelector('pre'));
      copy.textContent = 'Selected, now press copy';
    }
  });
}

// On phones, a call and enquiry bar appears once the header has scrolled away, and leaves at the footer.
const quick = document.querySelector('.quick');
if (quick) {
  const seen = new Set();
  const watch = new IntersectionObserver((entries) => {
    entries.forEach((e) => (e.isIntersecting ? seen.add(e.target) : seen.delete(e.target)));
    quick.classList.toggle('on', !seen.size);
  });
  document.querySelectorAll('.top, .foot').forEach((el) => watch.observe(el));
}
