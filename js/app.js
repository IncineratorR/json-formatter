// JSON Formatter App

class JSONFormatter {
    constructor() {
        this.init();
    }

    init() {
        const input = document.getElementById('jsonInput');
        input.addEventListener('input', () => {
            this.updateInputCount();
            this.autoFormat();
        });

        document.getElementById('formatBtn').addEventListener('click', () => this.format());
        document.getElementById('minifyBtn').addEventListener('click', () => this.minify());
        document.getElementById('validateBtn').addEventListener('click', () => this.validate());
        document.getElementById('sortBtn').addEventListener('click', () => this.sortKeys());
        document.getElementById('copyBtn').addEventListener('click', () => this.copy());
        document.getElementById('clearBtn').addEventListener('click', () => this.clear());
        document.getElementById('sampleBtn').addEventListener('click', () => this.loadSample());

        // View tabs
        document.querySelectorAll('.pane-tab').forEach(tab => {
            tab.addEventListener('click', () => {
                document.querySelectorAll('.pane-tab').forEach(t => t.classList.remove('active'));
                tab.classList.add('active');
                document.querySelectorAll('.output-view').forEach(v => v.classList.remove('active'));
                document.getElementById(`${tab.dataset.view}View`).classList.add('active');
            });
        });
    }

    parse(text) {
        try {
            return { data: JSON.parse(text), error: null };
        } catch (e) {
            return { data: null, error: e.message };
        }
    }

    format() {
        const input = document.getElementById('jsonInput').value.trim();
        if (!input) return;

        const { data, error } = this.parse(input);
        if (error) {
            this.setStatus('error', `❌ ${error}`);
            return;
        }

        const indent = document.getElementById('indentSize').value;
        const indentVal = indent === '\\t' ? '\t' : parseInt(indent);
        const formatted = JSON.stringify(data, null, indentVal);

        this.setOutput(formatted);
        this.setStatus('success', '✅ JSON formatted successfully!');
        this.updateStats(data, formatted);
        this.renderTree(data);
    }

    autoFormat() {
        const input = document.getElementById('jsonInput').value.trim();
        if (!input) {
            this.setOutput('');
            this.setStatus('info', '💡 Paste your JSON below');
            return;
        }

        const { data, error } = this.parse(input);
        if (error) {
            this.setStatus('error', `❌ ${error}`);
            return;
        }

        const indent = document.getElementById('indentSize').value;
        const indentVal = indent === '\\t' ? '\t' : parseInt(indent);
        const formatted = JSON.stringify(data, null, indentVal);
        this.setOutput(formatted);
        this.setStatus('success', '✅ Valid JSON');
        this.updateStats(data, formatted);
        this.renderTree(data);
    }

    minify() {
        const input = document.getElementById('jsonInput').value.trim();
        if (!input) return;

        const { data, error } = this.parse(input);
        if (error) {
            this.setStatus('error', `❌ ${error}`);
            return;
        }

        const minified = JSON.stringify(data);
        document.getElementById('jsonInput').value = minified;
        this.setOutput(minified);
        this.setStatus('success', `📦 Minified! Saved ${input.length - minified.length} chars`);
        this.updateInputCount();
    }

    validate() {
        const input = document.getElementById('jsonInput').value.trim();
        if (!input) {
            this.setStatus('info', '💡 Enter JSON to validate');
            return;
        }

        const { data, error } = this.parse(input);
        if (error) {
            this.setStatus('error', `❌ Invalid JSON: ${error}`);
        } else {
            this.setStatus('success', '✅ Valid JSON!');
        }
    }

    sortKeys() {
        const input = document.getElementById('jsonInput').value.trim();
        if (!input) return;

        const { data, error } = this.parse(input);
        if (error) {
            this.setStatus('error', `❌ ${error}`);
            return;
        }

        const sorted = this.sortObject(data);
        const indent = document.getElementById('indentSize').value;
        const indentVal = indent === '\\t' ? '\t' : parseInt(indent);
        const formatted = JSON.stringify(sorted, null, indentVal);

        document.getElementById('jsonInput').value = formatted;
        this.setOutput(formatted);
        this.setStatus('success', '🔤 Keys sorted alphabetically!');
        this.updateInputCount();
    }

    sortObject(obj) {
        if (Array.isArray(obj)) {
            return obj.map(item => this.sortObject(item));
        }
        if (obj !== null && typeof obj === 'object') {
            return Object.keys(obj).sort().reduce((acc, key) => {
                acc[key] = this.sortObject(obj[key]);
                return acc;
            }, {});
        }
        return obj;
    }

    setOutput(text) {
        document.getElementById('jsonOutput').innerHTML = this.highlight(text);
    }

