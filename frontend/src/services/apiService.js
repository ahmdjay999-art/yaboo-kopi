
const API_BASE_URL = (
  import.meta.env.VITE_API_BASE_URL ||
  'https://yaboo-kopi-production.up.railway.app'
).replace(/\/+$/, '');

async function handleResponse(response) {
  const contentType = response.headers.get('content-type') || '';

  const data = contentType.includes('application/json')
    ? await response.json()
    : await response.text();

  if (!response.ok) {
    let message = 'Terjadi kesalahan pada server.';

    if (typeof data === 'string' && data) {
      message = data;
    } else if (Array.isArray(data?.detail)) {
      message = data.detail
        .map((item) => item.msg || JSON.stringify(item))
        .join(', ');
    } else if (data?.detail) {
      message = typeof data.detail === 'string'
        ? data.detail
        : JSON.stringify(data.detail);
    }

    throw new Error(message);
  }

  return data;
}

export async function checkBackendHealth() {
  const response = await fetch(`${API_BASE_URL}/`, {
    method: 'GET',
    headers: {
      Accept: 'application/json',
    },
  });

  return handleResponse(response);
}

export async function analyzePOS(file) {
  if (!(file instanceof File)) {
    throw new Error('File transaksi tidak valid.');
  }

  const allowedExtensions = ['csv', 'xlsx', 'xls'];
  const extension = file.name.split('.').pop()?.toLowerCase();

  if (!allowedExtensions.includes(extension)) {
    throw new Error('Format file harus CSV, XLSX, atau XLS.');
  }

  if (file.size === 0) {
    throw new Error('File yang dipilih kosong.');
  }

  const formData = new FormData();
  formData.append('file', file, file.name);

  const response = await fetch(`${API_BASE_URL}/api/v1/analyze-pos`, {
    method: 'POST',
    body: formData,
  });

  return handleResponse(response);
}

export async function sendAdvisorQuestion({
  question,
  analysisContext = null,
}) {
  if (!question || question.trim().length < 3) {
    throw new Error('Pertanyaan minimal terdiri dari 3 karakter.');
  }

  const response = await fetch(`${API_BASE_URL}/api/v1/chat-advisor`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Accept: 'application/json',
    },
    body: JSON.stringify({
      pertanyaan: question.trim(),
      konteks_analisis: analysisContext,
    }),
  });

  return handleResponse(response);
}

export { API_BASE_URL };
