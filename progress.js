(() => {
  const section = document.createElement('section');
  section.id = 'progress';
  section.hidden = true;
  document.querySelector('main').append(section);
  const button = Array.from(document.querySelectorAll('.app158-open'))
    .find(element => element.textContent.startsWith('New inspection'));
  button.textContent = 'Progress Inspection / 工程進度記錄';
  button.classList.add('progress-open');

  let record = null;
  let pending = Promise.resolve();
  let preview = false;
  let previewUrls = [];

  function showError(error) {
    console.error('Progress inspection:', error);
    alert('Progress inspection failed: ' + (error.message || error));
  }
  function filename(data) {
    if (!data || !/^\d{4}-\d{2}-\d{2}$/.test(data.date || '')) return '';
    const name = (data.recorder || '').trim().replace(/[\\/:*?"<>|\x00-\x1f]/g, '-').replace(/[. ]+$/g, '');
    return name ? data.date.replace(/-/g, '') + '_Progress Record_' + name : '';
  }
  function createRecord() {
    const now = new Date();
    const date = [now.getFullYear(), String(now.getMonth() + 1).padStart(2, '0'), String(now.getDate()).padStart(2, '0')].join('-');
    return {
      id: 'PROGRESS-' + crypto.randomUUID(),
      date,
      results: {},
      progress: { date, recorder: '', entries: [] }
    };
  }
  function persist() {
    const snapshot = structuredClone(record);
    snapshot.date = snapshot.progress.date;
    const write = () => rq(q('reports', 'readwrite').put(snapshot));
    pending = pending.then(write, write);
    return pending;
  }
  function action(work) {
    Promise.resolve().then(work).catch(showError);
  }
  function label(parent, title, element, value, update) {
    const wrapper = document.createElement('label');
    wrapper.textContent = title;
    element.value = value || '';
    element.addEventListener('input', () => {
      update(element.value);
      action(persist);
    });
    wrapper.append(element);
    parent.append(wrapper);
    return wrapper;
  }
  function input(type) {
    const element = document.createElement('input');
    element.type = type;
    return element;
  }
  function makeButton(text, handler, className) {
    const element = document.createElement('button');
    element.type = 'button';
    element.textContent = text;
    if (className) element.className = className;
    element.onclick = () => action(handler);
    return element;
  }
  async function entryPhotos(entry) {
    return rq(q('photos').index('ri').getAll([record.id, 'PROGRESS:' + entry.id]));
  }
  async function preparePhoto(file) {
    const bitmap = await createImageBitmap(file, { imageOrientation: 'from-image' });
    const scale = Math.min(1, 1280 / Math.max(bitmap.width, bitmap.height));
    const canvas = document.createElement('canvas');
    canvas.width = Math.round(bitmap.width * scale);
    canvas.height = Math.round(bitmap.height * scale);
    canvas.getContext('2d').drawImage(bitmap, 0, 0, canvas.width, canvas.height);
    bitmap.close();
    return new Promise((resolve, reject) => canvas.toBlob(
      blob => blob ? resolve(blob) : reject(new Error('Could not process photo.')), 'image/jpeg', 0.7));
  }
  async function refreshPhotos(container, entry) {
    container.replaceChildren();
    const stored = await entryPhotos(entry);
    stored.sort((a, b) => a.capturedAt.localeCompare(b.capturedAt) || a.id.localeCompare(b.id));
    for (const photo of stored) {
      const thumbnail = document.createElement('div');
      thumbnail.className = 'thumb';
      const wrapper = document.createElement('div');
      wrapper.className = 'thumb-wrap';
      const image = document.createElement('img');
      const url = URL.createObjectURL(photo.blob);
      image.src = url;
      image.alt = 'Progress photo';
      image.onload = image.onerror = () => URL.revokeObjectURL(url);
      const remove = makeButton('×', async () => {
        if (!confirm('Remove this progress photo?')) return;
        await rq(q('photos', 'readwrite').delete(photo.id));
        await refreshPhotos(container, entry);
      }, 'delete-photo');
      remove.setAttribute('aria-label', 'Delete progress photo');
      const time = document.createElement('small');
      time.textContent = fmt(photo.capturedAt);
      wrapper.append(image, remove);
      thumbnail.append(wrapper, time);
      container.append(thumbnail);
    }
  }
  async function render() {
    section.replaceChildren();
    const details = document.createElement('div');
    details.className = 'panel form';
    label(details, 'RSS recorder name / 記錄人姓名', input('text'), record.progress.recorder,
      value => { record.progress.recorder = value; });
    label(details, 'Inspection date / 檢查日期', input('date'), record.progress.date,
      value => { record.progress.date = value; });
    const weather = document.createElement('select');
    for (const [value, text] of WEATHER_OPTIONS) {
      const option = document.createElement('option');
      option.value = value;
      option.textContent = text;
      weather.append(option);
    }
    let otherWeather;
    label(details, 'Weather / 天氣', weather, record.progress.weather, value => {
      record.progress.weather = value;
      otherWeather.hidden = value !== 'Other';
    });
    otherWeather = label(details, 'Other weather / 其他天氣', input('text'), record.progress.weatherOther,
      value => { record.progress.weatherOther = value; });
    otherWeather.hidden = record.progress.weather !== 'Other';
    section.append(details);
    const entries = document.createElement('div');
    section.append(entries);
    for (const [index, entry] of record.progress.entries.entries()) {
      const card = document.createElement('div');
      card.className = 'panel progress-entry';
      const heading = document.createElement('h3');
      heading.textContent = 'Location ' + (index + 1);
      card.append(heading);
      label(card, 'Location / 地點', input('text'), entry.location, value => { entry.location = value; });
      label(card, 'Progress description / 工程進度描述', document.createElement('textarea'), entry.description,
        value => { entry.description = value; });
      const photoLabel = document.createElement('label');
      photoLabel.className = 'photo';
      photoLabel.textContent = 'Take or add photos / 拍照或選取相片';
      const file = input('file');
      file.accept = 'image/*';
      file.multiple = true;
      photoLabel.append(file);
      const thumbnails = document.createElement('div');
      thumbnails.className = 'photos';
      file.onchange = () => action(async () => {
        for (const item of file.files) {
          const blob = await preparePhoto(item);
          await rq(q('photos', 'readwrite').put({
            id: crypto.randomUUID(), reportId: record.id, itemId: 'PROGRESS:' + entry.id,
            blob, capturedAt: new Date().toISOString()
          }));
        }
        file.value = '';
        await persist();
        await refreshPhotos(thumbnails, entry);
        toast('Progress photos saved offline');
      });
      card.append(photoLabel, thumbnails);
      card.append(makeButton('Remove location / 刪除地點', async () => {
        if (!confirm('Remove this location and its photos?')) return;
        await pending;
        const transaction = db.transaction(['reports', 'photos'], 'readwrite');
        const updated = structuredClone(record);
        updated.progress.entries = updated.progress.entries.filter(item => item.id !== entry.id);
        transaction.objectStore('reports').put(updated);
        const cursor = transaction.objectStore('photos').index('ri')
          .openCursor(IDBKeyRange.only([record.id, 'PROGRESS:' + entry.id]));
        cursor.onsuccess = () => {
          if (cursor.result) { cursor.result.delete(); cursor.result.continue(); }
        };
        await new Promise((resolve, reject) => {
          transaction.oncomplete = resolve;
          transaction.onerror = transaction.onabort = () => reject(transaction.error);
        });
        record.progress.entries = updated.progress.entries;
        await render();
      }, 'app158-remove-entry'));
      entries.append(card);
      await refreshPhotos(thumbnails, entry);
    }
    const actions = document.createElement('div');
    actions.className = 'app158-actions';
    actions.append(
      makeButton('Add location / 新增地點', async () => {
        record.progress.entries.push({ id: crypto.randomUUID(), location: '', description: '' });
        await persist();
        await render();
      }),
      makeButton('Save / 儲存', async () => { await persist(); toast('Progress record saved offline'); }),
      makeButton('Download Word / 下載 Word', downloadWord),
      makeButton('Print or save PDF / 列印或儲存 PDF', printReport),
      makeButton('New progress record / 新進度記錄', async () => {
        if (!confirm('Start a new progress record? The current record will be saved.')) return;
        await persist();
        record = createRecord();
        await persist();
        await render();
      })
    );
    section.append(actions);
  }
  async function openProgress() {
    if (!record) {
      record = createRecord();
      await persist();
    }
    preview = false;
    view('progress');
    $('back').hidden = false;
    $('saved').hidden = false;
    $('title').textContent = 'Progress Inspection / 工程進度記錄';
    await render();
  }
  async function downloadWord() {
    const base = filename(record.progress);
    if (!base) throw new Error('Enter the inspection date and RSS recorder name before creating the Word file.');
    await persist();
    const snapshot = structuredClone(record);
    const data = snapshot.progress;
    const weather = data.weather === 'Other' ? (data.weatherOther || 'Other') : (data.weather || 'Not specified');
    const sections = [];
    for (const [index, entry] of data.entries.entries()) {
      const stored = await rq(q('photos').index('ri').getAll([snapshot.id, 'PROGRESS:' + entry.id]));
      stored.sort((a, b) => a.capturedAt.localeCompare(b.capturedAt) || a.id.localeCompare(b.id));
      sections.push({
        title: 'Location ' + (index + 1) + ': ' + (entry.location || '—'),
        lines: ['Progress description: ' + (entry.description || '—')],
        photos: stored
      });
    }
    await ReportWord.download({
      filename: base, title: 'Progress Record',
      metadata: [['Date', data.date], ['RSS recorder', data.recorder], ['Weather', weather]],
      sections
    });
  }
  async function printReport() {
    const base = filename(record.progress);
    if (!base) throw new Error('Enter the inspection date and RSS recorder name before creating the PDF.');
    await persist();
    const report = $('report');
    report.replaceChildren();
    const header = document.createElement('div');
    header.className = 'report-header';
    const title = document.createElement('div');
    title.className = 'report-title';
    const heading = document.createElement('h1');
    heading.textContent = 'Progress Record';
    const mark = document.createElement('div');
    mark.className = 'arup-page-mark';
    mark.setAttribute('aria-hidden', 'true');
    mark.textContent = 'ARUP';
    title.append(heading);
    header.append(title, mark);
    const metadata = document.createElement('p');
    const weather = record.progress.weather === 'Other' ? (record.progress.weatherOther || 'Other') : (record.progress.weather || 'Not specified');
    metadata.textContent = 'Date: ' + record.progress.date + '    RSS recorder: ' + record.progress.recorder + '    Weather: ' + weather;
    report.append(header, metadata);
    for (const [index, entry] of record.progress.entries.entries()) {
      const block = document.createElement('section');
      block.className = 'progress-report-entry';
      const title = document.createElement('h2');
      title.textContent = 'Location ' + (index + 1) + ': ' + entry.location;
      const description = document.createElement('p');
      description.textContent = entry.description;
      block.append(title, description);
      const gallery = document.createElement('div');
      gallery.className = 'progress-report-photos';
      const stored = await entryPhotos(entry);
      stored.sort((a, b) => a.capturedAt.localeCompare(b.capturedAt) || a.id.localeCompare(b.id));
      for (const photo of stored) {
        const figure = document.createElement('figure');
        const image = document.createElement('img');
        const url = URL.createObjectURL(photo.blob);
        previewUrls.push(url);
        image.src = url;
        image.alt = 'Progress photo';
        const caption = document.createElement('figcaption');
        caption.textContent = fmt(photo.capturedAt);
        figure.append(image, caption);
        gallery.append(figure);
      }
      block.append(gallery);
      report.append(block);
    }
    preview = true;
    view('report');
    $('back').hidden = false;
    $('saved').hidden = true;
    $('title').textContent = 'Progress PDF Preview';
    await Promise.all(Array.from(report.querySelectorAll('img'), image => image.decode()));
    const oldTitle = document.title;
    const restore = () => { document.title = oldTitle; window.removeEventListener('afterprint', restore); };
    window.addEventListener('afterprint', restore);
    setTimeout(() => { document.title = base; window.print(); }, 300);
  }
  const previousView = view;
  view = name => {
    previousView(name);
    section.hidden = name !== 'progress';
  };
  const previousBack = $('back').onclick;
  $('back').onclick = () => {
    if (preview && !$('report').hidden) {
      preview = false;
      for (const url of previewUrls) URL.revokeObjectURL(url);
      previewUrls = [];
      action(openProgress);
    } else if (!section.hidden) {
      action(async () => { await persist(); home(); });
    } else {
      previousBack();
    }
  };
  button.onclick = () => action(openProgress);
  const previousSaved = saved;
  saved = async () => {
    await pending;
    await previousSaved();
    const reports = await rq(q('reports').getAll());
    reports.forEach((item, index) => {
      if (!item.progress) return;
      const card = $('reports').children[index];
      if (!card) return;
      card.querySelector('b').textContent = filename(item.progress) || 'Progress record (name or date missing)';
      card.querySelector('div').textContent = item.progress.date || '';
      card.querySelector('.open-report').onclick = () => {
        record = item;
        action(openProgress);
      };
      const deleteButton = card.querySelector('.delete-report');
      const deleteReport = deleteButton.onclick;
      deleteButton.onclick = () => action(async () => {
        await deleteReport();
        if (record && record.id === item.id && !await rq(q('reports').get(item.id))) record = null;
      });
    });
  };
  $('saved').onclick = () => action(saved);
})();
