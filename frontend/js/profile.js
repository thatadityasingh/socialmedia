document.addEventListener('DOMContentLoaded', async () => {
  const target = document.querySelector('#profilePage');
  if (!target) return;
  target.innerHTML = '<div class="skeleton"></div>';
  try {
    const username = qs('username') || API.user?.username || 'mayacreates';
    const { profile, posts } = await API.request(`/profiles/${username}`);
    const isMe = API.user?.username === profile.username;
    target.innerHTML = `
      <section class="card">
        <img class="profile-cover" src="${profile.cover}" alt="${profile.name} cover">
        <div class="profile-top">
          <img class="avatar" src="${profile.avatar}" alt="${profile.name}">
          <div><h1>${profile.name}</h1><p class="muted">@${profile.username}</p><p>${profile.bio}</p><p class="muted">${profile.location || ''} ${profile.website ? `- ${profile.website}` : ''}</p></div>
          ${API.user && !isMe ? `<button class="btn" id="followBtn">Follow</button>` : `<a class="btn ghost" href="/create.html">Create Post</a>`}
        </div>
      </section>
      <div class="stat-grid">
        <div class="card stat"><strong>${posts.length}</strong><span>Posts</span></div>
        <div class="card stat"><strong>${profile.followers.length}</strong><span>Followers</span></div>
        <div class="card stat"><strong>${profile.following.length}</strong><span>Following</span></div>
      </div>
      <section class="stack">${posts.map(postCard).join('') || '<p class="muted">No posts yet.</p>'}</section>`;
    wireLikes();
    document.querySelector('#followBtn')?.addEventListener('click', async () => {
      const data = await API.request(`/profiles/${profile.username}/follow`, { method: 'POST' });
      toast(data.following ? 'Following profile' : 'Unfollowed profile');
    });
  } catch (error) {
    target.innerHTML = `<p class="muted">${error.message}</p>`;
  }
});
