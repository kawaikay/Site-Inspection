(() => {
  function safePart(value) {
    return (value || '').trim().replace(/[\\/:*?"<>|\x00-\x1f]/g, '-').replace(/[. ]+$/g, '');
  }
  function safetyFilename(report) {
    if (!/^\d{4}-\d{2}-\d{2}$/.test(report.date || '')) return '';
    const reference = safePart(report.reportRef);
    const inspector = safePart(report.inspector);
    return reference && inspector ? report.date.replace(/-/g, '') + '_' + reference + '_' + inspector : '';
  }
  function showError(error) {
    console.error('Saved reports:', error);
    alert('Report operation failed: ' + (error.message || error));
  }
  const originalPdf = pdf;
  pdfFileBase = () => safetyFilename(state);
  $('pdf').textContent = 'Print or save PDF / 列印或儲存 PDF';
  $('pdf').onclick = () => {
    header();
    if (!safetyFilename(state)) {
      alert('Enter the inspection date, report reference and RSS representative before creating the safety PDF.');
      return;
    }
    originalPdf().catch(showError);
  };
  const wordButton = document.createElement('button');
  wordButton.type = 'button';
  wordButton.textContent = 'Download Word / 下載 Word';
  $('pdf').before(wordButton);
  wordButton.onclick = async () => {
    wordButton.disabled = true;
    try {
      header();
      const base = safetyFilename(state);
      if (!base) throw new Error('Enter the inspection date, report reference and RSS representative before creating the safety Word file.');
      await save();
      const report = structuredClone(state);
      const sections = [];
      const totals = { pass: 0, fail: 0, na: 0 };
      const issues = [];
      for (const category of Object.values(CATEGORIES)) {
        for (const item of category.items) {
          const result = report.results[item.id];
          if (!result || !Object.prototype.hasOwnProperty.call(totals, result.status)) continue;
          totals[result.status]++;
          if (result.status === 'fail') issues.push(item.id + ' · ' + item.risk);
          const stored = await rq(q('photos').index('ri').getAll([report.id, item.id]));
          sections.push({
            title: category.name + ' — ' + item.id + ' · ' + item.en,
            lines: [item.cn, 'Status: ' + result.status.toUpperCase(), 'Remarks: ' + (result.remark || '—')],
            photos: stored
          });
        }
      }
      sections.push({
        title: 'Inspection Summary',
        lines: [`PASS: ${totals.pass}    FAIL: ${totals.fail}    N/A: ${totals.na}`,
          ...issues.map(issue => 'Safety issue: ' + issue)],
        photos: []
      });
      sections.push({ title: 'Report prepared by', lines: ['RSS Representative: ' + report.inspector, 'Date: ' + report.date], photos: [] });
      await ReportWord.download({
        filename: base, title: 'Safety Inspection Report',
        metadata: [['Report reference', report.reportRef], ['Project', report.project],
          ['Inspection date', report.date], ['Weather', report.weather], ['RSS representative', report.inspector],
          ['Contractor representatives', report.contractorRepresentatives]],
        sections, signatureData: report.signatureData, signatureSignedAt: report.signatureSignedAt
      });
    } catch (error) { showError(error); } finally { wordButton.disabled = false; }
  };
  function safetyPhotoReports() {
    return new Promise((resolve, reject) => {
      const reportIds = new Set();
      const request = q('photos').index('ri').openKeyCursor();
      request.onerror = () => reject(request.error);
      request.onsuccess = () => {
        const cursor = request.result;
        if (!cursor) return resolve(reportIds);
        const [reportId, itemId] = cursor.key;
        if (!itemId.startsWith('APP158:') && !itemId.startsWith('PROGRESS:')) reportIds.add(reportId);
        cursor.continue();
      };
    });
  }
  function hasSafetyData(report, safetyPhotos) {
    if (!report.app158 && !report.progress) return true;
    return !!(report.reportRef || report.project || report.inspector || report.contractorRepresentatives ||
      report.weather || report.signatureData || safetyPhotos.has(report.id) ||
      Object.values(report.results || {}).some(result => result && (result.status || result.remark)));
  }
  function openInCategory(card, selector) {
    const button = card.querySelector('.open-report');
    const open = button.onclick;
    button.onclick = event => {
      open.call(button, event);
      document.querySelector(selector).click();
    };
  }
  async function deleteSharedReport(report, displayName) {
    if (!confirm('This saved record contains both safety and quality inspections. Delete both inspections and all their photos?\n\n' + displayName)) return;
    const transaction = db.transaction(['reports', 'photos'], 'readwrite');
    transaction.objectStore('reports').delete(report.id);
    const request = transaction.objectStore('photos').index('ri')
      .openCursor(IDBKeyRange.bound([report.id, ''], [report.id, []], false, true));
    request.onsuccess = () => {
      const cursor = request.result;
      if (cursor) { cursor.delete(); cursor.continue(); }
    };
    await new Promise((resolve, reject) => {
      transaction.oncomplete = resolve;
      transaction.onerror = transaction.onabort = () => reject(transaction.error);
    });
    toast('Saved report deleted');
    await saved();
  }
  const previousSaved = saved;
  saved = async () => {
    await previousSaved();
    const [reports, safetyPhotos] = await Promise.all([rq(q('reports').getAll()), safetyPhotoReports()]);
    const cards = Array.from($('reports').children);
    const categories = [
      { key: 'safety', title: 'Safety Inspection / 安全檢查', cards: [] },
      { key: 'quality', title: 'Quality Inspection / 質量監督檢查', cards: [] },
      { key: 'progress', title: 'Progress Inspection / 工程進度記錄', cards: [] }
    ];
    reports.forEach((report, index) => {
      const card = cards[index];
      if (!card) return;
      const hasSafety = hasSafetyData(report, safetyPhotos);
      if (report.progress) {
        categories[2].cards.push(card);
      } else if (report.app158) {
        if (hasSafety) {
          const safetyCard = card.cloneNode(true);
          safetyCard.querySelector('.open-report').onclick = card.querySelector('.open-report').onclick;
          openInCategory(safetyCard, '.safety-open');
          safetyCard.querySelector('b').textContent = safetyFilename(report) || (report.reportRef || '').trim() || report.project || report.id;
          safetyCard.querySelector('div').textContent = report.date || '';
          for (const sharedCard of [card, safetyCard]) {
            const notice = document.createElement('small');
            notice.className = 'saved-shared';
            notice.textContent = 'Shared safety and quality record';
            sharedCard.insertBefore(notice, sharedCard.querySelector('.saved-actions'));
            sharedCard.querySelector('.delete-report').onclick = () => {
              deleteSharedReport(report, sharedCard.querySelector('b').textContent).catch(showError);
            };
          }
          categories[0].cards.push(safetyCard);
        }
        openInCategory(card, '.app158-open:not(.progress-open)');
        categories[1].cards.push(card);
      } else {
        card.querySelector('b').textContent = safetyFilename(report) || (report.reportRef || '').trim() || report.project || report.id;
        openInCategory(card, '.safety-open');
        categories[0].cards.push(card);
      }
    });
    $('reports').replaceChildren();
    for (const category of categories) {
      const group = document.createElement('section');
      group.className = 'saved-group saved-group-' + category.key;
      const heading = document.createElement('h2');
      heading.textContent = category.title;
      group.append(heading);
      if (category.cards.length) {
        group.append(...category.cards);
      } else {
        const empty = document.createElement('p');
        empty.textContent = 'No saved reports';
        group.append(empty);
      }
      $('reports').append(group);
    }
  };
  $('saved').onclick = () => saved().catch(showError);
})();
