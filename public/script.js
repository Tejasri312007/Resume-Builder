
const form = document.getElementById("resumeForm");

const educationFields = document.getElementById("educationFields");
const experienceFields = document.getElementById("experienceFields");
const projectFields = document.getElementById("projectFields");

const statusMessage = document.getElementById("statusMessage");

let photoData = "";

// Helper function to create elements safely
function createInput(placeholder, className = "", type = "text") {
    const input = document.createElement("input");
    input.type = type;
    input.placeholder = placeholder;
    input.className = className;
    return input;
}

function createTextarea(placeholder, className = "") {
    const textarea = document.createElement("textarea");
    textarea.placeholder = placeholder;
    textarea.className = className;
    return textarea;
}

function createEntry(container, fields, className) {
    const wrapper = document.createElement("div");
    wrapper.className = "entry " + className;

    const inputs = {};

    fields.forEach(field => {
        const input = field.multiline
            ? createTextarea(field.placeholder, field.key)
            : createInput(
                field.placeholder,
                field.key,
                field.type || "text"
            );

        wrapper.appendChild(input);
        inputs[field.key] = input;
    });

    const removeButton = document.createElement("button");
    removeButton.type = "button";
    removeButton.className = "remove-btn";
    removeButton.textContent = "Remove";

    removeButton.addEventListener("click", () => {
        wrapper.remove();
        updatePreview();
    });

    wrapper.appendChild(removeButton);
    container.appendChild(wrapper);

    return wrapper;
}

// Add education
function addEducation() {
    createEntry(educationFields, [
        { key: "degree", placeholder: "Degree / Course" },
        { key: "college", placeholder: "College / University" },
        { key: "year", placeholder: "Year of passing" },
        { key: "grade", placeholder: "Percentage / CGPA" }
    ], "education-entry");
}

// Add experience
function addExperience() {
    createEntry(experienceFields, [
        { key: "job", placeholder: "Job Title" },
        { key: "company", placeholder: "Company Name" },
        { key: "duration", placeholder: "Duration" },
        {
            key: "description",
            placeholder: "Describe your responsibilities",
            multiline: true
        }
    ], "experience-entry");
}

// Add projects
function addProject() {
    createEntry(projectFields, [
        { key: "title", placeholder: "Project Title" },
        {
            key: "description",
            placeholder: "Project Description",
            multiline: true
        },
        { key: "technology", placeholder: "Technologies Used" }
    ], "project-entry");
}

// Button events
document.getElementById("addEducation")
    .addEventListener("click", addEducation);

document.getElementById("addExperience")
    .addEventListener("click", addExperience);

document.getElementById("addProject")
    .addEventListener("click", addProject);

// Get text safely
function getValue(id) {
    return document.getElementById(id).value.trim();
}

// Get all values from dynamic sections
function getEntries(container) {
    return Array.from(container.querySelectorAll(".entry")).map(entry => {
        const result = {};

        entry.querySelectorAll("input, textarea").forEach(input => {
            result[input.className] = input.value.trim();
        });

        return result;
    });
}

// Create a safe text element
function addText(parent, tag, value) {
    const element = document.createElement(tag);
    element.textContent = value;
    parent.appendChild(element);
    return element;
}

// Display entries in resume preview
function displayEntries(containerId, entries, keys) {
    const container = document.getElementById(containerId);
    container.replaceChildren();

    const validEntries = entries.filter(entry =>
        keys.some(key => entry[key])
    );

    if (validEntries.length === 0) {
        container.textContent = "No information added.";
        return;
    }

    validEntries.forEach(entry => {
        const div = document.createElement("div");
        div.className = "entry";

        keys.forEach(key => {
            if (entry[key]) {
                addText(div, "p", entry[key]);
            }
        });

        container.appendChild(div);
    });
}

// Collect complete resume information
function getResumeData() {
    return {
        name: getValue("name"),
        email: getValue("email"),
        phone: getValue("phone"),
        address: getValue("address"),
        linkedin: getValue("linkedin"),
        github: getValue("github"),
        objective: getValue("objective"),
        education: getEntries(educationFields),
        skills: getValue("skills"),
        experience: getEntries(experienceFields),
        projects: getEntries(projectFields),
        achievements: getValue("achievements"),
        photo: photoData
    };
}

// Generate resume preview
function updatePreview() {
    const data = getResumeData();

    document.getElementById("previewName").textContent =
        data.name || "Your Name";

    document.getElementById("previewContact").textContent =
        [data.email, data.phone, data.address]
        .filter(Boolean).join(" | ") || "Email | Phone | Address";

    document.getElementById("previewLinks").textContent =
        [data.linkedin, data.github].filter(Boolean).join(" | ");

    document.getElementById("previewObjective").textContent =
        data.objective || "Your career objective will appear here.";

    document.getElementById("previewSkills").textContent =
        data.skills
            ? data.skills.split(",").map(s => s.trim()).filter(Boolean).join(" • ")
            : "Your skills will appear here.";

    document.getElementById("previewAchievements").textContent =
        data.achievements || "No achievements added.";

    displayEntries(
        "previewEducation",
        data.education,
        ["degree", "college", "year", "grade"]
    );

    displayEntries(
        "previewExperience",
        data.experience,
        ["job", "company", "duration", "description"]
    );

    displayEntries(
        "previewProjects",
        data.projects,
        ["title", "description", "technology"]
    );

    const previewPhoto = document.getElementById("previewPhoto");

    if (photoData) {
        previewPhoto.src = photoData;
        previewPhoto.hidden = false;
    } else {
        previewPhoto.removeAttribute("src");
        previewPhoto.hidden = true;
    }
}

// Update preview whenever user types
form.addEventListener("input", updatePreview);

// Profile photo upload
document.getElementById("photo")
    .addEventListener("change", function(event) {

        const file = event.target.files[0];

        if (!file) return;

        if (!file.type.startsWith("image/")) {
            alert("Please select an image file.");
            event.target.value = "";
            return;
        }

        if (file.size > 2 * 1024 * 1024) {
            alert("Please select an image smaller than 2 MB.");
            event.target.value = "";
            return;
        }

        const reader = new FileReader();

        reader.onload = function() {
            photoData = reader.result;
            updatePreview();
        };

        reader.readAsDataURL(file);
    });

// Save resume to Node.js backend
form.addEventListener("submit", async function(event) {

    event.preventDefault();

    updatePreview();

    const data = getResumeData();

    if (!data.name) {
        statusMessage.textContent = "Please enter your full name.";
        return;
    }

    try {
        statusMessage.textContent = "Saving resume...";

        const response = await fetch("/api/resumes", {
            method: "POST",
            headers: {
                "Content-Type": "application/json"
            },
            body: JSON.stringify(data)
        });

        const result = await response.json();

        if (!response.ok) {
            throw new Error(result.message || "Save failed");
        }

        statusMessage.textContent =
            result.message + " Resume ID: " + result.id;

    } catch (error) {
        statusMessage.textContent = error.message;
    }
});

// Print or download as PDF
document.getElementById("printBtn")
    .addEventListener("click", function() {

        updatePreview();

        if (!getValue("name")) {
            alert("Please enter your name before printing.");
            return;
        }

        window.print();
    });

// Create initial empty fields
addEducation();
addExperience();
addProject();

// Initial preview
updatePreview();
