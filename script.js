const SCRIPT_URL = "https://script.google.com/macros/s/AKfycby6TYmnl-BPlFrfR0M41TeXGdOwCgawgD5fEg3KWoOUO_V0MHgHTGHvuMizxKEP4KsO/exec";
const ADMIN_PASSWORD = "hassan2010";
let materials = JSON.parse(localStorage.getItem('materials') || '[]');
let selectedFile = null;

function openAdmin() {
  const m = document.getElementById('loginModal');
  if (m) m.style.display = 'flex';
}
function closeAdmin() {
  const m = document.getElementById('loginModal');
  if (m) m.style.display = 'none';
  const p = document.getElementById('adminPanel');
  if (p) p.style.display = 'none';
}
function closeLogin() {
  const m = document.getElementById('loginModal');
  if (m) m.style.display = 'none';
}
function checkPassword() {
  const pass = document.getElementById('passwordInput')?.value;
  const err = document.getElementById('loginError');
  if (pass === ADMIN_PASSWORD) {
    const m = document.getElementById('loginModal');
    if (m) m.style.display = 'none';
    const p = document.getElementById('adminPanel');
    if (p) p.style.display = 'block';
    showFileList();
  } else {
    if (err) err.style.display = 'block';
    else alert('الباسورد غلط');
  }
}
function showFileList() {
  renderMaterials();
  renderAdminList();
}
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

// رفع ملف للصفحة الرئيسية
async function uploadFile() {
  const title = document.getElementById('fileTitle')?.value.trim();
  const grade = document.getElementById('fileGrade')?.value;
  const subject = document.getElementById('fileSubject')?.value;
  const status = document.getElementById('uploadStatus');
  const fileInput = document.getElementById('fileInput');
  const file = selectedFile || (fileInput ? fileInput.files[0] : null);
  if (!file || !title) { alert('اختر ملف واكتب العنوان'); return; }
  uploadToDrive(file, title, grade, subject, status);
}

// دي الوظيفة الأساسية اللي بترفع لدرايف
async function uploadToDrive(file, title, grade, subject, status) {
  if (status) { status.style.display = 'block'; status.textContent = 'جاري الرفع... انتظر'; status.style.color = 'blue'; }
  const reader = new FileReader();
  reader.onload = async function(e) {
    const base64 = e.target.result.split(',')[1];
    const form = new FormData();
    form.append('password', ADMIN_PASSWORD);
    form.append('filename', file.name);
    form.append('mimetype', file.type || 'application/octet-stream');
    form.append('data', base64);
    try {
      const res = await fetch(SCRIPT_URL, { method: 'POST', body: form });
      const data = await res.json();
      if (data.result === 'success') {
        materials.push({ title: title || file.name, grade: grade || '', subject: subject || '', url: '#', date: new Date().toLocaleDateString('ar-EG'), filename: file.name });
        localStorage.setItem('materials', JSON.stringify(materials));
        renderMaterials();
        renderAdminList();
        if (status) { status.textContent = 'تم الرفع بنجاح! الملف اتحفظ في جوجل درايف'; status.style.color = 'green'; }
        else alert('تم الرفع بنجاح! الملف اتحفظ في جوجل درايف');
        selectedFile = null;
        const fi = document.getElementById('fileInput');
        if (fi) fi.value = '';
        setTimeout(() => { location.reload(); }, 1000);
      } else {
        if (status) { status.textContent = 'الباسورد غلط في السكربت'; status.style.color = 'red'; }
        else alert('الباسورد غلط في السكربت');
      }
    } catch (err) {
      if (status) { status.textContent = 'حصل خطأ، حاول تاني'; status.style.color = 'red'; }
      else alert('حصل خطأ، حاول تاني');
    }
  };
  reader.readAsDataURL(file);
}

// زراير صفحة الجداول - رفع ملف وحذف الملف
function fixScheduleButtons() {
  document.querySelectorAll('button').forEach(btn => {
    const txt = btn.textContent.trim();
    if (txt.includes('رفع ملف')) {
      btn.onclick = () => {
        const input = document.createElement('input');
        input.type = 'file';
        input.onchange = () => {
          const file = input.files[0];
          if (!file) return;
          alert('جاري رفع: ' + file.name + ' ... انتظر');
          uploadToDrive(file, file.name, '', '', null);
        };
        input.click();
      };
    }
    if (txt.includes('حذف الملف')) {
      btn.onclick = () => {
        if (confirm('متأكد عايز تحذف الملف ده؟')) {
          localStorage.removeItem('materials');
          alert('تم الحذف');
          location.reload();
        }
      };
    }
  });
}

document.addEventListener('DOMContentLoaded', () => {
  renderMaterials();
  fixScheduleButtons();
  const fileInput = document.getElementById('fileInput');
  const uploadArea = document.getElementById('uploadArea');
  if (uploadArea && fileInput) {
    uploadArea.onclick = () => fileInput.click();
    fileInput.onchange = () => {
      selectedFile = fileInput.files[0];
      if (selectedFile) {
        const p = uploadArea.querySelector('p');
        if (p) p.textContent = 'تم اختيار: ' + selectedFile.name;
      }
    };
  }
  const search = document.getElementById('searchInput');
  if (search) search.oninput = renderMaterials;
  const gf = document.getElementById('gradeFilter');
  if (gf) gf.onchange = renderMaterials;
  const sf = document.getElementById('subjectFilter');
  if (sf) sf.onchange = renderMaterials;
  const adminBtn = document.getElementById('adminBtn');
  if (adminBtn) adminBtn.onclick = openAdmin;
  const loginBtn = document.getElementById('loginBtn');
  if (loginBtn) loginBtn.onclick = checkPassword;
  const uploadBtn = document.getElementById('uploadBtn');
  if (uploadBtn) uploadBtn.onclick = uploadFile;
  const closeModal = document.getElementById('closeModal');
  if (closeModal) closeModal.onclick = closeLogin;
  const closeAdminBtn = document.getElementById('closeAdmin');
  if (closeAdminBtn) closeAdminBtn.onclick = closeAdmin;
});
