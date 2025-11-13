(function () {
    const list = JSON.parse(localStorage.getItem('site news') || '[]');
    const mount = document.getElementById('newsList');
    function card(n) {
        return `<article class="card neu"><h3>${n.title}</h3><small class="muted">Posted ${n.date}</small><p>${n.body}</p></article>`;
    }
    if (list.length) {
        mount.innerHTML = list.map(card).join('');
    } else {
        mount.innerHTML = `<article class="card neu"><h3>Inter Schools Quiz Competition</h3><small class="muted">Posted 2025-09-15</small><p>Our students Will Contest Against Other Schools.</p></article>
          <article class="card neu"><h3>Club Activities</h3><small class="muted">Updated 2025-09-15</small><p>Sports competitions will run throughout every fridays.</p></article>`;
    }
})();

card.querySelector('#add_news').onclick = () => {
    const title = prompt('News title:');
    if (!title) return;
    const body = prompt('News body:');
    const news = JSON.parse(localStorage.getItem(ADMIN_KEYS.news) || '[]');
    news.unshift({ title, body, date: new Date().toISOString().slice(0, 10) });
    localStorage.setItem(ADMIN_KEYS.news, JSON.stringify(news));
    alert('News added. Refresh News page.');
};