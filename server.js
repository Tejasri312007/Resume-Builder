const express = require("express");
const fs = require("fs");
const path = require("path");

const app = express();
const PORT = process.env.PORT || 3000;

const dataFolder = path.join(__dirname, "data");
const dataFile = path.join(dataFolder, "resumes.json");

// Create data folder and file automatically
if (!fs.existsSync(dataFolder)) {
    fs.mkdirSync(dataFolder);
}

if (!fs.existsSync(dataFile)) {
    fs.writeFileSync(dataFile, "[]");
}

// Middleware
app.use(express.json({ limit: "5mb" }));
app.use(express.static(path.join(__dirname, "public")));

// Save resume
app.post("/api/resumes", (req, res) => {
    const resume = req.body;

    if (!resume || typeof resume !== "object" ||
        typeof resume.name !== "string" ||
        !resume.name.trim()) {
        return res.status(400).json({
            message: "Please enter a valid name."
        });
    }

    try {
        const resumes = JSON.parse(
            fs.readFileSync(dataFile, "utf8")
        );

        const newResume = {
            id: Date.now().toString(),
            createdAt: new Date().toISOString(),
            ...resume
        };

        resumes.push(newResume);

        fs.writeFileSync(
            dataFile,
            JSON.stringify(resumes, null, 2)
        );

        res.status(201).json({
            message: "Resume saved successfully!",
            id: newResume.id
        });

    } catch (error) {
        console.error(error);

        res.status(500).json({
            message: "Unable to save resume."
        });
    }
});

// Get saved resumes
app.get("/api/resumes", (req, res) => {
    try {
        const resumes = JSON.parse(
            fs.readFileSync(dataFile, "utf8")
        );

        res.json(resumes);
    } catch (error) {
        res.status(500).json({
            message: "Unable to retrieve resumes."
        });
    }
});

// Start server
app.listen(PORT, () => {
    console.log(`Resume Builder running at http://localhost:${PORT}`);
});