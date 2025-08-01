window.addEventListener('DOMContentLoaded', function() {
    const btn = document.getElementById('generate-random-colour');
    btn.addEventListener('click', function() {
        let randomColor = Math.floor(Math.random() * 16777215).toString(16);
        randomColor = randomColor.padStart(6, '0'); // Ensure the color is 6 digits
        // console.log(randomColor);

        let r = parseInt(randomColor.substring(0, 2), 16);
        let g = parseInt(randomColor.substring(2, 4), 16);
        let b = parseInt(randomColor.substring(4, 6), 16);

        let invertedColor = (255 - r).toString(16).padStart(2, '0') +
            (255 - g).toString(16).padStart(2, '0') +
            (255 - b).toString(16).padStart(2, '0');

        btn.style.backgroundColor = '#' + randomColor;
        btn.style.borderColor = '#' + randomColor;
        document.getElementById('generator-div').style.backgroundColor = '#' + invertedColor;

        // Calculate luminance
        let luminance = 0.299 * r + 0.587 * g + 0.114 * b;
        // Choose black or white text based on luminance
        btn.style.color = luminance > 186 ? '#000000' : '#FFFFFF';

        // Make API call to get color information
        fetch(`https://www.thecolorapi.com/id?hex=${randomColor}&format=html`)
            .then(response => response.text())
            .then(data => {
                // Create a temporary DOM element to parse the response
                let tempDiv = document.createElement('div');
                tempDiv.innerHTML = data.replaceAll("href=\"", "href=\"https://www.thecolorapi.com").replace("/javascripts/", "https://www.thecolorapi.com/javascripts/");
                // Insert the extracted content into the main tag
                // console.log(tempDiv.innerHTML.replace(/^.*?(<div)/, '$1'));
                document.querySelector('main').innerHTML = tempDiv.innerHTML.replace(/^.*?(<div)/, '$1');
            })
            .catch(error => console.error('Error fetching color data:', error))
            .then(() => {
                const rows = document.getElementsByTagName('tr');
                for (let i = 0; i < rows.length; i++) {
                    const row = rows[i];
                    const cells = row.getElementsByTagName('td');
                    for (let cell of cells) {
                        // Create a "Copy" button for each <td>
                        const copyButton = document.createElement('button');
                        copyButton.classList.add('btn', 'btn-sm', 'btn-link', 'text-decoration-none', 'm-0');
                        copyButton.textContent = '📋';

                        // Append the button next to the cell text
                        cell.appendChild(copyButton);

                        // Add event listener to handle the copy action
                        copyButton.addEventListener('click', async function () {
                            const textToCopy = cell.textContent.replace('📋', '').trim();
                            await copyTextToClipboard(textToCopy);
                        });
                    }
                }
            });

        // const tableBody = document.getElementById('tableBody');

        // Fetch the favicon.svg content
        fetch('favicon.svg')
            .then(response => response.text())
            .then(svgContent => {
                // Create a temporary DOM element to parse the SVG content
                let tempSvg = document.createElement('div');
                tempSvg.innerHTML = svgContent;
                let svgElement = tempSvg.querySelector('svg');
                // Update the fill attribute of the path
                svgElement.querySelector('path').setAttribute('fill', '#' + randomColor);
                // Create a new Blob with the updated SVG content
                let blob = new Blob([tempSvg.innerHTML], { type: 'image/svg+xml' });
                let url = URL.createObjectURL(blob);
                // Update the favicon link in the document head
                let link = document.querySelector('link[rel="icon"]') || document.createElement('link');
                link.rel = 'icon';
                link.href = url;
                document.head.appendChild(link);
            })
            .catch(error => console.error('Error fetching favicon.svg:', error));

    });
});


async function copyTextToClipboard(text) {
    try {
        await navigator.clipboard.writeText(text); // Copy text to clipboard

        // Update the toast text
        document.getElementById('toastText').textContent = text;

        // Show the toast
        const toastElement = document.getElementById('copyToast');
        const toast = new bootstrap.Toast(toastElement);
        toast.show();
    } catch (err) {
        console.error('Failed to copy: ', err);
        alert('Failed to copy text');
    }
}