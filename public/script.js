const btn = document.getElementById("uploadBtn");
const input = document.getElementById("imageInput");
const progressBar = document.getElementById("progressBar");
const preview = document.getElementById("preview");
const alertBox = document.getElementById("alertBox"); // IMPORTANT

btn.addEventListener("click", () => {
    const file = input.files[0];

    // reset UI each upload
    progressBar.style.width = "0%";
    progressBar.innerText = "0%";
    progressBar.classList.remove("bg-success");

    if (!file) {
        alertBox.innerHTML = `
            <div class="alert alert-warning mt-3">
                Please select an image
            </div>
        `;
        return;
    }

    // local preview
    preview.src = URL.createObjectURL(file);
    preview.style.display = "block";

    const formData = new FormData();
    formData.append("image", file);

    const xhr = new XMLHttpRequest();

    xhr.upload.onprogress = (event) => {
        if (event.lengthComputable) {
            const percent = Math.round((event.loaded / event.total) * 100);
            progressBar.style.width = percent + "%";
            progressBar.innerText = percent + "%";
        }
    };

    xhr.onload = () => {
        if (xhr.status === 200) {
            const res = JSON.parse(xhr.responseText);

            preview.src = res.url;
            progressBar.classList.add("bg-success");

            alertBox.innerHTML = `
                <div class="alert alert-success mt-3">
                    Upload successful!
                </div>
            `;
        } else {
            alertBox.innerHTML = `
                <div class="alert alert-danger mt-3">
                    Upload failed
                </div>
            `;
        }
    };

    xhr.onerror = () => {
        alertBox.innerHTML = `
            <div class="alert alert-danger mt-3">
                Network error
            </div>
        `;
    };

    xhr.open("POST", "/upload");
    xhr.send(formData);
});