    highlight(json) {
        if (!json) return '';
        return json
            .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
            .replace(/"([^"]+)"(\s*:)/g, '<span class="json-key">"$1"</span>$2')
            .replace(/"([^"]*)"/g, '<span class="json-string">"$1"</span>')
            .replace(/\b(-?\d+\.?\d*([eE][+-]?\d+)?)\b/g, '<span class="json-number">$1</span>')
            .replace(/\b(true|false)\b/g, '<span class="json-boolean">$1</span>')
            .replace(/\bnull\b/g, '<span class="json-null">null</span>');
    }

    renderTree(data) {
        const container = document.getElementById('jsonTree');
        container.innerHTML = this.buildTree(data, '');
    }

    buildTree(data, path) {
        if (data === null) return `<span class="json-null">null</span>`;
        if (typeof data === 'boolean') return `<span class="json-boolean">${data}</span>`;
        if (typeof data === 'number') return `<span class="json-number">${data}</span>`;
        if (typeof data === 'string') return `<span class="json-string">"${this.escapeHtml(data)}"</span>`;

        if (Array.isArray(data)) {
            if (data.length === 0) return `<span class="json-bracket">[]</span>`;
            const id = `tree_${Math.random().toString(36).substr(2, 9)}`;
            let html = `<span class="tree-toggle" onclick="document.getElementById('${id}').classList.toggle('tree-collapsed')">▼</span>`;
            html += `<span class="json-bracket">[</span> <span class="json-null">${data.length} items</span>`;
            html += `<div id="${id}" class="tree-node">`;
            data.forEach((item, i) => {
                html += `<div><span class="json-number">${i}</span>: ${this.buildTree(item, `${path}[${i}]`)}</div>`;
            });
            html += `</div><span class="json-bracket">]</span>`;
            return html;
        }

        if (typeof data === 'object') {
            const keys = Object.keys(data);
            if (keys.length === 0) return `<span class="json-bracket">{}</span>`;
            const id = `tree_${Math.random().toString(36).substr(2, 9)}`;
            let html = `<span class="tree-toggle" onclick="document.getElementById('${id}').classList.toggle('tree-collapsed')">▼</span>`;
            html += `<span class="json-bracket">{</span> <span class="json-null">${keys.length} keys</span>`;
            html += `<div id="${id}" class="tree-node">`;
            keys.forEach(key => {
                html += `<div><span class="json-key">"${this.escapeHtml(key)}"</span>: ${this.buildTree(data[key], `${path}.${key}`)}</div>`;
            });
            html += `</div><span class="json-bracket">}</span>`;
            return html;
        }

        return String(data);
    }

    escapeHtml(str) {
        return str.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
    }

    updateStats(data, formatted) {
        const keys = this.countKeys(data);
        const depth = this.getDepth(data);
        const size = new Blob([formatted]).size;

        document.getElementById('statKeys').textContent = keys;
        document.getElementById('statDepth').textContent = depth;
        document.getElementById('statSize').textContent = this.formatBytes(size);
    }

    countKeys(obj) {
        let count = 0;
        if (typeof obj === 'object' && obj !== null) {
            if (!Array.isArray(obj)) count += Object.keys(obj).length;
            Object.values(obj).forEach(v => { count += this.countKeys(v); });
        }
        return count;
    }

    getDepth(obj, current = 0) {
        if (typeof obj !== 'object' || obj === null) return current;
        return Math.max(...Object.values(obj).map(v => this.getDepth(v, current + 1)), current + 1);
    }

    formatBytes(bytes) {
        if (bytes < 1024) return `${bytes} B`;
        if (bytes < 1048576) return `${(bytes / 1024).toFixed(1)} KB`;
        return `${(bytes / 1048576).toFixed(1)} MB`;
    }

    setStatus(type, msg) {
        const bar = document.getElementById('statusBar');
        bar.className = `status-bar ${type}`;
        document.getElementById('statusMsg').textContent = msg.replace(/^[❌✅📦💡🔤] /, '');
        document.getElementById('statusIcon').textContent = msg.match(/^([❌✅📦💡🔤])/)?.[1] || '💡';
    }

    updateInputCount() {
        const len = document.getElementById('jsonInput').value.length;
        document.getElementById('inputCount').textContent = `${len.toLocaleString()} chars`;
    }

    copy() {
        const output = document.getElementById('jsonOutput').textContent;
        if (!output) return;
        navigator.clipboard.writeText(output).then(() => this.showToast('📋 Copied!'));
    }

    clear() {
        document.getElementById('jsonInput').value = '';
        document.getElementById('jsonOutput').innerHTML = '';
        document.getElementById('jsonTree').innerHTML = '';
        this.setStatus('info', '💡 Paste your JSON below');
        this.updateInputCount();
    }

    loadSample() {
        const sample = {
            "name": "Shivam",
            "role": "Full Stack Developer",
            "skills": ["JavaScript", "Python", "React", "Node.js", "SQL"],
            "experience": {
                "years": 2,
                "projects": [
                    { "name": "Expense Tracker", "tech": ["HTML", "CSS", "JS"], "status": "completed" },
                    { "name": "Weather Dashboard", "tech": ["API", "JS"], "status": "completed" }
                ]
            },
            "education": { "degree": "B.Tech", "year": 2024 },
            "isAvailable": true,
            "portfolio": "https://github.com/shivam"
        };
        document.getElementById('jsonInput').value = JSON.stringify(sample);
        this.format();
        this.updateInputCount();
    }

    showToast(msg) {
        const toast = document.getElementById('toast');
        toast.textContent = msg;
        toast.classList.add('show');
        setTimeout(() => toast.classList.remove('show'), 2000);
    }
}

document.addEventListener('DOMContentLoaded', () => new JSONFormatter());
