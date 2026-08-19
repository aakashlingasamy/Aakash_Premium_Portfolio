// Mobile navigation
const menuBtn = document.querySelector(".menu-btn");
const nav = document.querySelector("nav");

menuBtn.addEventListener("click", () => {
    nav.classList.toggle("open");
});

document.querySelectorAll("nav a").forEach(link => {
    link.addEventListener("click", () => nav.classList.remove("open"));
});


// Reveal elements while scrolling
const revealObserver = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
        if (entry.isIntersecting) {
            entry.target.classList.add("show");
            revealObserver.unobserve(entry.target);
        }
    });
}, { threshold: 0.12 });

document.querySelectorAll(".reveal").forEach(el => {
    revealObserver.observe(el);
});


// Active navigation link
const sections = document.querySelectorAll("section[id]");
const navLinks = document.querySelectorAll("nav a");

window.addEventListener("scroll", () => {

    let current = "";

    sections.forEach(section => {

        const top = section.offsetTop - 180;

        if (window.scrollY >= top) {
            current = section.id;
        }

    });

    navLinks.forEach(link => {

        link.classList.toggle(
            "active",
            link.getAttribute("href") === `#${current}`
        );

    });


    // Back-to-top button
    document
        .querySelector("#topBtn")
        .classList.toggle(
            "show",
            window.scrollY > 500
        );

});


// Back to top
document
    .querySelector("#topBtn")
    .addEventListener("click", () => {

        window.scrollTo({
            top: 0,
            behavior: "smooth"
        });

    });


// =====================================================
// CONTACT FORM
// =====================================================

const contactForm = document.querySelector("#contactForm");

contactForm.addEventListener("submit", async (event) => {

    event.preventDefault();

    const name =
        document.querySelector("#contactName").value.trim();

    const email =
        document.querySelector("#contactEmail").value.trim();

    const message =
        document.querySelector("#contactMessage").value.trim();

    const status =
        document.querySelector("#contactStatus");


    // Show sending message
    status.textContent = "Sending...";


    try {

        const response = await fetch(
            "http://localhost:5001/api/messages",
            {
                method: "POST",

                headers: {
                    "Content-Type": "application/json"
                },

                body: JSON.stringify({
                    name: name,
                    email: email,
                    message: message
                })
            }
        );


        const data = await response.json();


        if (data.success) {

            status.textContent =
                "Message sent successfully!";

            contactForm.reset();

        } else {

            status.textContent =
                data.message ||
                "Failed to send message.";

        }

    } catch (error) {

        console.error(
            "Contact form error:",
            error
        );

        status.textContent =
            "Unable to connect to the server.";

    }

});


// Current year
document
    .querySelector("#year")
    .textContent = new Date().getFullYear();


// CV button
document
    .querySelector("#cvBtn")
    .addEventListener("click", (event) => {

        event.preventDefault();

        alert(
            "Add your CV PDF to this folder and connect its filename to this button."
        );

    });
    