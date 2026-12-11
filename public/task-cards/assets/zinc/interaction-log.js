(() => {
  const log = document.querySelector('#experiment-log');
  const list = log.querySelector('#log-records');
  const scroller = log.querySelector('.log-scroll');
  const jump = log.querySelector('#log-jump');
  const status = log.querySelector('#log-count');
  const source = 'assets/zinc/interaction-log.en.json.gz';

  function element(tag, className, value) {
    const node = document.createElement(tag);
    if (className) node.className = className;
    if (value !== undefined) node.textContent = value;
    return node;
  }

  // The API serialises these two fields as JSON strings. Expand them for reading.
  function displayField(key, value) {
    if ((key === 'content' || key === 'arguments') && typeof value === 'string' && value.startsWith('{')) {
      try { return JSON.parse(value); } catch { return value; }
    }
    return value;
  }

  function disclosure(label, payload) {
    const details = element('details', 'log-message');
    details.append(element('summary', '', label));
    details.addEventListener('toggle', () => {
      if (details.open && !details.querySelector('pre')) {
        const pre = element('pre', '', JSON.stringify(payload, displayField, 2));
        pre.tabIndex = 0;
        pre.setAttribute('aria-label', label);
        details.append(pre);
      }
    });
    return details;
  }

  function render(records) {
    const items = document.createDocumentFragment();
    const options = document.createDocumentFragment();
    options.append(new Option('Select a record…', ''));
    for (const { request, response, receipt } of records) {
      const number = String(receipt.sequence).padStart(3, '0');
      const instrument = receipt.args.instrument;
      const item = element('li', 'log-record');
      const heading = element('h3', 'log-record-heading');
      heading.append(element('span', 'log-number', '#' + number), element('code', '', receipt.action));
      if (instrument) heading.append(element('span', 'log-instrument', instrument));
      const meta = element('div', 'log-record-meta');
      const time = element('time', '', receipt.created_at.slice(11, 23));
      time.dateTime = receipt.created_at;
      meta.append(heading, time);
      item.append(meta, element('p', 'log-note', receipt.note));
      if (!receipt.accepted) {
        const error = element('p', 'log-error');
        error.append(element('strong', '', 'Rejected'), document.createTextNode(' · ' + receipt.error));
        item.append(error);
      }
      const messages = element('div', 'log-messages');
      messages.append(disclosure('Request to model', request),
                      disclosure('Model tool call', response),
                      disclosure('Lab receipt', receipt));
      item.append(messages);
      items.append(item);
      options.append(new Option('#' + number + ' · ' + receipt.action, String(receipt.sequence)));
    }
    list.append(items);
    jump.append(options);
    status.textContent = records.length + ' records';
    scroller.hidden = false;
    jump.parentElement.hidden = false;
    jump.addEventListener('change', () => {
      if (!jump.value) return;
      const row = list.children[Number(jump.value) - 1];
      scroller.scrollTop += row.getBoundingClientRect().top - scroller.getBoundingClientRect().top - scroller.clientTop;
      jump.value = '';
    });
  }

  async function load() {
    try {
      const response = await fetch(source);
      if (!response.ok) throw new Error('Archive unavailable');
      const data = await response.blob();
      const signature = new Uint8Array(await data.slice(0, 2).arrayBuffer());
      const input = signature[0] === 31 && signature[1] === 139
        ? data.stream().pipeThrough(new DecompressionStream('gzip'))
        : data.stream();
      render(await new Response(input).json());
    } catch {
      const download = element('a', '', 'Download records (gzip JSON)');
      download.href = source;
      download.download = '';
      const retry = element('button', 'log-retry', 'Retry');
      retry.type = 'button';
      retry.addEventListener('click', () => {
        status.textContent = 'Loading records…';
        load();
      });
      status.replaceChildren('Could not load the log. ', retry, ' · ', download);
    }
  }

  if ('IntersectionObserver' in window) {
    const observer = new IntersectionObserver(entries => {
      if (entries.some(entry => entry.isIntersecting)) {
        observer.disconnect();
        load();
      }
    }, { rootMargin: '360px' });
    observer.observe(log);
  } else {
    load();
  }
})();
