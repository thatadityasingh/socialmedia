document.addEventListener('DOMContentLoaded', async () => {
  const target = document.querySelector('#postDetail');
  if (!target) return;
  target.innerHTML = '<div class="skeleton"></div>';
  try {
    const { post } = await API.request(`/posts/${qs('id')}`);
    target.innerHTML = `
      ${postCard(post)}
      <section class="card card-body stack">
        <h2>Conversation</h2>
        ${API.user ? `<form id="commentForm" class="stack"><textarea name="text" placeholder="Write a comment" required></textarea><button class="btn">Comment</button></form>` : '<p class="muted">Login to comment.</p>'}
        <div id="comments" class="stack">${post.comments.map((comment) => `<div class="post-head"><img class="avatar" src="${comment.user.avatar}" alt="${comment.user.name}"><div><strong>${comment.user.name}</strong><p>${comment.text}</p></div></div>`).join('') || '<p class="muted">No comments yet.</p>'}</div>
      </section>`;
    wireLikes();
    document.querySelector('#commentForm')?.addEventListener('submit', async (event) => {
      event.preventDefault();
      const text = new FormData(event.target).get('text');
      await API.request(`/posts/${post._id}/comments`, { method: 'POST', body: { text } });
      toast('Comment added');
      location.reload();
    });
  } catch (error) {
    target.innerHTML = `<p class="muted">${error.message}</p>`;
  }
});
