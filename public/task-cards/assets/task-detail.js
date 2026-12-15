(() => {
  const main = document.querySelector('.task-detail-main');
  if (!main) return;
  const plate = location.port === '9880';
  const home = plate ? '../screens/benchflow-4/Home.html' : '../index.html';
  const leaderboard = plate ? '../screens/benchflow-4/Leaderboard.html' : '../leaderboard.html';
  const tasks = plate ? '../screens/benchflow-4/Tasks.html' : '../tasks.html';
  const contribute = plate ? '../screens/benchflow-4/Contribute.html' : '../contribute.html';
  const logo = plate ? '../dist/assets/brand/aisle-orbital.svg' : '../assets/brand/aisle-logo-white.svg';
  main.id = 'task-detail-content';
  document.body.insertAdjacentHTML('afterbegin', `
    <a class="task-skip" href="#task-detail-content">Skip to content</a>
    <header class="task-site-header">
      <a class="task-brand" href="${home}" aria-label="AISLE home">
        <img src="${logo}" alt="AISLE orbital logo" width="28" height="28">
        <span>AI Scientists' Last Exam</span>
      </a>
      <nav aria-label="Main navigation">
        <a href="${home}">Home</a>
        <a href="${leaderboard}">Leaderboard</a>
        <a href="${tasks}" aria-current="page">Tasks</a>
        <a href="${contribute}">Contribute</a>
      </nav>
    </header>`);
  if (plate) {
    document.querySelectorAll('a[href*="tasks.html"]').forEach(link => { link.href = tasks; });
  }
})();
