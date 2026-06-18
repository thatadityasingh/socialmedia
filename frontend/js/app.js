const renderNav = () => {
  const user = API.user;
  document.querySelector('#app-nav').innerHTML = `
    <div class="container nav-inner">
      <a class="brand" href="/">SocialSphere</a>
      <div class="nav-links">
        <a href="/">Feed</a>
        ${user ? `<a href="/profile.html?username=${user.username}">Profile</a>` : ''}
        ${user ? `<a href="/create.html">Create</a>` : ''}
        ${user ? `<button class="btn ghost" id="logoutBtn">Logout</button>` : `<a href="/login.html">Login</a><a class="btn" href="/register.html">Create Account</a>`}
        <button class="icon-btn" id="themeToggle" title="Toggle dark mode">Theme</button>
      </div>
    </div>`;
  document.querySelector('#logoutBtn')?.addEventListener('click', async () => {
    await API.request('/auth/logout', { method: 'POST' }).catch(() => null);
    API.clearSession();
    location.href = '/';
  });
  document.querySelector('#themeToggle')?.addEventListener('click', () => {
    document.documentElement.classList.toggle('dark');
    localStorage.setItem('socialsphere_theme', document.documentElement.classList.contains('dark') ? 'dark' : 'light');
  });
};

const renderFooter = () => {
  document.querySelector('#app-footer').innerHTML = `
    <footer class="footer"><div class="container footer-grid">
      <div><h2>SocialSphere</h2><p>A polished social network experience with profiles, posts, likes, comments, and secure auth.</p></div>
      <div><strong>Explore</strong><a href="/">Feed</a><a href="/create.html">Create Post</a></div>
      <div><strong>Community</strong><a href="/profile.html?username=mayacreates">Creator Profile</a><a href="/post.html?id=post-1">Featured Post</a></div>
    </div></footer>`;
};

const syncSession = async () => {
  if (!API.token) return;
  try {
    const data = await API.request('/auth/me');
    API.setSession(data);
  } catch (_error) {
    API.clearSession();
  }
};

const postCard = (post) => `
  <article class="card post-card" data-id="${post._id}">
    <div class="card-body">
      <div class="post-head">
        <a href="/profile.html?username=${post.author.username}"><img class="avatar" src="${post.author.avatar}" alt="${post.author.name}"></a>
        <div><a href="/profile.html?username=${post.author.username}"><strong>${post.author.name}</strong></a><br><span class="muted">@${post.author.username} - ${timeAgo(post.createdAt)}</span></div>
      </div>
      <p>${post.content}</p>
      <div>${(post.tags || []).map((tag) => `<span class="tag">#${tag}</span>`).join('')}</div>
    </div>
    ${post.image ? `<a href="/post.html?id=${post._id}"><img class="post-img" src="${post.image}" alt="Post image" loading="lazy"></a>` : ''}
    <div class="card-body post-actions">
      <button class="btn ghost like-btn" data-id="${post._id}">Like - ${post.likeCount}</button>
      <a class="btn ghost" href="/post.html?id=${post._id}">Comments - ${post.commentCount}</a>
      <a class="btn" href="/profile.html?username=${post.author.username}">View Profile</a>
    </div>
  </article>`;

const wireLikes = () => {
  document.querySelectorAll('.like-btn').forEach((button) => {
    button.addEventListener('click', async () => {
      if (!API.user) return location.assign('/login.html');
      try {
        const { post } = await API.request(`/posts/${button.dataset.id}/like`, { method: 'POST' });
        button.textContent = `Like - ${post.likeCount}`;
      } catch (error) {
        toast(error.message);
      }
    });
  });
};

const loadFeed = async () => {
  const target = document.querySelector('#feed');
  if (!target) return;
  target.innerHTML = '<div class="skeleton"></div><div class="skeleton"></div>';
  try {
    const search = document.querySelector('#searchInput')?.value || qs('search') || '';
    const { posts } = await API.request(`/posts${search ? `?search=${encodeURIComponent(search)}` : ''}`);
    target.innerHTML = posts.map(postCard).join('');
    wireLikes();
  } catch (error) {
    target.innerHTML = `<p class="muted">${error.message}</p>`;
  }
};

if (localStorage.getItem('socialsphere_theme') === 'dark') document.documentElement.classList.add('dark');
document.addEventListener('DOMContentLoaded', () => {
  syncSession().finally(() => {
    renderNav();
    renderFooter();
    document.querySelector('#searchForm')?.addEventListener('submit', (event) => { event.preventDefault(); loadFeed(); });
    loadFeed();
  });
});
