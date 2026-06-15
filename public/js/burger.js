document.addEventListener('DOMContentLoaded', function() {
    const burger = document.getElementById('burger-btn');
    const navLinks = document.getElementById('nav-links');
    if (burger && navLinks) {
        burger.addEventListener('click', function() {
            navLinks.classList.toggle('show');
        });
    }
});