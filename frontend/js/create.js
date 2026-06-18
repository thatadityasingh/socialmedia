document.addEventListener('DOMContentLoaded', () => {
  const form = document.querySelector('#createPostForm');
  if (!form) return;
  if (!API.user) location.assign('/login.html');
  form.addEventListener('submit', async (event) => {
    event.preventDefault();
    const data = new FormData(form);
    try {
      const result = await API.request('/posts', {
        method: 'POST',
        body: { content: data.get('content'), image: data.get('image'), tags: data.get('tags') }
      });
      location.href = `/post.html?id=${result.post._id}`;
    } catch (error) {
      toast(error.message);
    }
  });
});
