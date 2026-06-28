
/* =========================
UPLOAD
========================= */
document.getElementById("uploadForm").addEventListener("submit", async (e) => {
    e.preventDefault();

    const form = new FormData(e.target);
    showLoader()
    const res = await fetch("/upload", {
        method: "POST",
        body: form
    });
    hideLoader()
    const data = await res.json();
    alert(data.message || data.error);

    e.target.reset();
    loadPDFs();
});

/* =========================
LOAD PDFs
========================= */
async function loadPDFs() {
    const res = await fetch("/pdfs");
    const data = await res.json();

    const table = document.getElementById("pdfTable");
    table.innerHTML = "";
 const totalViewersEl = document.getElementById("totalViewers");
 
    let totalViewers = 0;
    data.forEach(pdf => {
         totalViewers += Number(pdf.viewers_number || 0);

        table.innerHTML += `
<tr>
<td>${pdf.batch_number}</td>
<td>${pdf.title}</td>
<td>
<button class="open-btn" onclick="previewPDF('${pdf.batch_number}')">Open</button>
<button class="delete-btn" onclick="deletePDF('${pdf.id}')">Delete</button>
</td>
</tr>
`;
    });
    totalViewersEl.textContent = totalViewers || 0;
}

/* =========================
PREVIEW PDF (POPUP)
========================= */

function previewPDF(batchNo) {
    document.getElementById("searchBatch").value = batchNo;
    searchByBatch()
}
function preview(file) {
    console.log(file)
    file = file
        .replace(/[\u0000-\u001F\u007F]/g, "")
        .replace(/\\/g, "/")
        .replace(/\/+/g, "/");

    const url = "/" + file;
    console.log(file)

    document.getElementById("viewer").src = url + "#toolbar=0";
    document.getElementById("pdfModal").style.display = "block";
}

/* CLOSE MODAL */
function closePreview() {
    document.getElementById("pdfModal").style.display = "none";
    document.getElementById("viewer").src = "";
}

/* CLOSE OUTSIDE CLICK */
window.onclick = function (e) {
    if (e.target.id === "pdfModal") {
        closePreview();
    }
}

/* ESC CLOSE */
document.addEventListener("keydown", (e) => {
    if (e.key === "Escape") closePreview();
});

/* =========================
DELETE
========================= */
async function deletePDF(id) {

    if (!confirm("Delete PDF?")) return;

    await fetch("/pdf/" + id, { method: "DELETE" });

    loadPDFs();
    document.getElementById("viewer").src = "";
}

/* =========================
SEARCH
========================= */
async function searchByBatch() {
    const batch = document.getElementById("searchBatch").value;

    if (!batch) return alert("Enter batch");

    const res = await fetch(`/pdfs/${batch}`);
    const data = await res.json();

    if (data.length) {
        preview(data[0].file_path);
    }
}

loadPDFs();


function logout() {
    window.location.href = "/admin";
}

function showLoader() {
    document.getElementById("fullscreenLoader").classList.remove("hidden");
    document.body.style.overflow = "hidden";
}

function hideLoader() {
    document.getElementById("fullscreenLoader").classList.add("hidden");
    document.body.style.overflow = "auto";
}