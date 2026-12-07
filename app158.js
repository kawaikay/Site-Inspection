(() => {
  const groups = [
    { title: 'Foundation and ELS', items: [
      ['F7', 'Setting out of pile'], ['F8', 'Predrill'], ['F9', 'Founding stratum'],
      ['F10', 'Grouting'], ['F11', 'Cleaning of pile base'], ['F12', 'Rebar and concreting'],
      ['F13', 'Interface core'], ['F14', 'Proof test'], ['QE1', 'Location of planking'],
      ['QE2', 'Installation of planking'], ['QE5', 'Erection of struts'],
      ['QE6', 'Preloading of struts'], ['QE7', 'Excavation works'],
      ['QE8', 'Backfilling works'], ['QE9', 'Monitoring works']
    ] },
    { title: 'Concrete', items: [
      ['QC1', 'Locations and sizes of essential elements'], ['QC2', 'Verifying quality of rebar'],
      ['QC3', 'Fixing of rebar'], ['QC4', 'Verifying quality of concrete'],
      ['QC5', 'Placing, compaction and curing of concrete'],
      ['QC6', 'Placing, compaction and curing of concrete for transfer structure'],
      ['QC7', 'Temporary formwork and falsework'], ['QC8', 'Verifying concrete condition'],
      ['QC9', 'Verifying quality of couplers'], ['QC10', 'Verifying cast-in embeds or anchors'],
      ['QC11', 'Verifying in-situ concrete strength'], ['QC12', 'Stressing and grouting of PT tendons']
    ] },
    { title: 'Steelwork', items: [
      ['QS1', 'Steelwork material'], ['QS2', 'Steelwork fabrication'], ['QS3', 'Steelwork installation'],
      ['QS4', 'Torque test'], ['QS5', 'NDT'], ['QS6', 'Bondek']
    ] },
    { title: 'Facade and curtain wall', items: [
      ['QFC1', 'Material on site'], ['QFC2', 'Setting out'], ['QFC3', 'Embed installation'],
      ['QFC4', 'Torque test'], ['QFC5', 'NDT'], ['QFC6', 'Unitized curtain wall panel installation'],
      ['QFC7', 'Glass panel / glass doors / aluminium cladding and louvres / glass balustrade installation'],
      ['QFC8', 'QAQC documents / submissions'], ['QFC9', 'Routine site walk']
    ] }
  ];
  const allItems = groups.flatMap(group => group.items);
  const frequencies = [
    ['5', 'Full time on site'], ['4.4', 'Five visits every week'],
    ['4.3', 'Four visits every week'], ['4.2', 'Three visits every week'],
    ['4.1', 'Two visits every week'], ['4', 'One visit every week'],
    ['3', 'Fortnightly visits'], ['2', 'Monthly visit'], ['1', 'As and when required']
  ];
  const section = document.createElement('section');
  section.id = 'app158';
  section.hidden = true;
  document.querySelector('main').append(section);
  const openButton = document.createElement('button');
  openButton.className = 'app158-open';
  openButton.textContent = 'APP-158 Quality Inspection / 質量監督檢查';
  $('cats').before(openButton);
  const safetyButton = document.createElement('button');
  safetyButton.className = 'safety-open';
  safetyButton.textContent = 'Safety Inspection / 安全檢查';
  openButton.before(safetyButton);
  const newButton = document.createElement('button');
  newButton.className = 'app158-open';
  newButton.textContent = 'New inspection / 新檢查';
  openButton.after(newButton);
  newButton.onclick = () => $('new').click();
  const safetyDetails = document.querySelector('#home .panel.form');
  const safetyActions = document.querySelector('#home .panel.actions');
  document.title = 'Safety, Quality and Progress Inspection';
  let safetyOpen = false;
  function showSafetyCategories(show) {
    safetyOpen = show;
    $('cats').hidden = !show;
    safetyDetails.hidden = !show;
    safetyActions.hidden = !show;
    safetyButton.hidden = show;
    openButton.hidden = show;
    newButton.hidden = show;
    $('back').hidden = !show;
    $('title').textContent = show ? 'Safety Inspection / 安全檢查' : 'Safety, Quality and Progress Inspection / 安全、質量及工程進度檢查';
  }
  const originalHome = home;
  home = restoreCategory => {
    originalHome(restoreCategory);
    showSafetyCategories(!!restoreCategory);
  };
  safetyButton.onclick = () => {
    header();
    showSafetyCategories(true);
  };

  const originalView = view;
  view = name => {
    originalView(name);
    section.hidden = name !== 'app158';
  };
  const originalBack = $('back').onclick;
  $('back').onclick = () => {
    if (!section.hidden) {
      saveQuality().then(() => home()).catch(showError);
    } else if (!$('home').hidden && safetyOpen) {
      home();
    } else {
      originalBack();
    }
  };

  function quality() {
    if (!state.app158) state.app158 = { name: state.inspector || '', grade: '', date: state.date || '', frequency: '', items: {} };
    return state.app158;
  }
  function safeFilenamePart(value) {
    return (value || '').trim().replace(/[\\/:*?"<>|\x00-\x1f]/g, '-').replace(/[. ]+$/g, '');
  }
  function qualityFileBase(data) {
    if (!data || !/^\d{4}-\d{2}-\d{2}$/.test(data.date || '')) return '';
    const grade = safeFilenamePart(data.grade);
    const name = safeFilenamePart(data.name);
    return grade && name ? data.date.replace(/-/g, '') + '_APP158 Form_' + grade + '_' + name : '';
  }
  const originalSaved = saved;
  saved = async () => {
    await originalSaved();
    const reports = await rq(q('reports').getAll());
    const cards = $('reports').children;
    reports.forEach((report, index) => {
      const name = qualityFileBase(report.app158);
      if (name && cards[index]) {
        cards[index].querySelector('b').textContent = name;
        cards[index].querySelector('div').textContent = report.app158.date;
      }
    });
  };
  $('saved').onclick = saved;
  function itemData(id) {
    const item = quality().items[id] || (quality().items[id] = { status: 'NA', location: '', remark: '' });
    if (!item.status) item.status = 'NA';
    return item;
  }
  function inspectionEntries(item) { return [item, ...(item.entries || [])]; }
  function photoKey(id, entry) { return 'APP158:' + id + (entry.photoId ? ':' + entry.photoId : ''); }
  function showError(error) {
    console.error('APP-158:', error);
    alert('APP-158 operation failed: ' + (error.message || error));
  }
  async function saveQuality() { await save(); }
  function field(parent, label, element, value, update) {
    const wrapper = document.createElement('label');
    wrapper.textContent = label;
    element.value = value || '';
    element.addEventListener('input', () => update(element.value));
    wrapper.append(element);
    parent.append(wrapper);
  }
  function makeInput(type) {
    const input = document.createElement('input');
    input.type = type;
    return input;
  }
  async function refreshPhotos(container, id, key) {
    container.replaceChildren();
    const stored = await photos(key);
    for (const photo of stored) {
      const thumb = document.createElement('div');
      thumb.className = 'thumb';
      const image = document.createElement('img');
      const url = URL.createObjectURL(photo.blob);
      image.src = url;
      image.alt = id + ' inspection photo';
      image.onload = () => URL.revokeObjectURL(url);
      image.onerror = () => URL.revokeObjectURL(url);
      const time = document.createElement('small');
      time.textContent = fmt(photo.capturedAt);
      const remove = document.createElement('button');
      remove.type = 'button';
      remove.className = 'delete-photo';
      remove.textContent = '×';
      remove.setAttribute('aria-label', 'Delete photo');
      remove.onclick = async () => {
        if (!confirm('Remove this APP-158 photo?')) return;
        try {
          await rq(q('photos', 'readwrite').delete(photo.id));
          await refreshPhotos(container, id, key);
        } catch (error) { showError(error); }
      };
      const wrap = document.createElement('div');
      wrap.className = 'thumb-wrap';
      wrap.append(image, remove);
      thumb.append(wrap, time);
      container.append(thumb);
    }
  }
  async function removeEntry(id, item, entry) {
    const key = photoKey(id, entry);
    header();
    const updated = structuredClone(state);
    updated.app158.items[id].entries = updated.app158.items[id].entries.filter(candidate => candidate.photoId !== entry.photoId);
    await new Promise((resolve, reject) => {
      const transaction = db.transaction(['reports', 'photos'], 'readwrite');
      transaction.oncomplete = resolve;
      transaction.onabort = () => reject(transaction.error || new Error('Could not remove inspection entry.'));
      transaction.onerror = () => reject(transaction.error);
      transaction.objectStore('reports').put(updated);
      const request = transaction.objectStore('photos').index('ri').openCursor(IDBKeyRange.only([state.id, key]));
      request.onsuccess = () => {
        const cursor = request.result;
        if (cursor) {
          cursor.delete();
          cursor.continue();
        }
      };
    });
    item.entries = item.entries.filter(candidate => candidate.photoId !== entry.photoId);
  }
  function render() {
    const data = quality();
    section.replaceChildren();
    const panel = document.createElement('div');
    panel.className = 'panel';
    const title = document.createElement('h2');
    title.textContent = 'APP-158 quality supervision';
    const intro = document.createElement('p');
    intro.className = 'app158-intro';
    intro.textContent = 'Separate from the safety checklist. Results default to NA; change them to reflect actual inspection findings. Photos do not determine the result. Review all entries before signing and exporting.';
    panel.append(title, intro);
    const form = document.createElement('div');
    form.className = 'form';
    field(form, 'TCP name / 姓名', makeInput('text'), data.name, value => data.name = value);
    const grades = ['T1', 'T3', 'T4', 'T5'];
    const grade = document.createElement('select');
    for (const [value, text] of [['', 'Select grade'], ...grades.map(value => [value, value]), ['Other', 'Other / 其他']]) {
      const option = document.createElement('option');
      option.value = value;
      option.textContent = text;
      grade.append(option);
    }
    const otherGrade = makeInput('text');
    const customGrade = data.grade && !grades.includes(data.grade);
    let otherGradeLabel;
    field(form, 'Grade of TCP / 技術人員職級', grade, customGrade ? 'Other' : data.grade, value => {
      otherGradeLabel.hidden = value !== 'Other';
      data.grade = value === 'Other' ? otherGrade.value : value;
    });
    field(form, 'Other TCP grade / 其他職級', otherGrade, customGrade ? data.grade : '', value => data.grade = value);
    otherGradeLabel = form.lastElementChild;
    otherGradeLabel.hidden = !customGrade;
    const stream = document.createElement('select');
    for (const [value, label] of [['', 'Select stream'], ['AP', 'AP'], ['RSE', 'RSE'], ['RGE', 'RGE'], ['RC', 'RC']]) {
      const option = document.createElement('option');
      option.value = value;
      option.textContent = label;
      stream.append(option);
    }
    field(form, 'Supervision stream / 監督類別', stream, data.stream, value => data.stream = value);
    field(form, 'Inspection date / 檢查日期', makeInput('date'), data.date, value => data.date = value);
    const frequency = document.createElement('select');
    const options = [['', 'Select frequency'], ...frequencies.map(([value, description]) => [value, value + ' - ' + description])];
    if (data.frequency && !options.some(([value]) => value === data.frequency)) {
      options.push([data.frequency, 'Previously entered: ' + data.frequency]);
    }
    for (const [value, text] of options) {
      const option = document.createElement('option');
      option.value = value;
      option.textContent = text;
      frequency.append(option);
    }
    field(form, 'Frequency of inspection / 檢查頻率', frequency, data.frequency, value => data.frequency = value);
    panel.append(form);
    section.append(panel);
    for (const group of groups) {
      const groupPanel = document.createElement('div');
      groupPanel.className = 'panel';
      const heading = document.createElement('h3');
      heading.textContent = group.title;
      groupPanel.append(heading);
      for (const [id, description] of group.items) {
        const dataItem = itemData(id);
        const details = document.createElement('details');
        details.className = 'app158-item';
        const summary = document.createElement('summary');
        const status = document.createElement('span');
        status.className = 'app158-status';
        const updateStatus = () => {
          const count = inspectionEntries(dataItem).length;
          status.textContent = count === 1 ? ' — ' + dataItem.status : ' — ' + count + ' inspections';
        };
        summary.append(document.createTextNode(id + ' — ' + description), status);
        updateStatus();
        details.append(summary);
        const entriesContainer = document.createElement('div');
        const add = document.createElement('button');
        add.type = 'button';
        add.className = 'app158-add-entry';
        add.textContent = 'Add location / inspection / 新增位置或檢查';
        function renderEntries() {
          entriesContainer.replaceChildren();
          const entries = inspectionEntries(dataItem);
          entries.forEach((entry, index) => {
            const entryPanel = document.createElement('div');
            entryPanel.className = 'app158-entry';
            const heading = document.createElement('h4');
            heading.textContent = 'Inspection ' + (index + 1) + ' / 檢查 ' + (index + 1);
            entryPanel.append(heading);
            const select = document.createElement('select');
            for (const [value, label] of [['S', 'S — Satisfactory'], ['NS', 'NS — Not satisfactory'], ['NA', 'NA — Not applicable']]) {
              const option = document.createElement('option');
              option.value = value;
              option.textContent = label;
              select.append(option);
            }
            field(entryPanel, 'Result / 結果', select, entry.status, value => { entry.status = value; updateStatus(); });
            field(entryPanel, 'Location / details / 位置', makeInput('text'), entry.location, value => entry.location = value);
            field(entryPanel, 'Inspection time / 檢查時間', makeInput('time'), entry.time, value => entry.time = value);
            const remark = document.createElement('textarea');
            remark.rows = 3;
            remark.placeholder = 'Enter remarks or use phone keyboard dictation';
            field(entryPanel, 'Remedial action / remarks / 備註', remark, entry.remark, value => entry.remark = value);
            const photoLabel = document.createElement('label');
            photoLabel.className = 'photo';
            photoLabel.textContent = 'Take or add photos / 拍照或選取相片';
            const input = makeInput('file');
            input.hidden = true;
            input.accept = 'image/*';
            input.multiple = true;
            photoLabel.append(input);
            const thumbnails = document.createElement('div');
            thumbnails.className = 'photos';
            const key = photoKey(id, entry);
            thumbnails.dataset.photoKey = key;
            entryPanel.append(photoLabel, thumbnails);
            input.onchange = async () => {
              try {
                for (const file of input.files) {
                  const time = new Date().toISOString();
                  const blob = await prep(file, time, 'APP-158 ' + id);
                  if (!blob) throw new Error('Could not process photo');
                  await rq(q('photos', 'readwrite').put({ id: crypto.randomUUID(), reportId: state.id, itemId: key, blob, capturedAt: time }));
                }
                input.value = '';
                await saveQuality();
                await refreshPhotos(thumbnails, id, key);
                toast('APP-158 photo saved offline');
              } catch (error) { showError(error); }
            };
            if (index > 0) {
              const remove = document.createElement('button');
              remove.type = 'button';
              remove.className = 'app158-remove-entry';
              remove.textContent = 'Remove inspection / 刪除檢查';
              remove.onclick = async () => {
                if (!confirm('Remove this inspection and its photos?')) return;
                remove.disabled = true;
                try {
                  await removeEntry(id, dataItem, entry);
                  renderEntries();
                  updateStatus();
                  toast('Inspection removed');
                } catch (error) { showError(error); } finally { remove.disabled = false; }
              };
              entryPanel.append(remove);
            }
            entriesContainer.append(entryPanel);
            if (details.open) refreshPhotos(thumbnails, id, key).catch(showError);
          });
        }
        add.onclick = () => {
          if (!dataItem.entries) dataItem.entries = [];
          dataItem.entries.push({ photoId: crypto.randomUUID(), status: 'NA', location: '', time: '', remark: '' });
          renderEntries();
          updateStatus();
          entriesContainer.lastElementChild.querySelector('input[type=text]').focus();
        };
        details.append(entriesContainer, add);
        details.addEventListener('toggle', () => {
          if (details.open) {
            for (const thumbnails of entriesContainer.querySelectorAll('.photos')) {
              refreshPhotos(thumbnails, id, thumbnails.dataset.photoKey).catch(showError);
            }
          }
        });
        renderEntries();
        groupPanel.append(details);
      }
      section.append(groupPanel);
    }
    const actions = document.createElement('div');
    actions.className = 'panel app158-actions';
    for (const [label, action] of [
      ['Save / 儲存', saveQuality],
      ['E-Signature / 電子簽署', async () => {
        qualitySigning = true;
        signatureDraft = quality().signatureData || '';
        sigDialog.showModal();
        setTimeout(sizeSignatureCanvas, 30);
      }],
      ['Download APP-158 Word / 下載 Word', exportWord],
      ['PDF via Word / 使用 Word 轉存 PDF', async () => {
        alert('Open the downloaded APP-158 Word file in Word, then choose Save as PDF to retain the form layout.');
        await exportWord();
      }],
      ['Save and return / 儲存並返回', async () => { await saveQuality(); home(); }],
      ['New / 新檢查', async () => {
        if (!confirm('Start a new APP-158 inspection? The current record will be saved.')) return;
        await saveQuality();
        state = {
          id: 'INS-' + crypto.randomUUID(), reportRef: '', project: '', inspector: '',
          contractorRepresentatives: '', signatureData: '', signatureSignedAt: '',
          date: new Date().toISOString().slice(0, 10), weather: '', results: {}
        };
        home();
        openButton.click();
      }]
    ]) {
      const button = document.createElement('button');
      button.textContent = label;
      button.onclick = async () => {
        button.disabled = true;
        try { await action(); } catch (error) { showError(error); } finally { button.disabled = false; }
      };
      actions.append(button);
    }
    section.append(actions);
  }
  openButton.onclick = () => {
    header();
    render();
    view('app158');
    $('back').hidden = false;
    $('saved').hidden = true;
    $('title').textContent = 'APP-158 Quality Inspection';
    window.scrollTo(0, 0);
  };

  let qualitySigning = false;
  let signatureDraft = '';
  const originalSizeSignatureCanvas = sizeSignatureCanvas;
  sizeSignatureCanvas = () => {
    if (!qualitySigning) return originalSizeSignatureCanvas();
    const safetySignature = state.signatureData;
    try {
      state.signatureData = signatureDraft;
      originalSizeSignatureCanvas();
    } finally { state.signatureData = safetySignature; }
  };
  const safetyClear = $('clearSignature').onclick;
  const safetySave = $('saveSignature').onclick;
  const safetyDelete = $('deleteSignature').onclick;
  $('clearSignature').onclick = () => {
    if (!qualitySigning) return safetyClear();
    signatureDraft = '';
    sizeSignatureCanvas();
  };
  $('saveSignature').onclick = async () => {
    if (!qualitySigning) return safetySave();
    try {
      quality().signatureData = sigCanvas.toDataURL('image/png');
      quality().signatureSignedAt = new Date().toISOString();
      await saveQuality();
      sigDialog.close();
      toast('APP-158 signature saved');
    } catch (error) { showError(error); }
  };
  $('deleteSignature').onclick = async () => {
    if (!qualitySigning) return safetyDelete();
    if (!confirm('Delete APP-158 signature?')) return;
    try {
      quality().signatureData = '';
      quality().signatureSignedAt = '';
      await saveQuality();
      signatureDraft = '';
      sizeSignatureCanvas();
      toast('APP-158 signature deleted');
    } catch (error) { showError(error); }
  };
  sigDialog.addEventListener('close', () => { qualitySigning = false; });

  const W = 'http://schemas.openxmlformats.org/wordprocessingml/2006/main';
  const REL = 'http://schemas.openxmlformats.org/package/2006/relationships';
  const CT = 'http://schemas.openxmlformats.org/package/2006/content-types';
  function xml(text) {
    const doc = new DOMParser().parseFromString(text, 'application/xml');
    if (doc.getElementsByTagName('parsererror').length) throw new Error('Invalid template XML');
    return doc;
  }
  function children(node, name) {
    return Array.from(node.children).filter(child => child.namespaceURI === W && child.localName === name);
  }
  function markStream(doc, body, selected) {
    const headings = children(body, 'p').filter(p => p.textContent.includes('Record of Quality Supervision Carried Out by'));
    if (headings.length !== groups.length) throw new Error('Unexpected APP-158 stream headings.');
    for (const heading of headings) {
      const found = new Set();
      for (const run of children(heading, 'r')) {
        const texts = children(run, 't');
        if (texts.length !== 1) continue;
        const text = texts[0].textContent;
        const match = /\b(AP|RSE|RGE|RC)\b/.exec(text);
        if (!match) continue;
        const parts = [text.slice(0, match.index), match[0], text.slice(match.index + match[0].length)];
        for (let i = 0; i < parts.length; i++) {
          if (!parts[i]) continue;
          const replacement = run.cloneNode(true);
          const replacementText = children(replacement, 't')[0];
          replacementText.textContent = parts[i];
          replacementText.setAttributeNS('http://www.w3.org/XML/1998/namespace', 'xml:space', 'preserve');
          let properties = children(replacement, 'rPr')[0];
          if (!properties) {
            properties = doc.createElementNS(W, 'w:rPr');
            replacement.insertBefore(properties, replacement.firstChild);
          }
          for (const strike of children(properties, 'strike')) strike.remove();
          const strike = doc.createElementNS(W, 'w:strike');
          strike.setAttributeNS(W, 'w:val', i === 1 && match[0] !== selected ? '1' : '0');
          properties.append(strike);
          heading.insertBefore(replacement, run);
        }
        found.add(match[0]);
        run.remove();
      }
      if (found.size !== 4) throw new Error('Cannot locate all APP-158 stream options.');
    }
  }
  function setCell(cell, text, fontSize) {
    const doc = cell.ownerDocument;
    let paragraph = children(cell, 'p')[0];
    if (!paragraph) {
      paragraph = doc.createElementNS(W, 'w:p');
      cell.append(paragraph);
    }
    const oldRun = paragraph.getElementsByTagNameNS(W, 'r')[0];
    const properties = oldRun && children(oldRun, 'rPr')[0];
    const copiedProperties = properties && properties.cloneNode(true);
    for (const child of Array.from(paragraph.children)) {
      if (child.localName !== 'pPr' || child.namespaceURI !== W) paragraph.removeChild(child);
    }
    for (const extra of children(cell, 'p').slice(1)) cell.removeChild(extra);
    const run = doc.createElementNS(W, 'w:r');
    if (copiedProperties) run.append(copiedProperties);
    if (fontSize) {
      let properties = children(run, 'rPr')[0];
      if (!properties) {
        properties = doc.createElementNS(W, 'w:rPr');
        run.append(properties);
      }
      for (const name of ['sz', 'szCs']) {
        let size = children(properties, name)[0];
        if (!size) {
          size = doc.createElementNS(W, 'w:' + name);
          properties.append(size);
        }
        size.setAttributeNS(W, 'w:val', String(fontSize));
      }
    }
    String(text || '').split(/\r?\n/).forEach((line, index) => {
      if (index) run.append(doc.createElementNS(W, 'w:br'));
      const t = doc.createElementNS(W, 'w:t');
      t.setAttributeNS('http://www.w3.org/XML/1998/namespace', 'xml:space', 'preserve');
      t.textContent = line;
      run.append(t);
    });
    paragraph.append(run);
  }
  function appendParagraph(doc, body, before, text, pageBreak) {
    const p = doc.createElementNS(W, 'w:p');
    const r = doc.createElementNS(W, 'w:r');
    if (pageBreak) {
      const properties = doc.createElementNS(W, 'w:pPr');
      properties.append(doc.createElementNS(W, 'w:pageBreakBefore'));
      p.append(properties);
    }
    const t = doc.createElementNS(W, 'w:t');
    t.textContent = text;
    r.append(t);
    p.append(r);
    body.insertBefore(p, before);
  }
  function appendImage(doc, body, before, relationship, index, width, height) {
    const markup = `<w:p xmlns:w="${W}" xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships" xmlns:wp="http://schemas.openxmlformats.org/drawingml/2006/wordprocessingDrawing" xmlns:a="http://schemas.openxmlformats.org/drawingml/2006/main" xmlns:pic="http://schemas.openxmlformats.org/drawingml/2006/picture"><w:r><w:drawing><wp:inline><wp:extent cx="${width}" cy="${height}"/><wp:docPr id="${index + 10000}" name="APP158 Photo ${index}"/><a:graphic><a:graphicData uri="http://schemas.openxmlformats.org/drawingml/2006/picture"><pic:pic><pic:nvPicPr><pic:cNvPr id="${index}" name="Photo ${index}"/><pic:cNvPicPr/></pic:nvPicPr><pic:blipFill><a:blip r:embed="${relationship}"/><a:stretch><a:fillRect/></a:stretch></pic:blipFill><pic:spPr><a:xfrm><a:off x="0" y="0"/><a:ext cx="${width}" cy="${height}"/></a:xfrm><a:prstGeom prst="rect"><a:avLst/></a:prstGeom></pic:spPr></pic:pic></a:graphicData></a:graphic></wp:inline></w:drawing></w:r></w:p>`;
    const paragraph = doc.importNode(xml(markup).documentElement, true);
    body.insertBefore(paragraph, before);
    return paragraph;
  }
  async function exportWord() {
    const data = quality();
    if (!data.name.trim() || !(data.grade || '').trim() || !data.date || !data.frequency.trim()) throw new Error('Enter TCP name, grade, inspection date and frequency before export.');
    if (!['AP', 'RSE', 'RGE', 'RC'].includes(data.stream)) throw new Error('Select the APP-158 supervision stream before export.');
    const fileBase = qualityFileBase(data);
    if (!fileBase) throw new Error('Enter a valid inspection date, TCP grade and name for the filename.');
    const photoMap = new Map();
    for (const [id] of allItems) {
      for (const entry of inspectionEntries(itemData(id))) {
        const key = photoKey(id, entry);
        const stored = await photos(key);
        stored.sort((a, b) => a.capturedAt.localeCompare(b.capturedAt) || a.id.localeCompare(b.id));
        photoMap.set(key, stored);
      }
    }
    await saveQuality();
    const response = await fetch('./app158-template.docx');
    if (!response.ok) throw new Error('Cannot load the APP-158 template. Connect and reopen the app to install offline files.');
    const zip = await JSZip.loadAsync(await response.arrayBuffer());
    const doc = xml(await zip.file('word/document.xml').async('string'));
    const relationships = xml(await zip.file('word/_rels/document.xml.rels').async('string'));
    const types = xml(await zip.file('[Content_Types].xml').async('string'));
    const body = doc.getElementsByTagNameNS(W, 'body')[0];
    markStream(doc, body, data.stream);
    const tables = children(body, 'tbl');
    if (tables.length !== 8) throw new Error('Unexpected APP-158 template structure.');
    const numbered = [];
    for (let groupIndex = 0; groupIndex < groups.length; groupIndex++) {
      const metadata = children(tables[groupIndex * 2], 'tr');
      const rows = children(tables[groupIndex * 2 + 1], 'tr');
      const nameRow = metadata.find(row => children(row, 'tc')[0].textContent.trim() === 'Name');
      const gradeRow = metadata.find(row => children(row, 'tc')[0].textContent.trim() === 'Grade of TCP');
      if (!nameRow || !gradeRow) throw new Error('Missing template metadata fields.');
      setCell(children(nameRow, 'tc')[1], data.name);
      setCell(children(gradeRow, 'tc')[1], data.grade);
      const frequencyDescription = frequencies.find(([value]) => value === data.frequency);
      setCell(children(gradeRow, 'tc')[3], frequencyDescription ? data.frequency + ' - ' + frequencyDescription[1] : data.frequency);
      setCell(children(rows[0], 'tc')[1], data.date.split('-').reverse().join('/'));
      const hasMultiple = groups[groupIndex].items.some(([id]) => inspectionEntries(itemData(id)).length > 1);
      if (hasMultiple) {
        for (const row of rows.slice(0, 3)) {
          let properties = children(row, 'trPr')[0];
          if (!properties) {
            properties = doc.createElementNS(W, 'w:trPr');
            row.insertBefore(properties, row.firstChild);
          }
          if (!children(properties, 'tblHeader').length) properties.append(doc.createElementNS(W, 'w:tblHeader'));
        }
      }
      for (let i = 0; i < groups[groupIndex].items.length; i++) {
        const [id] = groups[groupIndex].items[i];
        const originalRow = rows[i + 3];
        const cells = children(originalRow, 'tc');
        if (cells.length !== 5 || !cells[0].textContent.trim().startsWith(id + '(') && !cells[0].textContent.trim().startsWith(id + ' ')) {
          throw new Error('Template row does not match ' + id);
        }
        const templateRow = originalRow.cloneNode(true);
        const insertBefore = originalRow.nextSibling;
        const entries = inspectionEntries(itemData(id));
        entries.forEach((entry, entryIndex) => {
          const row = entryIndex === 0 ? originalRow : templateRow.cloneNode(true);
          if (entryIndex > 0) originalRow.parentNode.insertBefore(row, insertBefore);
          if (entries.length > 1) {
            let properties = children(row, 'trPr')[0];
            if (!properties) {
              properties = doc.createElementNS(W, 'w:trPr');
              row.insertBefore(properties, row.firstChild);
            }
            if (!children(properties, 'cantSplit').length) properties.append(doc.createElementNS(W, 'w:cantSplit'));
          }
          const entryCells = children(row, 'tc');
          const refs = photoMap.get(photoKey(id, entry)).map(photo => {
            const number = numbered.length + 1;
            numbered.push({ id, photo, number, groupIndex });
            return number;
          });
          const location = (entry.location || '') + (entry.time ? (entry.location ? ' ' : '') + '(Time: ' + entry.time + ')' : '');
          setCell(entryCells[1], location, 14);
          setCell(entryCells[2], entry.status);
          setCell(entryCells[3], entry.remark, 14);
          setCell(entryCells[4], refs.length ? (refs.length === 1 ? 'Photo ' : 'Photos ') + refs.join(', ') : '', 14);
        });
      }
      if (hasMultiple) {
        const allRows = children(tables[groupIndex * 2 + 1], 'tr');
        const afterLastItem = rows[groups[groupIndex].items.length + 3];
        const lastItemIndex = allRows.indexOf(afterLastItem) - 1;
        for (const row of allRows.slice(lastItemIndex, -1)) {
          for (const cell of children(row, 'tc')) {
            const paragraph = children(cell, 'p').slice(-1)[0];
            if (!paragraph) continue;
            let properties = children(paragraph, 'pPr')[0];
            if (!properties) {
              properties = doc.createElementNS(W, 'w:pPr');
              paragraph.insertBefore(properties, paragraph.firstChild);
            }
            if (!children(properties, 'keepNext').length) properties.append(doc.createElementNS(W, 'w:keepNext'));
          }
        }
      }
    }
    if (!Array.from(types.documentElement.children).some(element => element.getAttribute('Extension') === 'jpg')) {
      const type = types.createElementNS(CT, 'Default');
      type.setAttribute('Extension', 'jpg');
      type.setAttribute('ContentType', 'image/jpeg');
      types.documentElement.append(type);
    }
    const bodyElements = Array.from(body.children);
    const pageEnds = groups.map((group, index) => {
      const start = bodyElements.indexOf(tables[index * 2 + 1]);
      const end = index < groups.length - 1 ? bodyElements.indexOf(tables[(index + 1) * 2]) : bodyElements.length;
      const marker = bodyElements.slice(start + 1, end).find(element =>
        element.namespaceURI === W && element.localName === 'p' &&
        new RegExp('^\\s*-\\s*' + (index + 1) + '\\s*[-–—]\\s*$').test(element.textContent));
      if (!marker) throw new Error('Cannot locate APP-158 page ' + (index + 1) + ' boundary.');
      return marker;
    });
    for (let node = pageEnds[pageEnds.length - 1].nextSibling; node && node.localName === 'p';) {
      const next = node.nextSibling;
      if (!node.textContent.trim() && !node.getElementsByTagNameNS(W, 'drawing').length &&
          !node.getElementsByTagNameNS(W, 'br').length) node.remove();
      node = next;
    }
    const appendix = bodyElements.find(element => element.localName === 'p' && element.textContent.trim() === 'Appendix B');
    if (!appendix) throw new Error('Cannot locate the Appendix B heading.');
    for (let index = 1; index < groups.length; index++) {
      const start = bodyElements.indexOf(pageEnds[index - 1]) + 1;
      const end = bodyElements.indexOf(tables[index * 2]);
      const heading = bodyElements.slice(start, end).find(element =>
        element.localName === 'p' && element.textContent.trim() === 'Appendix B');
      const pnap = bodyElements.slice(start, end).find(element =>
        element.localName === 'p' && element.textContent.trim() === '(PNAP APP-158)');
      if (!pnap) throw new Error('Cannot locate APP-158 heading on sheet ' + (index + 1));
      const next = heading || appendix.cloneNode(true);
      if (!heading) body.insertBefore(next, pnap);
      for (let node = pageEnds[index - 1].nextSibling; node && node !== next;) {
        const following = node.nextSibling;
        for (const br of Array.from(node.getElementsByTagNameNS(W, 'br'))) {
          if (br.getAttributeNS(W, 'type') === 'page') br.remove();
        }
        if (node.localName === 'p' && !node.textContent.trim() &&
            !node.getElementsByTagNameNS(W, 'drawing').length &&
            !node.getElementsByTagNameNS(W, 'sectPr').length &&
            !node.getElementsByTagNameNS(W, 'br').length) node.remove();
        node = following;
      }
      let properties = children(next, 'pPr')[0];
      if (!properties) {
        properties = doc.createElementNS(W, 'w:pPr');
        next.insertBefore(properties, next.firstChild);
      }
      if (!children(properties, 'pageBreakBefore').length) properties.append(doc.createElementNS(W, 'w:pageBreakBefore'));
    }
    if (data.signatureData) {
      if (!Array.from(types.documentElement.children).some(element => element.getAttribute('Extension') === 'png')) {
        const type = types.createElementNS(CT, 'Default');
        type.setAttribute('Extension', 'png');
        type.setAttribute('ContentType', 'image/png');
        types.documentElement.append(type);
      }
      const signatureResponse = await fetch(data.signatureData);
      if (!signatureResponse.ok) throw new Error('Cannot load APP-158 signature.');
      zip.file('word/media/app158-signature.png', await signatureResponse.arrayBuffer());
      const rel = relationships.createElementNS(REL, 'Relationship');
      rel.setAttribute('Id', 'rIdAPP158Signature');
      rel.setAttribute('Type', 'http://schemas.openxmlformats.org/officeDocument/2006/relationships/image');
      rel.setAttribute('Target', 'media/app158-signature.png');
      relationships.documentElement.append(rel);
      for (let index = 0; index < groups.length; index++) {
        const rows = children(tables[index * 2 + 1], 'tr');
        const signatureRow = rows[rows.length - 1];
        const cells = children(signatureRow, 'tc');
        if (cells.length < 2 || cells[0].textContent.trim() !== 'Signature') throw new Error('Missing signature field.');
        const paragraph = appendImage(doc, body, pageEnds[index], 'rIdAPP158Signature', 500 + index, 1250000, 390000);
        const target = children(cells[1], 'p')[0];
        if (!target) throw new Error('Missing signature paragraph.');
        target.append(children(paragraph, 'r')[0]);
        paragraph.remove();
      }
    }
    for (let groupIndex = 0; groupIndex < groups.length; groupIndex++) {
      const groupPhotos = numbered.filter(photo => photo.groupIndex === groupIndex);
      const insertionPoint = pageEnds[groupIndex].nextSibling;
      for (let offset = 0; offset < groupPhotos.length; offset += 8) {
        const rowCount = Math.ceil(Math.min(8, groupPhotos.length - offset) / 2);
        const maxImageHeight = Math.min(6500000, Math.floor(8400000 / rowCount));
        appendParagraph(doc, body, insertionPoint, 'APP-158 photo record', true);
        const table = doc.createElementNS(W, 'w:tbl');
        const tableProperties = doc.createElementNS(W, 'w:tblPr');
        const width = doc.createElementNS(W, 'w:tblW');
        width.setAttributeNS(W, 'w:w', '0');
        width.setAttributeNS(W, 'w:type', 'auto');
        tableProperties.append(width);
        table.append(tableProperties);
        const grid = doc.createElementNS(W, 'w:tblGrid');
        for (let column = 0; column < 2; column++) {
          const gridColumn = doc.createElementNS(W, 'w:gridCol');
          gridColumn.setAttributeNS(W, 'w:w', '4000');
          grid.append(gridColumn);
        }
        table.append(grid);
        for (let rowIndex = 0; rowIndex < 4 && offset + rowIndex * 2 < groupPhotos.length; rowIndex++) {
          const row = doc.createElementNS(W, 'w:tr');
          const rowProperties = doc.createElementNS(W, 'w:trPr');
          rowProperties.append(doc.createElementNS(W, 'w:cantSplit'));
          row.append(rowProperties);
          for (let column = 0; column < 2; column++) {
            const cell = doc.createElementNS(W, 'w:tc');
            const photoEntry = groupPhotos[offset + rowIndex * 2 + column];
            if (photoEntry) {
              const { id, photo, number } = photoEntry;
              const relationship = 'rIdAPP158Photo' + number;
              const rel = relationships.createElementNS(REL, 'Relationship');
              rel.setAttribute('Id', relationship);
              rel.setAttribute('Type', 'http://schemas.openxmlformats.org/officeDocument/2006/relationships/image');
              rel.setAttribute('Target', 'media/app158-photo-' + number + '.jpg');
              relationships.documentElement.append(rel);
              zip.file('word/media/app158-photo-' + number + '.jpg', await photo.blob.arrayBuffer());
              const bitmap = await createImageBitmap(photo.blob);
              const scale = Math.min(2900000 / bitmap.width, maxImageHeight / bitmap.height);
              const imageWidth = Math.round(bitmap.width * scale), imageHeight = Math.round(bitmap.height * scale);
              bitmap.close();
              appendParagraph(doc, cell, null, 'Photo ' + number + ' — ' + id + ' — ' + fmt(photo.capturedAt), false);
              appendImage(doc, cell, null, relationship, number, imageWidth, imageHeight);
            } else {
              appendParagraph(doc, cell, null, '', false);
            }
            row.append(cell);
          }
          table.append(row);
        }
        body.insertBefore(table, insertionPoint);
      }
    }
    for (let index = 0; index < groups.length; index++) {
      const rows = children(tables[index * 2 + 1], 'tr');
      const row = rows[rows.length - 1];
      let properties = children(row, 'trPr')[0];
      if (!properties) {
        properties = doc.createElementNS(W, 'w:trPr');
        row.insertBefore(properties, row.firstChild);
      }
      if (!children(properties, 'cantSplit').length) properties.append(doc.createElementNS(W, 'w:cantSplit'));
      const cells = children(row, 'tc');
      if (cells.length < 2) throw new Error('Missing signature field for page number.');
      cells[1].append(pageEnds[index]);
    }
    const serializer = new XMLSerializer();
    zip.file('word/document.xml', serializer.serializeToString(doc));
    zip.file('word/_rels/document.xml.rels', serializer.serializeToString(relationships));
    zip.file('[Content_Types].xml', serializer.serializeToString(types));
    const bytes = await zip.generateAsync({ type: 'uint8array', compression: 'DEFLATE' });
    const blob = new Blob([bytes], { type: 'application/vnd.openxmlformats-officedocument.wordprocessingml.document' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = fileBase + '.docx';
    document.body.append(link);
    link.click();
    link.remove();
    setTimeout(() => URL.revokeObjectURL(url), 60000);
  }
})();
