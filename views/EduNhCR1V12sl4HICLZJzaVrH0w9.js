this.batchNo = "";
function searchBatch() {

    let batch = document.getElementById("batchNo").value.trim().toUpperCase();
    this.batchNo = batch
    if (batch == "") {
        alert("Please enter Batch Number");
        return;
    }
    loadPDF("lab");
    document.getElementById("batchNo").value = ""
}
async function searchByBatchNumber(type) {
    showLoader()
    const res = await fetch(`/pdfs/${this.batchNo}`);
    const data = await res.json();
    let batch = this.batchNo
    if (data?.[0]?.file_path) {
        document.getElementById("pdfModal").style.display = "block";
        hideLoader()

        if (batch.startsWith("BZ")) {

            document.getElementById("manTab").style.display = "inline-block";

        } else {

            document.getElementById("manTab").style.display = "none";

        }


        file = (data[0].file_path)
        file = file
            .replace(/\\/g, "/")                 // fix windows slashes
            .replace(/[\u0000-\u001F\u007F]/g, "") // remove ALL control chars
            .replace(/\/+/g, "/");


        document.getElementById("labTab").classList.remove("active");
        document.getElementById("manTab").classList.remove("active");

        if (type == "lab") {

            document.getElementById("labTab").classList.add("active");

            document.getElementById("pdfTitle").innerHTML = "Lab Reports";

            document.getElementById("pdfFrame").src = data[0].file_path + "#toolbar=0";

        } else {
            let oFilePath = data[0].file_path;

            // let newFilePath = oFilePath.replace(/\.pdf$/i, "_manufacture.pdf");
            document.getElementById("manTab").classList.add("active");

            document.getElementById("pdfTitle").innerHTML = "Manufacturing Details";

            document.getElementById("pdfFrame").src = oFilePath + "#toolbar=0";
        }
    }
    else {
        hideLoader()
        alert("Please enter correct batch number")
    }
}

function loadPDF(type) {

    let value = this.batchNo;

    if (type === "manufacture") {
        if (!value.includes("_manufacture")) {
            value = value + "_manufacture";
        }
    } else {
        value = value.replace("_manufacture", "");
    }
    this.batchNo = value;
    searchByBatchNumber(type);


}
function closePDF() {

    document.getElementById("pdfModal").style.display = "none";

    document.getElementById("pdfFrame").src = "";
}



function showLoader() {
    document.getElementById("fullscreenLoader").classList.remove("hidden");
    document.body.style.overflow = "hidden";
}

function hideLoader() {
    document.getElementById("fullscreenLoader").classList.add("hidden");
    document.body.style.overflow = "auto";
}