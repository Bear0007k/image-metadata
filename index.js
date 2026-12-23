const selfie = document.getElementById("selfie");
const meta = document.getElementById("meta");
const dtls = document.getElementById("dtls");
const dtls2 = document.getElementById("dtls2");
const image = document.createElement("img");

const main = document.getElementById("main");

const canvas = document.createElement("canvas");

const download = document.createElement("a");

const format = document.getElementById("format");

async function handleFile(file) {
    if (!file) return;

    //exif

    let exif = null;
    try {
        exif = await exifr.parse(file);
    } catch (err) {
        console.error("Could not read exif");
    }


    image.classList.add("prv");
    image.src = URL.createObjectURL(file);

    document.getElementById("main").appendChild(image);

    dtls.textContent = `File Name: ${file.name}`;
    dtls.textContent += `\nFile Size: ${(file.size / 1024).toFixed(2)} KB`;

    image.onload = () => {

        if (!exif) {
            dtls.textContent += `\nNo EXIF metadata!!`;
        }
        else {
            for (const [que, ans] of Object.entries(exif)) {
                dtls.textContent += `\n${que}: ${ans}`
            }
        }

        const width = image.naturalWidth;
        const height = image.naturalHeight;

        dtls.textContent += `\nFile dimensions: ${height}x${width}`;

        //canavs
        canvas.width = image.naturalWidth;
        canvas.height = image.naturalHeight;

        let ctx = canvas.getContext("2d");
        ctx.drawImage(image, 0, 0);

        canvas.toBlob((blob) => {
            dtls2.textContent = `\nFile Size: ${(file.size / 1024).toFixed(2)} KB V/S Blob Size: ${(blob.size / 1024).toFixed(2)} KB`;
            download.href = URL.createObjectURL(blob);
            download.classList.add("down");
            download.textContent = `Download`;
            download.download = `clean-${file.name.split(".")[0]}` + `.` + `${format.value.split("/")[1]}`;
            main.appendChild(download);
        }, format.value);
    }


}

selfie.addEventListener("change", () => {
    handleFile(selfie.files[0]);
});

main.addEventListener("dragover", (e) => {
    e.preventDefault();

    main.classList.add("dragging");
});

main.addEventListener("dragleave", () => {
    main.classList.remove("dragging");
});

main.addEventListener("drop", (e) => {
    e.preventDefault();
    main.classList.remove("dragging");

    const file = e.dataTransfer.files[0];
    if (file.type !== "image/jpeg" && file.type !== "image/png") {
        window.alert("Please drop a JPEG or PNG file!");
    }
    else {
        handleFile(file);
    }
});

