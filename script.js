const SCRIPT_URL = "https://script.google.com/macros/s/AKfycby6TYmnl-BPlFrfR0M41TeXGdOwCgawgD5fEg3KWoOUO_V0MHgHTGHvuMizxKEP4KsO/exec";
const ADMIN_PASSWORD = "hassan2010";

let materials = JSON.parse(localStorage.getItem('materials') || '[]');
let selectedFile = null;

function renderMaterials() {
  const grid = document.getElementById('materialsGrid');
  if (!grid) return;
  const search = document.getElementById('searchInput')?.value.toLowerCase() || '';
  const grade = document.getElementById('gradeFilter')?.value || '';
  const subject = document.getElementById('subjectFilter')?.value || '';
  const filtered = materials.filter(m => {
    return (!search || m.title.toLowerCase().includes(search)) &&
           (!grade || m.grade === grade) &&
           (!subject || m.subject === subject);
  });
  if (filtered.length === 0) {
    grid.innerHTML = '<p style="text-align:center;grid-column:1/-1">لا توجد ملفات بعد</p>';
    return;
  }
  grid.innerHTML = filtered.map(m => `
    <div class="material-card">
      <div class="material-icon">📄</div>
      <h3>${m.title}</h3>
      <p>${m.grade} - ${m.subject}</p>
      <small>${m.date || ''}</small><br>
      <a href="${m.url}" target="_blank" class="btn-small">تحميل</a>
    </div>
  `).join('');
}

function renderAdminList() {
  const list = document.getElementById('adminFileList');
  if (!list) return;
  if (materials.length === 0) { list.innerHTML = '<p>لا توجد ملفات</p>'; return; }
  list.innerHTML = materials.map((m, i) => `
    <div class="admin-item">
      <span>${m.title} (${m.grade} - ${m.subject})</span>
      <button onclick="deleteMaterial(${i})">حذف</button>
    </div>
  `).join('');
}

function deleteMaterial(i) {
  materials.splice(i, 1);
  localStorage.setItem('materials', JSON.stringify(materials));
  renderMaterials();
  renderAdminList();
}

document.addEventListener('DOMContentLoaded', () => {
  renderMaterials();

  const adminBtn = document.getElementById('adminBtn');
  const loginModal = document.getElementById('loginModal');
  const closeModal = document.getElementById('closeModal');
  const loginBtn = document.getElementById('loginBtn');
  const adminPanel = document.getElementById('adminPanel');
  const closeAdmin = document.getElementById('closeAdmin');

  if (adminBtn) adminBtn.onclick = () => { if (loginModal) loginModal.style.display = 'flex'; };
  if (closeModal) closeModal.onclick = () => { if (loginModal) loginModal.style.display = 'none'; };
  if (closeAdmin) closeAdmin.onclick = () => { if (adminPanel) adminPanel.style.display = 'none'; };

  if (loginBtn) loginBtn.onclick = () => {
    const pass = document.getElementById('passwordInput')?.value;
    const err = document.getElementById('loginError');
    if (pass === ADMIN_PASSWORD) {
      if (loginModal) loginModal.style.display = 'none';
      if (adminPanel) adminPanel.style.display = 'block';
      renderAdminList();
    } else {
      if (err) err.style.display = 'block';
    }
  };

  const uploadArea = document.getElementById('uploadArea');
  const fileInput = document.getElementById('fileInput');
  if (uploadArea && fileInput) {
    uploadArea.onclick = () => fileInput.click();
    fileInput.onchange = () => {
      selectedFile = fileInput.files[0];
      if (selectedFile && uploadArea) {
        uploadArea.querySelector('p').textContent = 'تم اختيار: ' + selectedFile.name;
      }
    };
  }

  const uploadBtn = document.getElementById('uploadBtn');
  if (uploadBtn) uploadBtn.onclick = async () => {
    const title = document.getElementById('fileTitle')?.value.trim();
    const grade = document.getElementById('fileGrade')?.value;
    const subject = document.getElementById('fileSubject')?.value;
    const status = document.getElementById('uploadStatus');
    if (!selectedFile || !title) { alert('اختر ملف واكتب العنوان'); return; }
    if (status) { status.style.display = 'block'; status.textContent = 'جاري الرفع... انتظر'; status.style.color = 'blue'; }

    const reader = new FileReader();
    reader.onload = async function(e) {
      const base64 = e.target.result.split(',')[1];
      const form = new FormData();
      form.append('password', ADMIN_PASSWORD);
      form.append('filename', selectedFile.name);
      form.append('mimetype', selectedFile.type || 'application/octet-stream');
      form.append('data', base64);
      try {
        const res = await fetch(SCRIPT_URL, { method: 'POST', body: form });
        const data = await res.json();
        if (data.result === 'success') {
          materials.push({ title, grade, subject, url: '#', date: new Date().toLocaleDateString('ar-EG'), filename: selectedFile.name });
          localStorage.setItem('materials', JSON.stringify(materials));
          renderMaterials();
          renderAdminList();
          if (status) { status.textContent = 'تم الرفع بنجاح! الملف اتحفظ في جوجل درايف'; status.style.color = 'green'; }
          selectedFile = null;
          if (fileInput) fileInput.value = '';
        } else {
          if (status) { status.textContent = 'الباسورد غلط في السكربت'; status.style.color = 'red'; }
        }
      } catch (err) {
        if (status) { status.textContent = 'حصل خطأ، حاول تاني'; status.style.color = 'red'; }
      }
    };
    reader.readAsDataURL(selectedFile);
  };

  const search = document.getElementById('searchInput');
  if (search) search.oninput = renderMaterials;
  const gf = document.getElementById('gradeFilter');
  if (gf) gf.onchange = renderMaterials;
  const sf = document.getElementById('subjectFilter');
  if (sf) sf.onchange = renderMaterials;
});
