export function initGlobalSearch() {
  const form = document.getElementById('globalSearchForm');
  const input = document.getElementById('globalSearchInput');
  const category = document.getElementById('globalSearchCategory');

  form?.addEventListener('submit', (event) => {
    event.preventDefault();
    const query = input?.value.trim() || '';
    const selectedCategory = category?.value || 'all';
    alert(`Search submitted: ${query || 'All items'} in ${selectedCategory}`);
  });
}
