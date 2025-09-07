// main.js
// 칵테일 도수 계산기 동작 JS (HTML과 완전 분리)

// ---- Helpers ----
const ML_PER_OUNCE = 29.5735;
function toMl(value, unit) {
  const v = Number(value) || 0;
  return unit === 'oz' ? v * ML_PER_OUNCE : v;
}
function fromMl(ml, unit) {
  return unit === 'oz' ? ml / ML_PER_OUNCE : ml;
}
function round2(n) {
  return Math.round((Number(n) || 0) * 100) / 100;
}

const presets = {
  // Gin
  'Gin Tonic': [
    { name: 'Gin', vol: 45, unit: 'ml', abv: 40 },
    { name: 'Tonic Water', vol: 120, unit: 'ml', abv: 0 },
  ],
  Martini: [
    { name: 'Gin', vol: 60, unit: 'ml', abv: 40 },
    { name: 'Dry Vermouth', vol: 10, unit: 'ml', abv: 18 },
  ],

  // Rum
  'Cuba Libre': [
    { name: 'Rum', vol: 45, unit: 'ml', abv: 40 },
    { name: 'Cola', vol: 120, unit: 'ml', abv: 0 },
  ],
  Mojito: [
    { name: 'Rum', vol: 45, unit: 'ml', abv: 40 },
    { name: 'Soda Water', vol: 90, unit: 'ml', abv: 0 },
  ],

  // Whiskey
  'Whiskey Highball': [
    { name: 'Whiskey', vol: 45, unit: 'ml', abv: 40 },
    { name: 'Soda Water', vol: 120, unit: 'ml', abv: 0 },
  ],
  'Whiskey Sour': [
    { name: 'Whiskey', vol: 45, unit: 'ml', abv: 40 },
    { name: 'Sugar Syrup', vol: 15, unit: 'ml', abv: 0 },
  ],

  // Tequila
  'Tequila Sunrise': [
    { name: 'Tequila', vol: 45, unit: 'ml', abv: 40 },
    { name: 'Orange Juice', vol: 90, unit: 'ml', abv: 0 },
    { name: 'Grenadine', vol: 10, unit: 'ml', abv: 0 },
  ],
  Margarita: [
    { name: 'Tequila', vol: 45, unit: 'ml', abv: 40 },
    { name: 'Triple Sec', vol: 20, unit: 'ml', abv: 30 },
  ],

  // Vodka
  Screwdriver: [
    { name: 'Vodka', vol: 45, unit: 'ml', abv: 40 },
    { name: 'Orange Juice', vol: 90, unit: 'ml', abv: 0 },
  ],
  'Peach Coco': [
    { name: 'Vodka', vol: 15, unit: 'ml', abv: 40 },
    { name: 'Triple Sec', vol: 15, unit: 'ml', abv: 30 },
    { name: 'Peachtree (Peach Liqueur)', vol: 15, unit: 'ml', abv: 20 },
    { name: 'Malibu (Coconut Rum)', vol: 15, unit: 'ml', abv: 21 },
    { name: 'Orange Juice', vol: 30, unit: 'ml', abv: 0 },
    { name: 'Cranberry Juice', vol: 30, unit: 'ml', abv: 0 },
    { name: 'Lemon Juice', vol: 15, unit: 'ml', abv: 0 },
  ],
  Cosmopolitan: [
    { name: 'Vodka', vol: 45, unit: 'ml', abv: 40 },
    { name: 'Triple Sec', vol: 15, unit: 'ml', abv: 30 },
    { name: 'Cranberry Juice', vol: 30, unit: 'ml', abv: 0 },
    { name: 'Lime Juice', vol: 15, unit: 'ml', abv: 0 },
  ],
};

const dilutionPresets = [
  { key: 'none', label: '없음 (0%)', value: 0 },
  { key: 'stir', label: 'Stir ~15%', value: 15 },
  { key: 'shake', label: 'Shake ~25%', value: 25 },
];

// DOM 요소
const ingredientsTableBody = document.querySelector('#ingredientsTable tbody');
const addRowBtn = document.getElementById('addRow');
const clearAllBtn = document.getElementById('clearAll');
const presetSelect = document.getElementById('presetSelect');
const displayUnitSelect = document.getElementById('displayUnit');
const dilutionPresetSelect = document.getElementById('dilutionPreset');
const customDilutionInput = document.getElementById('customDilution');
const useTargetVolCheckbox = document.getElementById('useTargetVol');
const targetVolInput = document.getElementById('targetVol');
const unitLabel = document.getElementById('unitLabel');
const regionStdSelect = document.getElementById('regionStd');
const resultGrid = document.getElementById('resultGrid');
const resultDetail = document.getElementById('resultDetail');

// presets 객체의 key를 select 옵션으로 동적으로 추가
function renderPresetOptions() {
  presetSelect.innerHTML = '<option value="">선택…</option>';
  Object.keys(presets).forEach((key) => {
    const option = document.createElement('option');
    option.value = key;
    option.textContent = key;
    presetSelect.appendChild(option);
  });
}
renderPresetOptions();

