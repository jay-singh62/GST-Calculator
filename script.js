  (function(){
    const amountInput = document.getElementById('amountInput');
    const amountLabel = document.getElementById('amountLabel');
    const customRate = document.getElementById('customRate');
    const modeAdd = document.getElementById('modeAdd');
    const modeRemove = document.getElementById('modeRemove');
    const typeIntra = document.getElementById('typeIntra');
    const typeInter = document.getElementById('typeInter');
    const chips = Array.from(document.querySelectorAll('.chip'));
    const outBase = document.getElementById('outBase');
    const outTotal = document.getElementById('outTotal');
    const splitRows = document.getElementById('splitRows');
    const stamp = document.getElementById('stamp');

    let mode = 'add';        // 'add' | 'remove'
    let supplyType = 'intra'; // 'intra' | 'inter'
    let rate = 18;
    let stampTimer = null;

    function fmt(n){
      if (!isFinite(n)) n = 0;
      return '₹ ' + n.toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
    }

    function setMode(newMode){
      mode = newMode;
      modeAdd.setAttribute('aria-pressed', String(mode === 'add'));
      modeRemove.setAttribute('aria-pressed', String(mode === 'remove'));
      amountLabel.textContent = mode === 'add' ? 'Amount before GST' : 'Amount including GST';
      calculate();
    }

    function setSupplyType(newType){
      supplyType = newType;
      typeIntra.setAttribute('aria-pressed', String(supplyType === 'intra'));
      typeInter.setAttribute('aria-pressed', String(supplyType === 'inter'));
      calculate();
    }

    function setRateFromChip(r, sourceChip){
      rate = r;
      chips.forEach(c => c.setAttribute('aria-pressed', String(c === sourceChip)));
      customRate.value = '';
      calculate();
    }

    function setRateFromCustom(){
      const v = parseFloat(customRate.value);
      if (!isNaN(v) && v >= 0){
        rate = v;
        chips.forEach(c => c.setAttribute('aria-pressed', 'false'));
        calculate();
      }
    }

    function calculate(){
      const amount = parseFloat(amountInput.value) || 0;
      let base, gst, total;

      if (mode === 'add'){
        base = amount;
        gst = base * (rate / 100);
        total = base + gst;
      } else {
        total = amount;
        base = rate > -100 ? total / (1 + rate / 100) : total;
        gst = total - base;
      }

      outBase.textContent = fmt(base);
      outTotal.textContent = fmt(total);

      splitRows.innerHTML = '';
      if (supplyType === 'intra'){
        const half = gst / 2;
        splitRows.appendChild(makeRow('CGST', rate / 2, half));
        splitRows.appendChild(makeRow('SGST', rate / 2, half));
      } else {
        splitRows.appendChild(makeRow('IGST', rate, gst));
      }

      const hasAmount = amount > 0;
      clearTimeout(stampTimer);
      if (hasAmount){
        stamp.classList.remove('is-stamped');
        stampTimer = setTimeout(() => stamp.classList.add('is-stamped'), 20);
      } else {
        stamp.classList.remove('is-stamped');
      }
    }

    function makeRow(label, r, value){
      const row = document.createElement('div');
      row.className = 'ledger-row';
      const left = document.createElement('span');
      left.className = 'ledger-row__label';
      const tag = document.createElement('span');
      tag.className = 'tag';
      tag.textContent = label;
      left.appendChild(tag);
      left.appendChild(document.createTextNode(r.toFixed(1).replace(/\.0$/, '') + '%'));
      const right = document.createElement('span');
      right.className = 'ledger-row__value';
      right.textContent = fmt(value);
      row.appendChild(left);
      row.appendChild(right);
      return row;
    }

    function buildBarcode(){
      const bc = document.getElementById('barcode');
      bc.innerHTML = '';
      const widths = [2,1,3,1,1,2,4,1,2,1,1,3,2,1,4,1,2,1,3,2,1,1,2,4,1,3,1,2];
      widths.forEach(w => {
        const span = document.createElement('span');
        span.style.width = w + 'px';
        bc.appendChild(span);
      });
    }

    modeAdd.addEventListener('click', () => setMode('add'));
    modeRemove.addEventListener('click', () => setMode('remove'));
    typeIntra.addEventListener('click', () => setSupplyType('intra'));
    typeInter.addEventListener('click', () => setSupplyType('inter'));
    chips.forEach(chip => {
      chip.addEventListener('click', () => setRateFromChip(parseFloat(chip.dataset.rate), chip));
    });
    customRate.addEventListener('input', setRateFromCustom);
    amountInput.addEventListener('input', calculate);

    buildBarcode();
    calculate();
  })();