(() => {
  const main = document.querySelector('.task-detail-main');
  if (!main) return;
  const plate = location.port === '9880';
  const home = plate ? '../screens/benchflow-4/Home.html' : '../index.html';
  const leaderboard = plate ? '../screens/benchflow-4/Leaderboard.html' : '../leaderboard.html';
  const tasks = plate ? '../screens/benchflow-4/Tasks.html' : '../tasks.html';
  const contribute = plate ? '../screens/benchflow-4/Contribute.html' : '../contribute.html';
  const logo = plate ? '../dist/assets/brand/aisle-orbital.svg' : '../assets/brand/aisle-orbital.svg';
  main.id = 'main';
  main.tabIndex = -1;
  document.body.insertAdjacentHTML('afterbegin', `
    <a class="task-skip" href="#main">Skip to content</a>
    <header class="task-site-header">
      <a class="task-brand" aria-label="AISLE – AI Scientists' Last Exam" href="${home}">
        <img src="${logo}" alt="" width="80" height="60">
        <span>AISLE</span>
      </a>
      <nav aria-label="Main navigation">
        <a href="${home}">Home</a>
        <a href="${leaderboard}">Leaderboard</a>
        <a href="${tasks}" aria-current="page">Tasks</a>
        <a href="${contribute}">Contribute</a>
      </nav>
      <a class="task-slack" href="https://join.slack.com/t/teamaisle/shared_invite/zt-4jflu8jwl-3ENRrTJ5ULf~qSuoJeCpNw" target="_blank" rel="noopener noreferrer" aria-label="Join AISLE on Slack" title="Join AISLE on Slack"><svg width="24" height="24" viewBox="0 0 24 24" aria-hidden="true"><use href="../assets/brand/slack.svg#mark"/></svg></a>
    </header>`);
  if (plate) {
    document.querySelectorAll('a[href*="tasks.html"]').forEach(link => { link.href = tasks; });
  }
  const back = main.querySelector('.back-link');
  const params = new URLSearchParams(location.search);
  const view = params.get('view');
  if (back && ['cards', 'list'].includes(view)) {
    const url = new URL(tasks, location.href);
    url.searchParams.set('view', view);
    if (params.get('q')) url.searchParams.set('q', params.get('q'));
    url.hash = new URL(back.href).hash || 'task-cards';
    back.href = url.href;
    back.textContent = view === 'cards' ? '← Back to task cards' : '← Back to task list';
  }
  document.querySelector('.task-skip')?.addEventListener('click', () => {
    requestAnimationFrame(() => main.focus());
  });
})();
