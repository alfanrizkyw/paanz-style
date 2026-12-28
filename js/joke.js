function generateJoke() {
    const keyword = document.getElementById('keyword').value;
    fetch("https://jokes-always.p.rapidapi.com/joke", {
        "method": "GET",
        "headers": {
            "x-rapidapi-host": "jokes-always.p.rapidapi.com",
            "x-rapidapi-key": "28d1c6dca7msh2d827d92358d95cp1c3cb7jsnbebeb7746822"
        }
    })
    .then(response => response.json())
    .then(data => {
        document.getElementById('joke').innerText = data.joke || `${data.setup} - ${data.delivery}`;
    })
    .catch(error => {
        console.error('Error:', error);
    });
}