// 상태 변수
let rows = [
  { name: 'Gin', vol: 60, unit: 'ml', abv: 40 },
  { name: 'Dry Vermouth', vol: 10, unit: 'ml', abv: 18 },
];
let displayUnit = 'ml';
let dilutionPresetKey = 'stir';
let customDilution = 0;
let useTargetVol = false;
let targetVol = 180;
let regionStd = 'US';

// 테이블 렌더링
function renderTable() {
  ingredientsTableBody.innerHTML = '';
  rows.forEach((r, i) => {
    const tr = document.createElement('tr');
    tr.innerHTML = `
      <td><input value="${r.name}" class="name"></td>
      <td><input type="number" value="${r.vol}" min="0" class="vol"></td>
      <td>
        <select class="unit">
          <option value="ml" ${r.unit === 'ml' ? 'selected' : ''}>ml</option>
          <option value="oz" ${r.unit === 'oz' ? 'selected' : ''}>oz</option>
        </select>
      </td>
      <td><input type="number" value="${
        r.abv
      }" min="0" max="100" class="abv"></td>
      <td><button class="removeRow btn"">삭제</button></td>
    `;
    // 이벤트 바인딩
    tr.querySelector('.name').oninput = (e) => {
      rows[i].name = e.target.value;
      calc();
    };
    tr.querySelector('.vol').oninput = (e) => {
      rows[i].vol = Number(e.target.value) || 0;
      calc();
    };
    tr.querySelector('.unit').onchange = (e) => {
      rows[i].unit = e.target.value;
      calc();
    };
    tr.querySelector('.abv').oninput = (e) => {
      rows[i].abv = Number(e.target.value) || 0;
      calc();
    };
    tr.querySelector('.removeRow').onclick = () => {
      rows.splice(i, 1);
      renderTable();
      calc();
    };
    ingredientsTableBody.appendChild(tr);
  });
}

// 결과 렌더링
function calc() {
  let totalMl = 0,
    ethanolMl = 0;
  rows.forEach((r) => {
    const volMl = toMl(r.vol, r.unit);
    totalMl += volMl;
    ethanolMl += volMl * ((Number(r.abv) || 0) / 100);
  });
  const preset =
    dilutionPresets.find((d) => d.key === dilutionPresetKey)?.value ?? 0;
  const dilution = Math.max(0, preset + (Number(customDilution) || 0));
  let finalVolMl = totalMl * (1 + dilution / 100);
  if (useTargetVol) {
    finalVolMl = Math.max(finalVolMl, Number(targetVol) || 0);
  }
  const abvFinal = finalVolMl > 0 ? (ethanolMl / finalVolMl) * 100 : 0;
  const gramsEthanol = ethanolMl * 0.789;
  const stdDrinkGrams = regionStd === 'US' ? 14 : regionStd === 'AU' ? 10 : 12;
  const standardDrinks = gramsEthanol / stdDrinkGrams;
  resultGrid.innerHTML = `
    <div class="info-card">
      <span class="info-label">최종 도수(ABV)</span>
      <span class="info-value">${round2(abvFinal)}%</span>
    </div>
    <div class="info-card">
      <span class="info-label">최종 용량</span>
      <span class="info-value">${round2(
        fromMl(finalVolMl, displayUnit)
      )} ${displayUnit}</span>
    </div>
    <div class="info-card">
      <span class="info-label">기준 단위</span>
      <span class="info-value">${stdDrinkGrams} g/잔</span>
    </div>
  `;
  resultDetail.innerHTML = `
    에탄올 총량: <b>${round2(ethanolMl)} ml (${round2(gramsEthanol)} g)</b><br>
    표준잔 환산: <b>${round2(standardDrinks)}</b> 잔
  `;
  unitLabel.textContent = displayUnit;
}

// 이벤트 바인딩
addRowBtn.onclick = () => {
  rows.push({ name: '', vol: 30, unit: displayUnit, abv: 0 });
  renderTable();
  calc();
};
clearAllBtn.onclick = () => {
  rows = [{ name: '', vol: 30, unit: displayUnit, abv: 0 }];
  renderTable();
  calc();
};
presetSelect.onchange = (e) => {
  const key = e.target.value;
  if (presets[key]) {
    rows = presets[key].map((r) => ({ ...r }));
    renderTable();
    calc();
  }
};
displayUnitSelect.onchange = (e) => {
  displayUnit = e.target.value;
  renderTable();
  calc();
};
dilutionPresetSelect.onchange = (e) => {
  dilutionPresetKey = e.target.value;
  calc();
};
customDilutionInput.oninput = (e) => {
  customDilution = Number(e.target.value) || 0;
  calc();
};
useTargetVolCheckbox.onchange = (e) => {
  useTargetVol = e.target.checked;
  targetVolInput.disabled = !useTargetVol;
  calc();
};
targetVolInput.oninput = (e) => {
  targetVol = Number(e.target.value) || 0;
  calc();
};
regionStdSelect.onchange = (e) => {
  regionStd = e.target.value;
  calc();
};

// 초기 렌더링
renderTable();
calc();
