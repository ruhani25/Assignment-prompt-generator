
require("dotenv").config();

const http = require("http");
const fs = require("fs");
const path = require("path");

const KEY = process.env.KEY;

console.log("API Key Loaded:", KEY ? "YES" : "NO");



const server = http.createServer((req, res) => {

    if (req.method === "GET" && req.url === "/") {

        const filePath = path.join(__dirname, "index.html");

        fs.readFile(filePath, "utf-8", (err, data) => {

            if (err) {
                res.writeHead(500, {
                    "Content-Type": "text/plain"
                });

                return res.end(
                    "Error: Unable to read HTML file."
                );
            }

            res.writeHead(200, {
                "Content-Type": "text/html; charset=utf-8"
            });

            res.end(data);
        });

    }
    else if (req.method === "POST" && req.url === "/ai") {

        let body = "";

        req.on("data", (chunk) => {
            body += chunk.toString();
        });

        req.on("end", async () => {

            try {

                const formData = new URLSearchParams(body);

                const prompt = formData.get("prompt");

                // Check Prompt
                if (!prompt || prompt.trim() === "") {

                    return sendHTML(
                        res,
                        "Please enter a valid prompt."
                    );
                }
                const response = await fetch(
                    "https://api.groq.com/openai/v1/chat/completions",
                    {
                        method: "POST",

                        headers: {
                            "Content-Type": "application/json",
                            "Authorization": `Bearer ${KEY}`
                        },

                        body: JSON.stringify({
                            model: "llama-3.3-70b-versatile",

                            messages: [
                                {
                                    role: "user",
                                    content: prompt
                                }
                            ]
                        })
                    }
                );
                if (!response.ok) {

                    const errorData = await response.text();

                    console.error(
                        "API Error:",
                        errorData
                    );

                    return sendHTML(
                        res,
                        "Error: Failed to get response from Groq AI."
                    );
                }

    
                const data = await response.json();


                const generatedText =
                    data?.choices?.[0]?.message?.content;

                if (!generatedText) {

                    return sendHTML(
                        res,
                        "Error: Invalid response received from AI."
                    );
                }
                return sendHTML(
                    res,
                    generatedText
                );

            } catch (error) {

                console.error(
                    "Server Error:",
                    error
                );

                return sendHTML(
                    res,
                    "Something went wrong. Please try again."
                );
            }
        });

    }else if (req.method === "GET" && req.url === "/style.css") {

    const filePath = path.join(__dirname, "style.css");

    fs.readFile(filePath, (err, data) => {

        if (err) {

            res.writeHead(500, {
                "Content-Type": "text/plain"
            });

            return res.end(
                "Error: Unable to load CSS file."
            );
        }

        res.writeHead(200, {
            "Content-Type": "text/css"
        });

        res.end(data);
    });

}
    else {

        res.writeHead(404, {
            "Content-Type": "text/plain"
        });

        res.end(
            "404 - Page Not Found"
        );
    }

});
function sendHTML(res, result) {

    const filePath = path.join(
        __dirname,
        "index.html"
    );

    fs.readFile(
        filePath,
        "utf-8",
        (err, html) => {

            if (err) {

                res.writeHead(500, {
                    "Content-Type": "text/plain"
                });

                return res.end(
                    "Error: Unable to load HTML file."
                );
            }

            const updatedHTML = html.replace(
                "__RESULT__",
                escapeHTML(result)
            );

            res.writeHead(200, {
                "Content-Type": "text/html; charset=utf-8"
            });

            res.end(updatedHTML);
        }
    );
}
function escapeHTML(text) {

    return String(text)
        .replace(/&/g, "&amp;")
        .replace(/</g, "&lt;")
        .replace(/>/g, "&gt;")
        .replace(/"/g, "&quot;")
        .replace(/'/g, "&#039;");
}
server.listen(5000, () => {

    console.log(
        "Server is running at http://localhost:5000"
    );

});