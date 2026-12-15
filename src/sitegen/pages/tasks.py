"""Interactive tasks catalogue."""


def tasks():
    return '''<main id="main" tabindex="-1">
    <h1 class="sr-only">Scientific Tasks</h1>
    <section id="task-cards" class="task-catalogue" aria-label="Scientific tasks">
      <iframe id="task-catalogue-frame" src="task-cards/index.html?embed=1&amp;v=plate-1" title="Interactive AISLE task catalogue" allowfullscreen></iframe>
    </section></main>'''
